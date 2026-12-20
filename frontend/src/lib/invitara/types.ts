export type EventType =
  | 'WEDDING'
  | 'BIRTHDAY'
  | 'PARTIES'
  | 'CORPORATE'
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

export type SalutationType = 'SOLO' | 'COUPLE' | 'FAMILY';

export type ApprovalStatus = 'APPROVED' | 'PENDING_APPROVAL' | 'REJECTED';

export interface ScheduleItem {
  time: string;
  title: string;
  description?: string;
  location?: string;
  icon?: string;
  functionTag?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RegistryLink {
  label: string;
  url: string;
}

export interface SectionConfigItem {
  id: string;
  label: string;
  enabled: boolean;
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
  storyTitle?: string | null;
  storyBody?: string | null;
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
  openingStyle?: string;
  musicTrackId?: string | null;
  designConfig?: DesignConfig | null;
  sectionsConfig?: SectionConfigItem[];
  scheduleItems?: ScheduleItem[];
  faqItems?: FaqItem[];
  dressCode?: string | null;
  registryLinks?: RegistryLink[];
  galleryPhotos?: string[];
  whatsappTemplate?: string | null;
  rsvpDeadline?: string | null;
  maxCapacity?: number | null;
  allowPlusOnes: boolean;
  requireApproval: boolean;
  collectDietary: boolean;
  seatingPublished?: boolean;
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
  side?: string | null;
  functionTag?: string | null;
  salutationType?: SalutationType;
  rsvpStatus: RsvpStatus;
  approvalStatus?: ApprovalStatus;
  plusOnesAllowed: number;
  plusOnesCount: number;
  dietaryNotes?: string | null;
  songRequest?: string | null;
  personalMessage?: string | null;
  inviteToken: string;
  qrCodeToken: string;
  tableId?: string | null;
  seatNumber?: number | null;
  table?: { id: string; name: string } | null;
  whatsappSentAt?: string | null;
  openedAt?: string | null;
  respondedAt?: string | null;
  checkedInAt?: string | null;
  checkedInBy?: string | null;
  createdAt?: string;
}

export interface SeatingTable {
  id: string;
  eventId: string;
  name: string;
  shape: 'ROUND' | 'SQUARE' | 'LONG' | 'HEAD';
  capacity: number;
  posX: number;
  posY: number;
  rotation?: number;
}

export interface PlanningTask {
  id: string;
  eventId: string;
  title: string;
  category: string;
  dueDate?: string | null;
  completed: boolean;
  assignee?: string | null;
}

export interface BudgetItem {
  id: string;
  eventId: string;
  title: string;
  category: string;
  estimatedAmount: number;
  actualAmount: number;
  depositPaid: number;
  notes?: string | null;
}

export interface VendorItem {
  id: string;
  eventId: string;
  name: string;
  category: string;
  phone?: string | null;
  email?: string | null;
  status: string;
  notes?: string | null;
}

export interface CoPlanner {
  id: string;
  eventId: string;
  name: string;
  email: string;
  roleLabel: string;
  permissions: Record<string, 'edit' | 'view' | 'none'>;
}

export interface GuestPhoto {
  id: string;
  eventId: string;
  uploaderName: string;
  imageUrl: string;
  caption?: string | null;
  approved: boolean;
  createdAt: string;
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
  storyTitle?: string | null;
  storyBody?: string | null;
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
  openingStyle?: string;
  musicTrackId?: string | null;
  designConfig?: DesignConfig | null;
  sectionsConfig?: SectionConfigItem[];
  scheduleItems?: ScheduleItem[];
  faqItems?: FaqItem[];
  dressCode?: string | null;
  registryLinks?: RegistryLink[];
  galleryPhotos?: string[];
  guestPhotos?: GuestPhoto[];
  rsvpDeadline?: string | null;
  maxCapacity?: number | null;
  remainingCapacity?: number | null;
  allowPlusOnes?: boolean;
  requireApproval?: boolean;
  collectDietary?: boolean;
  seatingPublished?: boolean;
  seatingDirectory?: Array<{
    fullName: string;
    tableName: string;
    seatNumber?: number | null;
  }>;
  organization?: {
    name: string;
    brandColor?: string;
  };
  personalizedGuest?: {
    fullName: string;
    email?: string | null;
    salutationType?: SalutationType;
    rsvpStatus: RsvpStatus;
    approvalStatus?: ApprovalStatus;
    plusOnesAllowed: number;
    plusOnesCount: number;
    dietaryNotes?: string | null;
    songRequest?: string | null;
    personalMessage?: string | null;
    inviteToken: string;
    tableName?: string | null;
    seatNumber?: number | null;
    pass?: PassPayload | null;
  } | null;
}
