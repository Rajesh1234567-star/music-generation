/**
 * Type definitions for Music Generation API
 */

export interface AudioSetting {
  sample_rate?: number;
  bitrate?: number;
  format?: 'mp3' | 'wav';
}

export interface MusicGenerationRequest {
  model: string;
  prompt: string;
  lyrics: string;
  stream?: boolean;
  output_format?: 'hex' | 'url';
  audio_setting?: AudioSetting;
}

export interface MusicGenerationResponse {
  data: {
    status: number; // 1 = in progress, 2 = completed
    audio: string; // Hex-encoded audio or URL
  };
  trace_id: string;
  extra_info?: {
    music_duration?: number;
    music_sample_rate?: number;
    music_channel?: number;
    bitrate?: number;
    music_size?: number;
  };
  base_resp: {
    status_code: number;
    status_msg: string;
  };
}

export interface MusicGenerationError {
  base_resp: {
    status_code: number;
    status_msg: string;
  };
  trace_id?: string;
  error?: {
    code: string;
    message: string;
  };
}

export interface MusicGenerationRequestBody {
  email: string;
  customerId?: string;
  subscriptionCache?: {
    customerId?: string;
  };
  prompt: string;
  lyrics: string;
  model?: string;
  stream?: boolean;
  output_format?: 'hex' | 'url';
  audio_setting?: AudioSetting;
}

export interface CreditCheckResult {
  hasCredits: boolean;
  currentCredits?: number;
  requiredCredits?: number;
}

export interface AutoTopUpResult {
  triggered: boolean;
  success?: boolean;
  amount?: number;
  error?: string;
}

export interface TeamInfo {
  isTeamMember: boolean;
  adminCustomerId?: string;
  teamMemberId?: string;
}

