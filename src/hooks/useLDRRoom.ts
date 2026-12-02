import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { getPublicAppUrl, isSupabaseConfigured } from '../config/env';
import { DEFAULT_CROP, useSessionStore } from '../contexts/useSessionStore';
import {
  clearLDRRoomPhotos,
  createLDRRoom,
  fetchLDRPhotos,
  getLDRRoomByCode,
  joinLDRRoomAsGuest,
  updateLDRRoom,
  uploadLDRPhoto,
} from '../services/ldrService';
import { getSupabaseClient } from '../services/supabaseClient';
import type {
  LDRBroadcastPayload,
  LDRPhotoRecord,
  LDRRole,
  LDRRoomRecord,
} from '../types/ldr';
import type { CapturedPhoto, ShotCount } from '../types/photobooth';
import { createThumbnailDataUrl } from '../utils/imageProcessing';
import { mergeLDRPairToDataUrl } from '../utils/ldrMerge';
import { playCountdownBeep, playShutterSound } from '../utils/soundEffects';

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export type PartnerVideoMode = 'idle' | 'connecting' | 'webrtc' | 'relay';

export function useLDRRoom(
  initialRoomCode?: string,
  localStream: MediaStream | null = null
) {
  const configured = isSupabaseConfigured();

  const [room, setRoom] = useState<LDRRoomRecord | null>(null);
  const [role, setRole] = useState<LDRRole>('host');
  const [photos, setPhotos] = useState<LDRPhotoRecord[]>([]);
  const [mergedPhotos, setMergedPhotos] = useState<CapturedPhoto[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [activeShotIndex, setActiveShotIndex] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [uploadingShot, setUploadingShot] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [peerConnected, setPeerConnected] = useState(false);

  // Live partner video state (WebRTC P2P + automatic Realtime relay fallback)
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [remoteVideoReady, setRemoteVideoReady] = useState(false);
  const [remotePreviewFrame, setRemotePreviewFrame] = useState<string | null>(null);
  const [partnerVideoMode, setPartnerVideoMode] = useState<PartnerVideoMode>('idle');
  const [peerConfirmedWebrtc, setPeerConfirmedWebrtc] = useState(false);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const capturedTargetRef = useRef<number | null>(null);
  const roomRef = useRef<LDRRoomRecord | null>(room);
  roomRef.current = room;

  const localStreamRef = useRef<MediaStream | null>(localStream);
  localStreamRef.current = localStream;

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const relayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const rebuildMergedPhotos = useCallback(
    async (roomData: LDRRoomRecord, records: LDRPhotoRecord[]) => {
      const results: CapturedPhoto[] = [];
      for (let slot = 0; slot < roomData.shot_count; slot++) {
        const hostRec = records.find((p) => p.role === 'host' && p.slot_index === slot);
        const guestRec = records.find((p) => p.role === 'guest' && p.slot_index === slot);
        if (!hostRec && !guestRec) continue;

        const mergedUrl = await mergeLDRPairToDataUrl(
          hostRec?.public_url,
          guestRec?.public_url,
          roomData.host_name || 'HOST',
          roomData.guest_name || 'GUEST'
        );
        if (mergedUrl) {
          results.push({
            id: `ldr-merged-${slot}`,
            slotIndex: slot,
            dataUrl: mergedUrl,
            source: 'ldr',
            mirrored: false,
            createdAt: Date.now(),
            crop: { ...DEFAULT_CROP },
            authorLabel: `${roomData.host_name} + ${roomData.guest_name ?? 'Guest'}`,
          });
        }
      }
      setMergedPhotos(results);
    },
    []
  );

  const syncRoomPhotos = useCallback(
    async (targetRoom: LDRRoomRecord) => {
      const latest = await fetchLDRPhotos(targetRoom.id);
      setPhotos(latest);
      await rebuildMergedPhotos(targetRoom, latest);
    },
    [rebuildMergedPhotos]
  );

  const broadcastEvent = useCallback((payload: Omit<LDRBroadcastPayload, 'timestamp'>) => {
    if (!channelRef.current) return;
    channelRef.current.send({
      type: 'broadcast',
      event: 'ldr-signal',
      payload: {
        ...payload,
        timestamp: Date.now(),
      },
    });
  }, []);

  const closePeerConnection = useCallback(() => {
    if (pcRef.current) {
      pcRef.current.onicecandidate = null;
      pcRef.current.ontrack = null;
      pcRef.current.onconnectionstatechange = null;
      pcRef.current.oniceconnectionstatechange = null;
      pcRef.current.close();
      pcRef.current = null;
    }
    pendingIceRef.current = [];
    setRemoteStream(null);
    setRemoteVideoReady(false);
    setPeerConfirmedWebrtc(false);
    setPartnerVideoMode('idle');
  }, []);

  const ensurePeerConnection = useCallback(
    (activeRole: LDRRole): RTCPeerConnection | null => {
      if (typeof RTCPeerConnection === 'undefined') return null;

      if (pcRef.current && pcRef.current.signalingState !== 'closed') {
        return pcRef.current;
      }

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          broadcastEvent({
            type: 'webrtc_ice',
            senderRole: activeRole,
            candidate: ev.candidate.toJSON(),
          });
        }
      };

      pc.ontrack = (ev) => {
        const incomingStream =
          ev.streams?.[0] ?? new MediaStream([ev.track]);
        setRemoteStream(incomingStream);
      };

      const updateConnState = () => {
        const state = pc.connectionState;
        const iceState = pc.iceConnectionState;
        if (
          state === 'failed' ||
          state === 'disconnected' ||
          state === 'closed' ||
          iceState === 'failed' ||
          iceState === 'disconnected'
        ) {
          setRemoteVideoReady(false);
          setPeerConfirmedWebrtc(false);
          setPartnerVideoMode((prev) => (prev === 'relay' ? 'relay' : 'connecting'));
        }
      };

      pc.onconnectionstatechange = updateConnState;
      pc.oniceconnectionstatechange = updateConnState;

      // Attach local camera video track if enabled, otherwise receive-only transceiver
      const stream = localStreamRef.current;
      const videoTrack = stream?.getVideoTracks()[0];
      if (videoTrack && stream) {
        pc.addTrack(videoTrack, stream);
      } else {
        pc.addTransceiver('video', { direction: 'sendrecv' });
      }

      pcRef.current = pc;
      return pc;
    },
    [broadcastEvent]
  );

  const confirmRemoteVideoPlaying = useCallback(() => {
    setRemoteVideoReady(true);
    setPartnerVideoMode('webrtc');
    broadcastEvent({ type: 'webrtc_video_ack', senderRole: role });
  }, [broadcastEvent, role]);

  const syncLocalTrackToPeer = useCallback(
    (pc: RTCPeerConnection, stream: MediaStream | null) => {
      const videoTrack = stream?.getVideoTracks()[0] ?? null;
      const sender = pc
        .getSenders()
        .find((s) => s.track?.kind === 'video' || !s.track);
      if (sender) {
        sender.replaceTrack(videoTrack).catch(() => undefined);
      } else if (videoTrack && stream) {
        pc.addTrack(videoTrack, stream);
      }
    },
    []
  );

  const initiateWebRTCOffer = useCallback(async () => {
    const pc = ensurePeerConnection('host');
    if (!pc) return;
    syncLocalTrackToPeer(pc, localStreamRef.current);
    setPartnerVideoMode((prev) => (prev === 'webrtc' ? 'webrtc' : 'connecting'));
    try {
      const offer = await pc.createOffer({ offerToReceiveVideo: true });
      await pc.setLocalDescription(offer);
      broadcastEvent({
        type: 'webrtc_offer',
        senderRole: 'host',
        sdp: pc.localDescription?.toJSON() ?? offer,
      });
    } catch {
      setPeerConfirmedWebrtc(false);
    }
  }, [broadcastEvent, ensurePeerConnection, syncLocalTrackToPeer]);

  const captureAndUploadSlot = useCallback(
    async (currentRoom: LDRRoomRecord, activeRole: LDRRole, slotIndex: number) => {
      if (!videoRef.current || videoRef.current.readyState < 2) {
        setError('Camera preview is not active. Please enable your camera first.');
        return;
      }

      const { soundEnabled, mirrored } = useSessionStore.getState();
      setUploadingShot(true);
      try {
        playShutterSound(soundEnabled);
        const dataUrl = createThumbnailDataUrl(videoRef.current, mirrored, 1080);
        await uploadLDRPhoto({
          roomId: currentRoom.id,
          role: activeRole,
          slotIndex,
          dataUrl,
        });
        broadcastEvent({
          type: 'shot_captured',
          senderRole: activeRole,
          slotIndex,
        });
        await syncRoomPhotos(currentRoom);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to upload LDR shot.');
      } finally {
        setUploadingShot(false);
      }
    },
    [broadcastEvent, syncRoomPhotos]
  );

  const runSyncedCountdown = useCallback(
    (currentRoom: LDRRoomRecord, activeRole: LDRRole, slotIndex: number, targetTs: number) => {
      if (countdownTimerRef.current) {
        window.clearInterval(countdownTimerRef.current);
      }
      capturedTargetRef.current = null;
      setActiveShotIndex(slotIndex);

      const updateTick = () => {
        const diffMs = targetTs - Date.now();
        const sec = Math.ceil(diffMs / 1000);
        if (sec > 0) {
          setCountdown((prev) => {
            if (prev !== sec) {
              playCountdownBeep(sec, useSessionStore.getState().soundEnabled);
            }
            return sec;
          });
        } else {
          setCountdown(null);
          if (countdownTimerRef.current) {
            window.clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          if (capturedTargetRef.current !== targetTs) {
            capturedTargetRef.current = targetTs;
            captureAndUploadSlot(currentRoom, activeRole, slotIndex);
          }
        }
      };

      updateTick();
      countdownTimerRef.current = window.setInterval(updateTick, 180);
    },
    [captureAndUploadSlot]
  );

  // Subscribe to Supabase Realtime only after Guest has entered a name & joined the room
  const roomId = room?.id;
  const canActivateRealtime = Boolean(
    roomId && configured && (role === 'host' || room?.guest_name)
  );
  useEffect(() => {
    if (!roomId || !canActivateRealtime) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const channel = supabase.channel(`ldr-room-${roomId}`, {
      config: { presence: { key: role } },
    });

    channel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'ldr_rooms',
          filter: `id=eq.${roomId}`,
        },
        (payload) => {
          if (payload.new) {
            const updated = payload.new as LDRRoomRecord;
            roomRef.current = updated;
            setRoom(updated);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'ldr_photos',
          filter: `room_id=eq.${roomId}`,
        },
        async () => {
          if (roomRef.current) {
            await syncRoomPhotos(roomRef.current);
          }
        }
      )
      .on('broadcast', { event: 'ldr-signal' }, async ({ payload }) => {
        const msg = payload as LDRBroadcastPayload;
        if (msg.senderRole === role) return;

        if (
          msg.type === 'countdown_start' &&
          msg.countdownTargetTs &&
          msg.slotIndex !== undefined &&
          roomRef.current
        ) {
          runSyncedCountdown(
            roomRef.current,
            role,
            msg.slotIndex,
            msg.countdownTargetTs
          );
        } else if (msg.type === 'retake_requested') {
          setMergedPhotos([]);
          setPhotos([]);
          setActiveShotIndex(0);
        } else if (msg.type === 'webrtc_ready' && role === 'host') {
          await initiateWebRTCOffer();
        } else if (msg.type === 'webrtc_offer' && role === 'guest' && msg.sdp) {
          const pc = ensurePeerConnection('guest');
          if (!pc) return;
          try {
            syncLocalTrackToPeer(pc, localStreamRef.current);
            await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
            for (const cand of pendingIceRef.current) {
              await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => undefined);
            }
            pendingIceRef.current = [];
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            broadcastEvent({
              type: 'webrtc_answer',
              senderRole: 'guest',
              sdp: pc.localDescription?.toJSON() ?? answer,
            });
          } catch {
            setPeerConfirmedWebrtc(false);
          }
        } else if (msg.type === 'webrtc_answer' && role === 'host' && msg.sdp) {
          const pc = pcRef.current;
          if (!pc) return;
          try {
            await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
            for (const cand of pendingIceRef.current) {
              await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => undefined);
            }
            pendingIceRef.current = [];
          } catch {
            setPeerConfirmedWebrtc(false);
          }
        } else if (msg.type === 'webrtc_ice' && msg.candidate) {
          const pc = pcRef.current;
          if (pc && pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(msg.candidate)).catch(() => undefined);
          } else {
            pendingIceRef.current.push(msg.candidate);
          }
        } else if (msg.type === 'webrtc_video_ack') {
          setPeerConfirmedWebrtc(true);
        } else if (msg.type === 'live_frame' && msg.frameDataUrl) {
          setRemotePreviewFrame(msg.frameDataUrl);
          setPartnerVideoMode((prev) => (prev === 'webrtc' ? 'webrtc' : 'relay'));
        }
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const keys = Object.keys(state);
        const bothOnline = keys.includes('host') && keys.includes('guest');
        setPeerConnected(bothOnline);
        if (!bothOnline) {
          closePeerConnection();
          setRemotePreviewFrame(null);
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ role, joinedAt: Date.now() });
        }
      });

    channelRef.current = channel;
    if (roomRef.current) {
      syncRoomPhotos(roomRef.current).catch(() => undefined);
    }

    return () => {
      if (countdownTimerRef.current) window.clearInterval(countdownTimerRef.current);
      closePeerConnection();
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [
    broadcastEvent,
    canActivateRealtime,
    closePeerConnection,
    ensurePeerConnection,
    initiateWebRTCOffer,
    role,
    roomId,
    runSyncedCountdown,
    syncLocalTrackToPeer,
    syncRoomPhotos,
  ]);

  // Initiate / renegotiate WebRTC when both peers are online or local camera stream changes
  useEffect(() => {
    if (!peerConnected || !roomId || !canActivateRealtime) return;

    setPeerConfirmedWebrtc(false);
    if (pcRef.current) {
      syncLocalTrackToPeer(pcRef.current, localStream);
    }

    if (role === 'host') {
      initiateWebRTCOffer();
    } else {
      broadcastEvent({ type: 'webrtc_ready', senderRole: 'guest' });
    }
  }, [
    broadcastEvent,
    canActivateRealtime,
    initiateWebRTCOffer,
    localStream,
    peerConnected,
    role,
    roomId,
    syncLocalTrackToPeer,
  ]);

  // Broadcast lightweight preview frames whenever peer hasn't confirmed live WebRTC video playback yet
  useEffect(() => {
    if (!peerConnected || !canActivateRealtime || !localStream || peerConfirmedWebrtc) {
      return;
    }

    if (!relayCanvasRef.current && typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 240;
      c.height = 180;
      relayCanvasRef.current = c;
    }

    const sendFrame = () => {
      const video = videoRef.current;
      const canvas = relayCanvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { mirrored } = useSessionStore.getState();
      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (mirrored) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      const frameDataUrl = canvas.toDataURL('image/jpeg', 0.48);
      broadcastEvent({
        type: 'live_frame',
        senderRole: role,
        frameDataUrl,
      });
    };

    sendFrame();
    const id = window.setInterval(sendFrame, 600);
    return () => window.clearInterval(id);
  }, [
    broadcastEvent,
    canActivateRealtime,
    localStream,
    peerConfirmedWebrtc,
    peerConnected,
    role,
  ]);

  // Auto-lookup room when URL roomCode changes
  useEffect(() => {
    if (!initialRoomCode || !configured) return;
    const normalized = initialRoomCode.trim().toUpperCase();
    if (roomRef.current?.room_code === normalized) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    setRole('guest');
    setRoom(null);
    setPhotos([]);
    setMergedPhotos([]);

    getLDRRoomByCode(normalized)
      .then((found) => {
        if (cancelled) return;
        if (!found) {
          setError(`Room "${normalized}" was not found or has expired.`);
        } else {
          setRoom(found);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load room.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [configured, initialRoomCode]);

  const handleCreateRoom = useCallback(
    async (hostName: string, shotCount: ShotCount) => {
      setLoading(true);
      setError(null);
      try {
        const state = useSessionStore.getState();
        const created = await createLDRRoom({
          hostName,
          shotCount,
          templateId: state.selectedTemplate,
          filterId: state.selectedFilter,
          paperTone: state.paperTone,
        });
        setRole('host');
        setRoom(created);
        return created;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to create room.';
        setError(msg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleJoinRoom = useCallback(async (code: string, guestName: string) => {
    setLoading(true);
    setError(null);
    try {
      const found = await getLDRRoomByCode(code);
      if (!found) {
        throw new Error('Room not found. Check the room code and try again.');
      }
      if (found.status === 'expired') {
        throw new Error('This LDR room has expired.');
      }
      const joined = await joinLDRRoomAsGuest(found.id, guestName);
      setRole('guest');
      setRoom(joined);
      return joined;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to join room.';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleReady = useCallback(
    async (ready: boolean) => {
      if (!room) return;
      try {
        const patch = role === 'host' ? { host_ready: ready } : { guest_ready: ready };
        const updated = await updateLDRRoom(room.id, patch);
        setRoom(updated);
        broadcastEvent({ type: 'ready_changed', senderRole: role });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update ready status.');
      }
    },
    [broadcastEvent, role, room]
  );

  const startCountdownShot = useCallback(
    async (slotIndex: number) => {
      if (!room || role !== 'host') return;
      try {
        const targetTs = Date.now() + 3400;
        const updated = await updateLDRRoom(room.id, {
          status: 'countdown',
          current_shot_index: slotIndex,
          countdown_start_at: new Date(targetTs).toISOString(),
        });
        setRoom(updated);
        broadcastEvent({
          type: 'countdown_start',
          senderRole: 'host',
          slotIndex,
          countdownTargetTs: targetTs,
        });
        runSyncedCountdown(updated, role, slotIndex, targetTs);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to start countdown.');
      }
    },
    [broadcastEvent, role, room, runSyncedCountdown]
  );

  const finalizeSession = useCallback(async () => {
    if (!room || role !== 'host') return;
    try {
      const updated = await updateLDRRoom(room.id, { status: 'completed' });
      setRoom(updated);
      broadcastEvent({ type: 'session_completed', senderRole: 'host' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to finalize LDR session.');
    }
  }, [broadcastEvent, role, room]);

  const requestRetake = useCallback(async () => {
    if (!room || role !== 'host') return;
    setLoading(true);
    try {
      await clearLDRRoomPhotos(room.id);
      const updated = await updateLDRRoom(room.id, {
        status: 'waiting',
        current_shot_index: 0,
      });
      setRoom(updated);
      setPhotos([]);
      setMergedPhotos([]);
      setActiveShotIndex(0);
      broadcastEvent({ type: 'retake_requested', senderRole: 'host' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset room for retake.');
    } finally {
      setLoading(false);
    }
  }, [broadcastEvent, role, room]);

  const invitationUrl = room
    ? `${getPublicAppUrl()}/ldr/${room.room_code}`
    : '';

  return {
    configured,
    room,
    role,
    photos,
    mergedPhotos,
    countdown,
    activeShotIndex,
    loading,
    uploadingShot,
    error,
    peerConnected,
    remoteStream,
    remoteVideoReady,
    remotePreviewFrame,
    partnerVideoMode,
    invitationUrl,
    videoRef,
    setError,
    confirmRemoteVideoPlaying,
    handleCreateRoom,
    handleJoinRoom,
    toggleReady,
    startCountdownShot,
    finalizeSession,
    requestRetake,
    syncRoomPhotos,
  };
}
