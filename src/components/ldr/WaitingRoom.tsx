import React, { useState } from 'react';
import { Check, Copy, Link2, Play, RotateCcw, Users } from 'lucide-react';
import type { LDRRole, LDRRoomRecord } from '../../types/ldr';
import { RetroProgressBar } from '../ui/RetroProgressBar';
import { RetroWindow } from '../ui/RetroWindow';
import { ReadyStatus } from './ReadyStatus';

interface WaitingRoomProps {
  room: LDRRoomRecord;
  role: LDRRole;
  invitationUrl: string;
  peerConnected: boolean;
  cameraGranted: boolean;
  completedSlots: number;
  onToggleReady: (ready: boolean) => void;
  onStartNextShot: () => void;
  onFinalizeStrip: () => void;
  onRequestRetake: () => void;
}

export const WaitingRoom: React.FC<WaitingRoomProps> = ({
  room,
  role,
  invitationUrl,
  peerConnected,
  cameraGranted,
  completedSlots,
  onToggleReady,
  onStartNextShot,
  onFinalizeStrip,
  onRequestRetake,
}) => {
  const [copied, setCopied] = useState(false);

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(invitationUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const myReady = role === 'host' ? room.host_ready : room.guest_ready;
  const canHostStart =
    role === 'host' &&
    Boolean(room.guest_name) &&
    room.guest_ready &&
    cameraGranted &&
    completedSlots < room.shot_count;

  return (
    <RetroWindow
      title={`LDR Photobooth Messenger // Room #${room.room_code}`}
      icon={<Users className="h-3.5 w-3.5" />}
      titleBarColor="pink"
      statusBarText={`ROLE: ${role.toUpperCase()} • SESSION: ${room.status.toUpperCase()}`}
      statusRightText={`SHOTS: ${completedSlots}/${room.shot_count}`}
      bodyClassName="p-4 space-y-4"
    >
      {/* Invitation Link Bar */}
      <div className="border-2 border-ink bg-butter/60 p-3">
        <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-ink">
          <Link2 className="h-3.5 w-3.5" />
          <span>INVITATION LINK (SEND TO GUEST):</span>
        </p>
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={invitationUrl}
            className="retro-input w-full px-2.5 py-1.5 font-mono text-[11px]"
          />
          <button
            type="button"
            onClick={copyInvite}
            className="retro-btn retro-btn-blue inline-flex shrink-0 items-center gap-1 px-3 py-1.5 text-[11px] uppercase"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Two Participant Status Windows */}
      <div className="grid gap-3 sm:grid-cols-2">
        <ReadyStatus
          label="HOST WINDOW"
          name={room.host_name}
          ready={room.host_ready}
          connected={true}
        />
        <ReadyStatus
          label="GUEST WINDOW"
          name={room.guest_name}
          ready={room.guest_ready}
          connected={peerConnected}
        />
      </div>

      <RetroProgressBar
        progress={(completedSlots / room.shot_count) * 100}
        label={`SESSION PROGRESS (${completedSlots}/${room.shot_count} MERGED)`}
      />

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        {role === 'guest' && (
          <button
            type="button"
            disabled={!cameraGranted}
            onClick={() => onToggleReady(!myReady)}
            className={`retro-btn flex-1 py-2.5 text-xs uppercase ${
              myReady ? 'retro-btn-yellow' : 'retro-btn-primary'
            }`}
          >
            {!cameraGranted
              ? 'Enable Camera First'
              : myReady
                ? 'Ready ✓ (Click to Pause)'
                : 'Press Ready'}
          </button>
        )}

        {role === 'host' && (
          <>
            <button
              type="button"
              disabled={!canHostStart}
              onClick={onStartNextShot}
              className="retro-btn retro-btn-primary inline-flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-xs uppercase"
            >
              <Play className="h-4 w-4" />
              <span>
                {!room.guest_name
                  ? 'Waiting for Guest...'
                  : !room.guest_ready
                    ? 'Waiting for Guest Ready'
                    : !cameraGranted
                      ? 'Enable Camera to Start'
                      : `Trigger Synced Shot 0${completedSlots + 1}/${room.shot_count}`}
              </span>
            </button>

            {completedSlots > 0 && (
              <button
                type="button"
                onClick={onFinalizeStrip}
                className="retro-btn retro-btn-blue px-4 py-2.5 text-xs uppercase"
              >
                Finish ({completedSlots}/{room.shot_count})
              </button>
            )}

            {completedSlots > 0 && (
              <button
                type="button"
                onClick={onRequestRetake}
                className="retro-btn retro-btn-red inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs uppercase"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retake All</span>
              </button>
            )}
          </>
        )}
      </div>
    </RetroWindow>
  );
};
