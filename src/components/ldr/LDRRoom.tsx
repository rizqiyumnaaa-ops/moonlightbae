import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  Download,
  HeartHandshake,
  RotateCcw,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { useSessionStore } from '../../contexts/useSessionStore';
import { useToast } from '../../contexts/useToast';
import { useCamera } from '../../hooks/useCamera';
import { useLDRRoom } from '../../hooks/useLDRRoom';
import type { ShotCount } from '../../types/photobooth';
import { renderPhotoStripCanvas } from '../../utils/stripRenderer';
import { PixelHeart, PixelStar } from '../ui/PixelAssets';
import { RetroWindow } from '../ui/RetroWindow';
import { LDRCamera } from './LDRCamera';
import { WaitingRoom } from './WaitingRoom';

type MobileLDRTab = 'booth' | 'partner' | 'strip';

export const LDRRoom: React.FC = () => {
  const { roomCode: paramCode } = useParams<{ roomCode?: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const mirrored = useSessionStore((s) => s.mirrored);
  const setMirrored = useSessionStore((s) => s.setMirrored);
  const loadMergedLDRPhotos = useSessionStore((s) => s.loadMergedLDRPhotos);

  const camera = useCamera();
  const partnerVideoRef = useRef<HTMLVideoElement | null>(null);
  const partnerMiniVideoRef = useRef<HTMLVideoElement | null>(null);

  const {
    configured,
    room,
    role,
    photos: ldrPhotos,
    mergedPhotos,
    countdown,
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
    confirmRemoteVideoPlaying,
    handleCreateRoom,
    handleJoinRoom,
    toggleReady,
    startCountdownShot,
    finalizeSession,
    requestRetake,
  } = useLDRRoom(paramCode, camera.stream);

  useEffect(() => {
    videoRef.current = camera.videoRef.current;
  });

  const [hostName, setHostName] = useState('Host_2004');
  const [guestName, setGuestName] = useState('');
  const [joinCode, setJoinCode] = useState(paramCode || '');
  const [shotCount, setShotCount] = useState<ShotCount>(4);
  const [stripPreviewUrl, setStripPreviewUrl] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileLDRTab>('booth');

  const bindRemoteVideoElement = useCallback(
    (el: HTMLVideoElement | null) => {
      if (!el) return;
      if (el.srcObject !== remoteStream) {
        el.srcObject = remoteStream;
      }
      if (remoteStream) {
        el.play().catch(() => undefined);
      }
    },
    [remoteStream]
  );

  // Bind WebRTC remoteStream to both main Partner Feed and mobile mini-preview video elements
  useEffect(() => {
    bindRemoteVideoElement(partnerVideoRef.current);
    bindRemoteVideoElement(partnerMiniVideoRef.current);
  }, [bindRemoteVideoElement, remoteStream, mobileTab, peerConnected, room?.guest_name]);

  useEffect(() => {
    if (mergedPhotos.length === 0 || !room) {
      setStripPreviewUrl(null);
      return;
    }

    const baseState = useSessionStore.getState();
    const padded: (typeof mergedPhotos[number] | null)[] = [null, null, null, null];
    mergedPhotos.forEach((p, idx) => {
      if (idx < 4) padded[idx] = p;
    });

    renderPhotoStripCanvas(
      {
        ...baseState,
        shotCount: room.shot_count,
        photos: padded,
        selectedTemplate: room.template_id,
        selectedFilter: room.filter_id,
        paperTone: room.paper_tone,
        customCaption: `${room.host_name.toUpperCase()} ♥ ${(
          room.guest_name || 'GUEST'
        ).toUpperCase()}`,
      },
      { scale: 1, includeBackdrop: false }
    )
      .then((canvas) => setStripPreviewUrl(canvas.toDataURL('image/png')))
      .catch(() => undefined);
  }, [mergedPhotos, room]);

  useEffect(() => {
    if (room && mergedPhotos.length >= room.shot_count && room.shot_count > 0) {
      setMobileTab('strip');
    }
  }, [mergedPhotos.length, room]);

  const handleDownloadMergedStrip = () => {
    if (!stripPreviewUrl || !room) return;
    const a = document.createElement('a');
    a.href = stripPreviewUrl;
    a.download = `moonlightbae-ldr-${room.room_code}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Downloaded LDR combined photo strip!', 'success');
  };

  const handleOpenInStudioEditor = () => {
    if (mergedPhotos.length === 0) return;
    loadMergedLDRPhotos(mergedPhotos);
    navigate('/studio');
    showToast('Loaded LDR shots into Photo Editor!', 'success');
  };

  if (!configured) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        <RetroWindow
          title="Supabase Setup Required"
          icon={<AlertCircle className="h-4 w-4" />}
          titleBarColor="red"
          statusBarText="LDR SYNC WAITING FOR ENV CONFIG"
          bodyClassName="p-4 sm:p-6 space-y-4"
        >
          <h2 className="font-pixelify text-xl font-bold text-ink sm:text-2xl">
            Supabase Configuration Needed for LDR Mode
          </h2>
          <p className="text-sm leading-relaxed text-ink/85">
            LDR Mode uses Supabase Database, Realtime, and Storage so Host and Guest
            synchronize countdowns and merge photos across devices in real time. To
            activate LDR Mode:
          </p>
          <ol className="list-decimal space-y-1.5 pl-5 font-mono text-xs text-ink">
            <li>
              Run <code>supabase/schema.sql</code> in your Supabase SQL Editor.
            </li>
            <li>
              Add <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> (or Vercel
              Environment Variables).
            </li>
            <li>Restart the dev server or redeploy on Vercel.</li>
          </ol>
          <button
            type="button"
            onClick={() => navigate('/studio')}
            className="retro-btn retro-btn-primary w-full px-6 py-2.5 text-xs uppercase sm:w-auto"
          >
            Open Solo Photo Studio Meanwhile →
          </button>
        </RetroWindow>
      </div>
    );
  }

  if (room?.status === 'expired') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
        <RetroWindow
          title="Room Expired"
          icon={<AlertCircle className="h-4 w-4" />}
          titleBarColor="red"
          statusBarText={`ROOM #${room.room_code} • EXPIRED`}
          bodyClassName="p-4 sm:p-6 space-y-4"
        >
          <h2 className="font-pixelify text-xl font-bold text-ink sm:text-2xl">
            This LDR Room Has Expired
          </h2>
          <p className="text-sm text-ink/85">
            LDR photobooth rooms expire automatically after 4 hours for privacy.
            Create a new room or launch the solo studio.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/ldr')}
              className="retro-btn retro-btn-primary px-5 py-2.5 text-xs uppercase"
            >
              Create New LDR Room
            </button>
            <button
              type="button"
              onClick={() => navigate('/studio')}
              className="retro-btn retro-btn-blue px-5 py-2.5 text-xs uppercase"
            >
              Open Solo Studio
            </button>
          </div>
        </RetroWindow>
      </div>
    );
  }

  if (!room || (paramCode && role === 'guest' && !room.guest_name)) {
    return (
      <div className="mx-auto max-w-4xl px-3 py-8 sm:px-6 sm:py-10">
        <div className="mb-7 text-center">
          <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-butter px-3 py-0.5 font-vt text-base font-bold uppercase text-ink shadow-hard-sm">
            <HeartHandshake className="h-4 w-4" />
            <span>LDR VIDEO PHOTOBOOTH</span>
          </span>
          <h1 className="mt-3 font-pixelify text-3xl font-bold text-ink sm:text-4xl">
            Long Distance Photobooth
          </h1>
          <p className="mt-2 text-xs text-ink/85 sm:text-sm">
            Connect two cameras across cities with synced 3-second countdowns.
          </p>
        </div>

        {error && (
          <div className="mb-5 border-2 border-ink bg-cherry p-3 text-center font-mono text-xs font-bold text-cloud shadow-hard-sm">
            {error}
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          {!paramCode && (
            <RetroWindow
              title="Host a New Room"
              icon={<PixelStar className="h-4 w-4" />}
              titleBarColor="pink"
              bodyClassName="p-4 sm:p-5 space-y-4"
            >
              <label className="block font-mono text-xs font-bold text-ink">
                <span className="mb-1 block">YOUR NAME (HOST):</span>
                <input
                  type="text"
                  maxLength={24}
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  className="retro-input w-full px-3 py-2 text-xs"
                />
              </label>

              <div>
                <span className="mb-1.5 block font-mono text-xs font-bold text-ink">
                  SHOT COUNT:
                </span>
                <div className="flex gap-2">
                  {([3, 4] as ShotCount[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setShotCount(c)}
                      className={`flex-1 border-2 border-ink py-2 font-mono text-xs font-bold ${
                        shotCount === c ? 'bg-digitalblue text-cloud' : 'bg-cloud text-ink'
                      }`}
                    >
                      {c} SHOTS
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={async () => {
                  const created = await handleCreateRoom(hostName, shotCount);
                  if (created) {
                    showToast(`Created room ${created.room_code}!`, 'success');
                  }
                }}
                className="retro-btn retro-btn-primary w-full py-3 text-xs uppercase"
              >
                {loading ? 'Creating Room...' : 'Create LDR Room'}
              </button>
            </RetroWindow>
          )}

          <RetroWindow
            title="Join Existing Room"
            icon={<UserPlus className="h-4 w-4" />}
            titleBarColor="blue"
            className={paramCode ? 'md:col-span-2 md:mx-auto md:w-full md:max-w-md' : ''}
            bodyClassName="p-4 sm:p-5 space-y-4"
          >
            <label className="block font-mono text-xs font-bold text-ink">
              <span className="mb-1 block">ROOM CODE:</span>
              <input
                type="text"
                maxLength={10}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="e.g. A7K9M2"
                className="retro-input w-full px-3 py-2 font-mono text-xs uppercase"
              />
            </label>

            <label className="block font-mono text-xs font-bold text-ink">
              <span className="mb-1 block">YOUR NAME (GUEST):</span>
              <input
                type="text"
                maxLength={24}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Enter your name"
                className="retro-input w-full px-3 py-2 text-xs"
              />
            </label>

            <button
              type="button"
              disabled={loading || !joinCode.trim() || !guestName.trim()}
              onClick={async () => {
                const joined = await handleJoinRoom(joinCode, guestName);
                if (joined) {
                  showToast(`Joined room ${joined.room_code}!`, 'success');
                }
              }}
              className="retro-btn retro-btn-blue w-full py-3 text-xs uppercase"
            >
              {loading ? 'Joining Room...' : 'Enter Waiting Room'}
            </button>
          </RetroWindow>
        </div>
      </div>
    );
  }

  const peerRole = role === 'host' ? 'guest' : 'host';
  const latestPeerPhoto = [...ldrPhotos]
    .filter((p) => p.role === peerRole)
    .sort((a, b) => b.slot_index - a.slot_index)[0];

  const partnerModeBadge =
    partnerVideoMode === 'webrtc'
      ? 'LIVE P2P'
      : partnerVideoMode === 'relay'
        ? 'LIVE SYNC'
        : peerConnected
          ? 'CONNECTING'
          : 'OFFLINE';

  const showingLiveWebrtc = Boolean(remoteStream && remoteVideoReady);

  const renderPartnerFeedContent = (videoRefToUse: React.RefObject<HTMLVideoElement | null>) => (
    <>
      <video
        ref={(el) => {
          videoRefToUse.current = el;
          bindRemoteVideoElement(el);
        }}
        autoPlay
        playsInline
        muted
        onLoadedData={(e) => {
          if (e.currentTarget.videoWidth > 0) confirmRemoteVideoPlaying();
        }}
        onPlaying={(e) => {
          if (e.currentTarget.videoWidth > 0) confirmRemoteVideoPlaying();
        }}
        className={
          showingLiveWebrtc
            ? 'relative z-10 h-full w-full object-cover'
            : 'pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0'
        }
      />

      {!showingLiveWebrtc && remotePreviewFrame && (
        <img
          src={remotePreviewFrame}
          alt="Partner live camera preview"
          className="relative z-10 h-full w-full object-cover"
        />
      )}

      {!showingLiveWebrtc && !remotePreviewFrame && latestPeerPhoto && (
        <img
          src={latestPeerPhoto.public_url}
          crossOrigin="anonymous"
          alt="Partner latest captured frame"
          className="relative z-10 h-full w-full object-cover"
        />
      )}

      {!showingLiveWebrtc && !remotePreviewFrame && !latestPeerPhoto && (
        <div className="relative z-10 p-4 text-center text-cloud">
          <PixelHeart className="mx-auto h-7 w-7" />
          <p className="mt-2 font-mono text-[11px] font-bold">
            {peerConnected
              ? 'Partner online! Enable cameras on both devices to stream live.'
              : 'Share the room link so your partner joins this window.'}
          </p>
        </div>
      )}
    </>
  );

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
      {error && (
        <div className="mb-4 border-2 border-ink bg-cherry p-3 font-mono text-xs font-bold text-cloud shadow-hard-sm">
          {error}
        </div>
      )}

      {/* Mobile View Switcher (< lg) */}
      <div className="mb-4 grid grid-cols-3 gap-1.5 lg:hidden" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'booth'}
          onClick={() => setMobileTab('booth')}
          className={`retro-btn flex min-w-0 items-center justify-center gap-1 px-1.5 py-2 text-[10px] uppercase sm:px-2 sm:text-[11px] ${
            mobileTab === 'booth' ? 'bg-digitalblue text-cloud' : 'bg-cloud text-ink'
          }`}
        >
          <Camera className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
          <span className="truncate">Cam &amp; Room</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'partner'}
          onClick={() => setMobileTab('partner')}
          className={`retro-btn flex min-w-0 items-center justify-center gap-1 px-1.5 py-2 text-[10px] uppercase sm:px-2 sm:text-[11px] ${
            mobileTab === 'partner' ? 'bg-lavender text-ink' : 'bg-cloud text-ink'
          }`}
        >
          <Users className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
          <span className="truncate">Partner</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'strip'}
          onClick={() => setMobileTab('strip')}
          className={`retro-btn flex min-w-0 items-center justify-center gap-1 px-1.5 py-2 text-[10px] uppercase sm:px-2 sm:text-[11px] ${
            mobileTab === 'strip' ? 'bg-butter text-ink' : 'bg-cloud text-ink'
          }`}
        >
          <HeartHandshake className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
          <span className="truncate">
            Strip {mergedPhotos.length}/{room.shot_count}
          </span>
        </button>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-12">
        {/* Left: Messenger Controls + Two Participant Windows */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div className={mobileTab === 'booth' ? 'block' : 'hidden lg:block'}>
            <WaitingRoom
              room={room}
              role={role}
              invitationUrl={invitationUrl}
              peerConnected={peerConnected}
              cameraGranted={camera.permission === 'granted'}
              completedSlots={mergedPhotos.length}
              onToggleReady={toggleReady}
              onStartNextShot={() => startCountdownShot(mergedPhotos.length)}
              onFinalizeStrip={finalizeSession}
              onRequestRetake={requestRetake}
            />
          </div>

          {/* Mobile Compact Partner Live Preview inside Cam & Room tab */}
          {mobileTab === 'booth' && peerConnected && (
            <div className="lg:hidden">
              <RetroWindow
                title={`Partner Live (${
                  peerRole === 'guest' ? room.guest_name || 'Guest' : room.host_name
                }) • ${partnerModeBadge}`}
                titleBarColor="lavender"
                bodyClassName="p-2"
              >
                <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden border-2 border-ink bg-ink">
                  {renderPartnerFeedContent(partnerMiniVideoRef)}
                </div>
              </RetroWindow>
            </div>
          )}

          {/* Two Participant Windows */}
          <div className="grid gap-4 md:grid-cols-2">
            <div
              className={
                mobileTab === 'booth'
                  ? 'min-w-0 block'
                  : 'pointer-events-none fixed left-0 top-0 -z-10 h-1 w-1 overflow-hidden opacity-0 lg:pointer-events-auto lg:static lg:z-auto lg:h-auto lg:w-auto lg:overflow-visible lg:opacity-100'
              }
            >
              <LDRCamera
                videoRef={camera.videoRef}
                permission={camera.permission}
                errorMessage={camera.errorMessage}
                mirrored={mirrored}
                countdown={countdown}
                uploadingShot={uploadingShot}
                windowTitle={`Your Camera (${role.toUpperCase()})`}
                onEnableCamera={() => camera.startCamera()}
                onToggleMirror={() => setMirrored(!mirrored)}
                onFlipCamera={camera.flipCamera}
              />
            </div>

            <div className={mobileTab === 'partner' ? 'min-w-0 block' : 'min-w-0 hidden lg:block'}>
              <RetroWindow
                title={`Partner Feed (${peerRole.toUpperCase()})`}
                titleBarColor="lavender"
                statusBarText={`STREAM: ${partnerModeBadge}`}
                bodyClassName="p-2.5 sm:p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 border-2 border-ink bg-babypink px-2.5 py-1.5 font-vt text-base text-ink sm:px-3">
                  <span className="inline-flex min-w-0 items-center gap-1.5 font-bold">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full border border-ink ${
                        showingLiveWebrtc || remotePreviewFrame
                          ? 'animate-blink-rec bg-cherry'
                          : peerConnected
                            ? 'bg-aquapixel'
                            : 'bg-ink/30'
                      }`}
                    />
                    <span className="truncate">
                      {peerRole === 'guest'
                        ? room.guest_name || 'Awaiting Guest'
                        : room.host_name}
                    </span>
                  </span>
                  <span className="shrink-0 border border-ink bg-cloud px-1.5 text-sm">
                    {partnerModeBadge}
                  </span>
                </div>

                <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border-2 border-ink bg-ink">
                  {renderPartnerFeedContent(partnerVideoRef)}
                </div>
              </RetroWindow>
            </div>
          </div>
        </div>

        {/* Right: Combined LDR Strip Result Window */}
        <div
          className={`min-w-0 lg:col-span-5 ${
            mobileTab === 'strip' ? 'block' : 'hidden lg:block'
          }`}
        >
          <RetroWindow
            title="Combined LDR Photo Strip"
            icon={<HeartHandshake className="h-3.5 w-3.5" />}
            titleBarColor="yellow"
            statusBarText={`MERGED: ${mergedPhotos.length}/${room.shot_count} FRAMES`}
            bodyClassName="p-3 sm:p-4 space-y-4"
          >
            {stripPreviewUrl ? (
              <div className="y2k-bg-album-contrast flex justify-center border-2 border-ink p-3 sm:p-4">
                <img
                  src={stripPreviewUrl}
                  alt="Combined LDR photo strip"
                  className="max-h-[540px] w-auto max-w-full border-2 border-ink shadow-hard"
                />
              </div>
            ) : (
              <div className="flex min-h-[260px] flex-col items-center justify-center border-2 border-dashed border-ink bg-babypink p-5 text-center sm:h-80">
                <HeartHandshake className="h-10 w-10 text-digitalblue" />
                <p className="mt-3 font-pixelify text-lg font-bold text-ink">
                  Ready for Dual Capture
                </p>
                <p className="mt-1 max-w-xs text-xs text-ink/80">
                  Once both cameras are enabled and Guest presses Ready, Host can
                  trigger each synced 3-second countdown shot.
                </p>
              </div>
            )}

            {mergedPhotos.length > 0 && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleDownloadMergedStrip}
                  className="retro-btn retro-btn-primary inline-flex w-full items-center justify-center gap-2 py-2.5 text-xs uppercase"
                >
                  <Download className="h-4 w-4" />
                  <span>Save Combined PNG</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenInStudioEditor}
                  className="retro-btn retro-btn-blue inline-flex w-full items-center justify-center gap-2 py-2.5 text-xs uppercase"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Open in Studio Editor</span>
                </button>

                {role === 'host' && (
                  <button
                    type="button"
                    onClick={requestRetake}
                    className="retro-btn retro-btn-red inline-flex w-full items-center justify-center gap-2 py-2 text-xs uppercase"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retake LDR Session</span>
                  </button>
                )}
              </div>
            )}
          </RetroWindow>
        </div>
      </div>
    </div>
  );
};
