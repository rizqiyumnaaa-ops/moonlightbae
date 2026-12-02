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
      title={`LDR Room #${room.room_code}`}
      icon={<Users className="h-3.5 w-3.5" />}
      titleBarColor="pink"
      statusBarText={`ROLE: ${role.toUpperCase()} • ${room.status.toUpperCase()}`}
      statusRightText={`SHOTS: ${completedSlots}/${room.shot_count}`}
      bodyClassName="p-3 sm:p-4 space-y-3.5"
    >
      {/* Invitation Link Bar */}
      <div className="border-2 border-ink bg-butter/60 p-2.5 sm:p-3">
        <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-ink">
          <Link2 className="h-3.5 w-3.5 shrink-0" />
          <span>INVITATION LINK (SEND TO GUEST):</span>
        </p>
        <div className="flex min-w-0 items-center gap-2">
          <input
            type="text"
            readOnly
            value={invitationUrl}
            aria-label="LDR invitation link"
            className="retro-input min-w-0 flex-1 px-2.5 py-1.5 font-mono text-[11px]"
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
      <div className="grid gap-2.5 sm:grid-cols-2">
        <ReadyStatus
          label="HOST"
          name={room.host_name}
          ready={room.host_ready}
          connected={true}
        />
        <ReadyStatus
          label="GUEST"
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
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {role === 'guest' && (
          <button
            type="button"
            disabled={!cameraGranted}
            onClick={() => onToggleReady(!myReady)}
            className={`retro-btn w-full py-2.5 px-4 text-center text-xs uppercase sm:flex-1 ${
              myReady ? 'retro-btn-yellow' : 'retro-btn-primary'
            }`}
          >
            {!cameraGranted
              ? 'Enable Camera First'
              : myReady
                ? 'Ready ✓ (Tap to Pause)'
                : 'Press Ready'}
          </button>
        )}

        {role === 'host' && (
          <>
            <button
              type="button"
              disabled={!canHostStart}
              onClick={onStartNextShot}
              className="retro-btn retro-btn-primary inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-center text-xs uppercase sm:flex-1"
            >
              <Play className="h-4 w-4 shrink-0" />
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

            <div className="flex flex-wrap gap-2">
              {completedSlots > 0 && (
                <button
                  type="button"
                  onClick={onFinalizeStrip}
                  className="retro-btn retro-btn-blue flex-1 px-4 py-2.5 text-xs uppercase sm:flex-initial"
                >
                  Finish ({completedSlots}/{room.shot_count})
                </button>
              )}

              {completedSlots > 0 && (
                <button
                  type="button"
                  onClick={onRequestRetake}
                  className="retro-btn retro-btn-red inline-flex flex-1 items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs uppercase sm:flex-initial"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake All</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </RetroWindow>
  );
};
