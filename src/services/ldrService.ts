import { APP_CONFIG } from '../config/constants';
import type {
  LDRPhotoRecord,
  LDRRole,
  LDRRoomRecord,
  LDRRoomStatus,
} from '../types/ldr';
import type { FilterId, PaperToneId, ShotCount, TemplateId } from '../types/photobooth';
import { getSupabaseClient } from './supabaseClient';

const BUCKET_NAME = 'ldr-photos';

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

/**
 * Ensures an anonymous Supabase auth session exists when anonymous sign-in is enabled,
 * so RLS policies using auth.role() = 'authenticated' or anon access work smoothly.
 */
export async function ensureLDRAuthSession(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase environment variables are not configured.');
  }
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    // Attempt optional anonymous auth; room-scoped RLS policies also allow anon role.
    await supabase.auth.signInAnonymously().catch(() => undefined);
  }
}

export async function createLDRRoom(params: {
  hostName: string;
  shotCount: ShotCount;
  templateId: TemplateId;
  filterId: FilterId;
  paperTone: PaperToneId;
}): Promise<LDRRoomRecord> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  await ensureLDRAuthSession();

  const expiresAt = new Date(
    Date.now() + APP_CONFIG.ldrRoomTtlHours * 60 * 60 * 1000
  ).toISOString();

  const roomCode = generateRoomCode();
  const { data, error } = await supabase
    .from('ldr_rooms')
    .insert({
      room_code: roomCode,
      host_name: params.hostName.trim() || 'Host',
      host_ready: true,
      guest_ready: false,
      status: 'waiting',
      shot_count: params.shotCount,
      current_shot_index: 0,
      template_id: params.templateId,
      filter_id: params.filterId,
      paper_tone: params.paperTone,
      expires_at: expiresAt,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to create LDR room.');
  }
  return data as LDRRoomRecord;
}

export async function getLDRRoomByCode(roomCode: string): Promise<LDRRoomRecord | null> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('ldr_rooms')
    .select('*')
    .eq('room_code', roomCode.trim().toUpperCase())
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const room = data as LDRRoomRecord;
  if (new Date(room.expires_at).getTime() < Date.now() && room.status !== 'expired') {
    await updateLDRRoom(room.id, { status: 'expired' });
    return { ...room, status: 'expired' };
  }
  return room;
}

export async function joinLDRRoomAsGuest(
  roomId: string,
  guestName: string
): Promise<LDRRoomRecord> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  await ensureLDRAuthSession();

  const { data, error } = await supabase
    .from('ldr_rooms')
    .update({
      guest_name: guestName.trim() || 'Guest',
      guest_ready: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', roomId)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Unable to join LDR room.');
  }
  return data as LDRRoomRecord;
}

export async function updateLDRRoom(
  roomId: string,
  patch: Partial<{
    host_ready: boolean;
    guest_ready: boolean;
    status: LDRRoomStatus;
    shot_count: ShotCount;
    current_shot_index: number;
    countdown_start_at: string | null;
    template_id: TemplateId;
    filter_id: FilterId;
    paper_tone: PaperToneId;
  }>
): Promise<LDRRoomRecord> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('ldr_rooms')
    .update({
      ...patch,
      updated_at: new Date().toISOString(),
    })
    .eq('id', roomId)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to update LDR room.');
  }
  return data as LDRRoomRecord;
}

export async function uploadLDRPhoto(params: {
  roomId: string;
  role: LDRRole;
  slotIndex: number;
  dataUrl: string;
}): Promise<LDRPhotoRecord> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const res = await fetch(params.dataUrl);
  const blob = await res.blob();
  const filePath = `${params.roomId}/${params.role}-slot-${params.slotIndex}-${Date.now()}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, blob, {
      contentType: 'image/jpeg',
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  const { data: pubData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
  const publicUrl = pubData.publicUrl;

  const { data, error: dbError } = await supabase
    .from('ldr_photos')
    .upsert(
      {
        room_id: params.roomId,
        role: params.role,
        slot_index: params.slotIndex,
        storage_path: filePath,
        public_url: publicUrl,
      },
      { onConflict: 'room_id,role,slot_index' }
    )
    .select('*')
    .single();

  if (dbError || !data) {
    throw new Error(dbError?.message || 'Failed to save photo record.');
  }

  return data as LDRPhotoRecord;
}

export async function fetchLDRPhotos(roomId: string): Promise<LDRPhotoRecord[]> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('ldr_photos')
    .select('*')
    .eq('room_id', roomId)
    .order('slot_index', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as LDRPhotoRecord[];
}

export async function clearLDRRoomPhotos(roomId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const existing = await fetchLDRPhotos(roomId);
  if (existing.length > 0) {
    const paths = existing.map((p) => p.storage_path);
    await supabase.storage.from(BUCKET_NAME).remove(paths);
    await supabase.from('ldr_photos').delete().eq('room_id', roomId);
  }
}

export async function cleanupExpiredRooms(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  await supabase
    .from('ldr_rooms')
    .update({ status: 'expired' })
    .lt('expires_at', new Date().toISOString())
    .neq('status', 'expired');
}
