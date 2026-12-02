import type { ShotCount, TemplateId, FilterId, PaperToneId } from './photobooth';

export type LDRRole = 'host' | 'guest';

export type LDRRoomStatus =
  | 'waiting'
  | 'countdown'
  | 'capturing'
  | 'processing'
  | 'completed'
  | 'expired';

export interface LDRRoomRecord {
  id: string;
  room_code: string;
  host_name: string;
  guest_name: string | null;
  host_ready: boolean;
  guest_ready: boolean;
  status: LDRRoomStatus;
  shot_count: ShotCount;
  current_shot_index: number;
  countdown_start_at: string | null;
  template_id: TemplateId;
  filter_id: FilterId;
  paper_tone: PaperToneId;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface LDRPhotoRecord {
  id: string;
  room_id: string;
  role: LDRRole;
  slot_index: number;
  storage_path: string;
  public_url: string;
  created_at: string;
}

export interface LDRBroadcastPayload {
  type:
    | 'countdown_start'
    | 'shot_captured'
    | 'retake_requested'
    | 'session_completed'
    | 'settings_updated'
    | 'guest_joined'
    | 'ready_changed'
    | 'webrtc_ready'
    | 'webrtc_offer'
    | 'webrtc_answer'
    | 'webrtc_ice'
    | 'webrtc_video_ack'
    | 'live_frame';
  senderRole: LDRRole;
  countdownTargetTs?: number;
  slotIndex?: number;
  shotCount?: ShotCount;
  templateId?: TemplateId;
  filterId?: FilterId;
  paperTone?: PaperToneId;
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
  frameDataUrl?: string;
  timestamp: number;
}
