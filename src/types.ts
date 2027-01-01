export type ControlMode = 'keyboard' | 'voice' | 'sound' | 'both';

export type VoiceStatus =
  | 'disabled'
  | 'permission_required'
  | 'listening'
  | 'detected'
  | 'unavailable'
  | 'denied';

export type SoundStatus =
  | 'disabled'
  | 'permission_required'
  | 'listening'
  | 'clap_detected'
  | 'unavailable'
  | 'denied';

export type FeedbackKind = 'voice' | 'clap' | 'double_clap' | 'info' | 'warning';

export interface FeedbackEvent {
  id: number;
  kind: FeedbackKind;
  title: string;
  subtitle: string;
}

export interface TeamMember {
  index: number;
  name: string;
  id: string;
}

export interface SlideMeta {
  number: number;
  code: string;
  shortTitle: string;
  eyebrow: string;
  accent: string;
  transitionStyle: 'aperture' | 'glide' | 'zoom' | 'cascade' | 'matrix' | 'split' | 'radial' | 'vector' | 'perspective' | 'finale';
}
