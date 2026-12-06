export type EventType =
  | 'WEDDING'
  | 'CORPORATE'
  | 'BIRTHDAY'
  | 'GALA'
  | 'CONFERENCE'
  | 'RELIGIOUS'
  | 'GRADUATION'
  | 'OTHER';

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'CANCELLED';

export type RsvpStatus =
  | 'PENDING'
  | 'ATTENDING'
  | 'DECLINED'
  | 'MAYBE'
  | 'WAITLISTED';

export interface ScheduleItem {
  time: string;
  title: string;
  description?: string;
  location?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RegistryLink {
  label: string;
  url: string;
}

export interface DesignConfig {
  accentColor?: string;
  envelopeReveal?: boolean;
  fontStyle?: 'editorial' | 'modern';
  showCountdown?: boolean;
}

export interface EventStats {
  totalInvited: number;
  responded: number;
  attending: number;
  declined: number;
  maybe: number;
  waitlisted: number;
  pending: number;
  confirmedHeadcount: number;
  checkedIn: number;
}

export interface InvitaraEvent {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  description?: string | null;
  hostNames?: string | null;
  eventType: EventType;
  status: EventStatus;
  startsAt: string;
  endsAt?: string | null;
  timezone: string;
  venueName?: string | null;
  venueAddress?: string | null;
  venueMapUrl?: string | null;
  isVirtual: boolean;
  virtualMeetingUrl?: string | null;
  coverImageUrl?: string | null;
  themeId: string;
  designConfig?: DesignConfig | null;
  scheduleItems?: ScheduleItem[];
  faqItems?: FaqItem[];
  dressCode?: string | null;
  registryLinks?: RegistryLink[];
  rsvpDeadline?: string | null;
  maxCapacity?: number | null;
  allowPlusOnes: boolean;
  requireApproval: boolean;
  collectDietary: boolean;
  isPasswordProtected: boolean;
  hasAccessPin?: boolean;
  viewCount: number;
  createdAt?: string;
  updatedAt?: string;
  stats?: EventStats;
}

export interface InvitaraGuest {
  id: string;
  eventId: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  groupName?: string | null;
  rsvpStatus: RsvpStatus;
  plusOnesAllowed: number;
  plusOnesCount: number;
  dietaryNotes?: string | null;
  songRequest?: string | null;
  personalMessage?: string | null;
  inviteToken: string;
  qrCodeToken: string;
  respondedAt?: string | null;
  checkedInAt?: string | null;
  checkedInBy?: string | null;
  createdAt?: string;
}

export interface ActivityEntry {
  id: string;
  eventId: string;
  type: string;
  summary: string;
  createdAt: string;
  event?: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface DashboardOverview {
  summary: {
    totalEvents: number;
    publishedEvents: number;
    totalGuests: number;
    totalResponded: number;
    confirmedHeadcount: number;
    checkedInCount: number;
    totalViews: number;
  };
  upcomingEvents: InvitaraEvent[];
  recentActivity: ActivityEntry[];
}

export interface PassPayload {
  signedPassToken: string;
  qrDataUrl: string;
}

export interface PublicInvitationResponse {
  locked: boolean;
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  hostNames?: string | null;
  eventType: EventType;
  startsAt?: string;
  endsAt?: string | null;
  timezone?: string;
  venueName?: string | null;
  venueAddress?: string | null;
  venueMapUrl?: string | null;
  isVirtual?: boolean;
  virtualMeetingUrl?: string | null;
  coverImageUrl?: string | null;
  themeId: string;
  designConfig?: DesignConfig | null;
  scheduleItems?: ScheduleItem[];
  faqItems?: FaqItem[];
  dressCode?: string | null;
  registryLinks?: RegistryLink[];
  rsvpDeadline?: string | null;
  maxCapacity?: number | null;
  remainingCapacity?: number | null;
  allowPlusOnes?: boolean;
  collectDietary?: boolean;
  organization?: {
    name: string;
    brandColor?: string;
  };
  personalizedGuest?: {
    fullName: string;
    email?: string | null;
    rsvpStatus: RsvpStatus;
    plusOnesAllowed: number;
    plusOnesCount: number;
    dietaryNotes?: string | null;
    songRequest?: string | null;
    personalMessage?: string | null;
    inviteToken: string;
    pass?: PassPayload | null;
  } | null;
}

