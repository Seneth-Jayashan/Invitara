import QRCode from 'qrcode';
import type {
  ActivityEntry,
  BudgetItem,
  CoPlanner,
  DashboardOverview,
  EventStats,
  GuestPhoto,
  InvitaraEvent,
  InvitaraGuest,
  PlanningTask,
  PublicInvitationResponse,
  RsvpStatus,
  SeatingTable,
  VendorItem,
} from './types';

const STORAGE_KEY = 'invitara_workspace_v2';

interface DemoDatabase {
  events: InvitaraEvent[];
  guests: InvitaraGuest[];
  tables: SeatingTable[];
  tasks: PlanningTask[];
  budget: BudgetItem[];
  vendors: VendorItem[];
  coPlanners: CoPlanner[];
  photos: GuestPhoto[];
  activities: ActivityEntry[];
  organization: {
    name: string;
    brandColor: string;
    planTier: 'FREE' | 'PRO' | 'ENTERPRISE';
  };
}

function randomToken(prefix: string): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 14)}`;
}

function createSeedDatabase(): DemoDatabase {
  const defaultSections = [
    { id: 'story', label: 'Our Story & Message', enabled: true },
    { id: 'events', label: 'Events & Functions', enabled: true },
    { id: 'venue', label: 'Venue & Google Maps', enabled: true },
    { id: 'gallery', label: 'Photo Gallery', enabled: true },
    { id: 'seating', label: 'Find Your Table', enabled: true },
    { id: 'faq', label: 'Guest Details & FAQs', enabled: true },
    { id: 'rsvp', label: 'Live RSVP & Pass', enabled: true },
  ];

  const events: InvitaraEvent[] = [
    {
      id: 'evt-sanduni-ravindu',
      title: 'Sanduni & Ravindu — Wedding & Homecoming',
      slug: 'sanduni-ravindu-wedding',
      subtitle: 'With joyful hearts, we invite you to celebrate our union',
      description:
        'Please join our families for the traditional Poruwa ceremony, cocktails beneath the chandeliers, and a celebratory banquet.',
      storyTitle: 'How Forever Began',
      storyBody:
        'From a rainy coffee shop introduction in Colombo to sunset walks along the southern coast, five unforgettable years have brought us to this moment.',
      hostNames: 'Sanduni Perera & Ravindu Jayasinghe',
      eventType: 'WEDDING',
      status: 'PUBLISHED',
      startsAt: '2027-05-22T17:30:00.000Z',
      endsAt: '2027-05-22T23:30:00.000Z',
      timezone: 'Asia/Colombo',
      venueName: 'Hilton Colombo — Grand Ballroom',
      venueAddress: '2 Sir Chittampalam A Gardiner Mawatha, Colombo',
      venueMapUrl: 'https://maps.google.com/?q=Hilton+Colombo',
      isVirtual: false,
      themeId: 'ariya-pearl',
      openingStyle: 'pearl-seal',
      musicTrackId: 'harp-prelude',
      designConfig: {
        accentColor: '#a6752d',
        envelopeReveal: true,
        fontStyle: 'editorial',
        showCountdown: true,
      },
      sectionsConfig: defaultSections,
      dressCode: 'Traditional Kandyan / Black Tie Optional',
      scheduleItems: [
        {
          time: '5:30 PM',
          title: 'Poruwa Ceremony',
          description: 'Traditional auspicious ceremony & blessings',
          location: 'Main Mandapam',
          icon: 'Poruwa',
          functionTag: 'Wedding',
        },
        {
          time: '7:00 PM',
          title: 'Garden Cocktails & String Quartet',
          location: 'Terrace Lawn',
          icon: 'Champagne',
          functionTag: 'Wedding',
        },
        {
          time: '8:15 PM',
          title: 'Reception & Dinner Banquet',
          location: 'Grand Ballroom',
          icon: 'Rings',
          functionTag: 'Homecoming',
        },
      ],
      faqItems: [
        {
          question: 'Can I search for my table number on arrival?',
          answer:
            'Yes! Once our seating chart is published, simply enter your name in the Find Your Table section below.',
        },
        {
          question: 'Is valet parking complimentary?',
          answer: 'Yes, complimentary valet is available at the main ballroom portico.',
        },
      ],
      registryLinks: [
        { label: 'Honeymoon Registry', url: 'https://invitara.app/registry/sanduni-ravindu' },
      ],
      galleryPhotos: [],
      whatsappTemplate:
        'Ayubowan {salutation}! You are warmly invited to {title} on {date}. Tap to open your personal invitation & RSVP: {link}',
      rsvpDeadline: '2027-05-05T23:59:00.000Z',
      maxCapacity: 160,
      allowPlusOnes: true,
      requireApproval: false,
      collectDietary: true,
      seatingPublished: true,
      isPasswordProtected: false,
      viewCount: 412,
    },
    {
      id: 'evt-amaya-birthday',
      title: 'Amaya’s 5th Birthday Carnival',
      slug: 'amaya-turns-five',
      subtitle: 'Balloons, magic tricks, games & rainbow cake!',
      description:
        'Bring your biggest smiles for an afternoon of backyard carnival booths, bubble art, and birthday treats.',
      storyTitle: 'Five Magical Years',
      storyBody: 'Amaya cannot wait to celebrate her fifth birthday with all her favorite friends!',
      hostNames: 'Mr. & Mrs. Silva',
      eventType: 'BIRTHDAY',
      status: 'PUBLISHED',
      startsAt: '2027-06-14T15:30:00.000Z',
      timezone: 'Asia/Colombo',
      venueName: 'Play Park Pavilion',
      venueAddress: '45 Gregory’s Road, Colombo 07',
      venueMapUrl: 'https://maps.google.com/?q=Colombo+07',
      isVirtual: false,
      themeId: 'confetti-pop',
      openingStyle: 'poster',
      musicTrackId: 'confetti-chimes',
      designConfig: {
        accentColor: '#d92662',
        envelopeReveal: true,
        fontStyle: 'modern',
        showCountdown: true,
      },
      sectionsConfig: defaultSections,
      dressCode: 'Bright Colors & Playful Sneakers',
      scheduleItems: [
        { time: '3:30 PM', title: 'Carnival Games & Magic Show', location: 'Garden', icon: 'Sparkles', functionTag: 'Party' },
        { time: '5:00 PM', title: 'Birthday Cake & Pinata', location: 'Pavilion', icon: 'Cake', functionTag: 'Party' },
      ],
      faqItems: [],
      whatsappTemplate:
        'Hi {salutation}! You are invited to {title} on {date}. RSVP here: {link}',
      maxCapacity: 80,
      allowPlusOnes: true,
      requireApproval: false,
      collectDietary: true,
      seatingPublished: false,
      isPasswordProtected: false,
      viewCount: 194,
    },
    {
      id: 'evt-team-pass',
      title: 'Year-End Team Meetup & Awards',
      slug: 'year-end-team-meetup',
      subtitle: 'One evening, the whole team, zero deadlines',
      description:
        'Flash your personalized lanyard pass at the rooftop entrance for craft cocktails, awards, and a live DJ set.',
      hostNames: 'Invitara Labs',
      eventType: 'PARTIES',
      status: 'PUBLISHED',
      startsAt: '2027-12-18T18:30:00.000Z',
      timezone: 'UTC',
      venueName: 'Skyline Loft & Rooftop',
      venueAddress: '330 Park Ave South, Floor 18',
      isVirtual: false,
      themeId: 'team-pass',
      openingStyle: 'lanyard',
      musicTrackId: 'executive-pulse',
      designConfig: {
        accentColor: '#c81e51',
        envelopeReveal: true,
        fontStyle: 'modern',
        showCountdown: true,
      },
      sectionsConfig: defaultSections,
      dressCode: 'Smart Casual',
      scheduleItems: [
        { time: '6:30 PM', title: 'Lanyard Check-In & Aperitif', location: 'Sky Deck', icon: 'Champagne', functionTag: 'Party' },
        { time: '8:00 PM', title: 'Annual Awards & DJ Set', location: 'Main Loft', icon: 'Music', functionTag: 'Party' },
      ],
      faqItems: [],
      whatsappTemplate:
        'Hey {salutation}, grab your VIP lanyard pass for {title} on {date}: {link}',
      maxCapacity: 200,
      allowPlusOnes: true,
      requireApproval: false,
      collectDietary: true,
      seatingPublished: false,
      isPasswordProtected: false,
      viewCount: 289,
    },
  ];

  const tables: SeatingTable[] = [
    { id: 'tbl-head', eventId: 'evt-sanduni-ravindu', name: 'Head Table', shape: 'HEAD', capacity: 8, posX: 250, posY: 48 },
    { id: 'tbl-1', eventId: 'evt-sanduni-ravindu', name: 'Table 1 · Lotus', shape: 'ROUND', capacity: 8, posX: 60, posY: 160 },
    { id: 'tbl-2', eventId: 'evt-sanduni-ravindu', name: 'Table 2 · Jasmine', shape: 'ROUND', capacity: 8, posX: 470, posY: 160 },
    { id: 'tbl-3', eventId: 'evt-sanduni-ravindu', name: 'Table 3 · Orchid', shape: 'ROUND', capacity: 8, posX: 60, posY: 360 },
    { id: 'tbl-4', eventId: 'evt-sanduni-ravindu', name: 'Table 4 · Sapphire', shape: 'SQUARE', capacity: 8, posX: 265, posY: 350 },
    { id: 'tbl-5', eventId: 'evt-sanduni-ravindu', name: 'Table 5 · Pearl', shape: 'ROUND', capacity: 8, posX: 470, posY: 360 },
  ];

  const guests: InvitaraGuest[] = [
    {
      id: 'gst-1',
      eventId: 'evt-sanduni-ravindu',
      fullName: 'Kasun Perera',
      email: 'kasun.perera@example.com',
      phone: '+94772145531',
      groupName: 'VIP',
      side: "Bride's Side",
      functionTag: 'Wedding',
      salutationType: 'COUPLE',
      rsvpStatus: 'ATTENDING',
      approvalStatus: 'APPROVED',
      plusOnesAllowed: 1,
      plusOnesCount: 1,
      dietaryNotes: 'Vegetarian',
      personalMessage: 'So thrilled for you both!',
      inviteToken: 'tok_kasun_vip',
      qrCodeToken: 'qr_kasun_vip_2027',
      tableId: 'tbl-head',
      seatNumber: 1,
      whatsappSentAt: '2026-12-10T10:00:00.000Z',
      openedAt: '2026-12-10T10:15:00.000Z',
      respondedAt: '2026-12-10T11:00:00.000Z',
    },
    {
      id: 'gst-2',
      eventId: 'evt-sanduni-ravindu',
      fullName: 'Chamari Dissanayake',
      email: 'chamari@example.com',
      phone: '+947779034412',
      groupName: 'Family',
      side: "Groom's Side",
      functionTag: 'Wedding',
      salutationType: 'FAMILY',
      rsvpStatus: 'ATTENDING',
      approvalStatus: 'APPROVED',
      plusOnesAllowed: 2,
      plusOnesCount: 2,
      inviteToken: 'tok_chamari_fam',
      qrCodeToken: 'qr_chamari_fam_2027',
      tableId: 'tbl-1',
      seatNumber: 1,
      whatsappSentAt: '2026-12-10T10:05:00.000Z',
      openedAt: '2026-12-10T12:00:00.000Z',
      respondedAt: '2026-12-11T09:00:00.000Z',
    },
    {
      id: 'gst-3',
      eventId: 'evt-sanduni-ravindu',
      fullName: 'Nadeesha Silva',
      email: 'nadeesha@example.com',
      phone: '+94764482207',
      groupName: 'Friends',
      side: "Bride's Side",
      functionTag: 'Homecoming',
      salutationType: 'SOLO',
      rsvpStatus: 'PENDING',
      approvalStatus: 'APPROVED',
      plusOnesAllowed: 0,
      plusOnesCount: 0,
      inviteToken: 'tok_nadeesha_sol',
      qrCodeToken: 'qr_nadeesha_sol_2027',
      tableId: 'tbl-2',
      seatNumber: 1,
    },
    {
      id: 'gst-4',
      eventId: 'evt-sanduni-ravindu',
      fullName: 'Harshi Gunawardena',
      email: 'harshi@example.com',
      phone: '+94715549012',
      groupName: 'Colleagues',
      side: "Groom's Side",
      functionTag: 'Wedding',
      salutationType: 'COUPLE',
      rsvpStatus: 'ATTENDING',
      approvalStatus: 'APPROVED',
      plusOnesAllowed: 1,
      plusOnesCount: 1,
      inviteToken: 'tok_harshi_col',
      qrCodeToken: 'qr_harshi_col_2027',
      tableId: null,
      seatNumber: null,
    },
    {
      id: 'gst-5',
      eventId: 'evt-sanduni-ravindu',
      fullName: 'Rohan Wijesekera',
      email: 'rohan@example.com',
      phone: '+94773311889',
      groupName: 'Public RSVP',
      side: 'Guests',
      functionTag: 'Wedding',
      salutationType: 'SOLO',
      rsvpStatus: 'ATTENDING',
      approvalStatus: 'PENDING_APPROVAL',
      plusOnesAllowed: 1,
      plusOnesCount: 0,
      personalMessage: 'Hope there is still space for the dinner!',
      inviteToken: 'tok_rohan_pub',
      qrCodeToken: 'qr_rohan_pub_2027',
    },
  ];

  const tasks: PlanningTask[] = [
    { id: 'tsk-1', eventId: 'evt-sanduni-ravindu', title: 'Confirm Poruwa floral stage layout', category: 'Ceremony', dueDate: '2027-04-15', completed: true, assignee: 'Sanduni' },
    { id: 'tsk-2', eventId: 'evt-sanduni-ravindu', title: 'Finalize seating chart & print place cards', category: 'Guests', dueDate: '2027-05-10', completed: false, assignee: 'Ravindu' },
    { id: 'tsk-3', eventId: 'evt-sanduni-ravindu', title: 'Print entrance QR welcome poster', category: 'Signage', dueDate: '2027-05-18', completed: false, assignee: 'Planner' },
  ];

  const budget: BudgetItem[] = [
    { id: 'bdg-1', eventId: 'evt-sanduni-ravindu', title: 'Grand Ballroom & Banquet', category: 'Venue & Catering', estimatedAmount: 18500, actualAmount: 18200, depositPaid: 9000, notes: '160 guests package' },
    { id: 'bdg-2', eventId: 'evt-sanduni-ravindu', title: 'Floral Mandapam & Table Centerpieces', category: 'Decor', estimatedAmount: 4200, actualAmount: 4350, depositPaid: 2000 },
    { id: 'bdg-3', eventId: 'evt-sanduni-ravindu', title: 'Photography & Cinema Film', category: 'Media', estimatedAmount: 3500, actualAmount: 3500, depositPaid: 1750 },
  ];

  const vendors: VendorItem[] = [
    { id: 'vnd-1', eventId: 'evt-sanduni-ravindu', name: 'Atelier Blooms Colombo', category: 'Florals & Decor', phone: '+94 11 234 5678', email: 'hello@atelierblooms.lk', status: 'Confirmed' },
    { id: 'vnd-2', eventId: 'evt-sanduni-ravindu', name: 'Lanka String Quartet', category: 'Live Music', phone: '+94 77 998 1122', email: 'bookings@lankastrings.lk', status: 'Deposit Paid' },
  ];

  const coPlanners: CoPlanner[] = [
    {
      id: 'cpl-1',
      eventId: 'evt-sanduni-ravindu',
      name: 'Nimali Perera',
      email: 'nimali.family@example.com',
      roleLabel: 'Sister · Co-Planner',
      permissions: { invitation: 'view', guests: 'edit', seating: 'edit', planning: 'edit' },
    },
  ];

  const photos: GuestPhoto[] = [
    {
      id: 'pht-1',
      eventId: 'evt-sanduni-ravindu',
      uploaderName: 'Kasun Perera',
      imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      caption: 'Engagement dinner throwback!',
      approved: true,
      createdAt: '2026-12-12T12:00:00.000Z',
    },
  ];

  const activities: ActivityEntry[] = [
    {
      id: 'act-1',
      eventId: 'evt-sanduni-ravindu',
      type: 'RSVP_SUBMITTED',
      summary: 'Kasun Perera & Partner accepted Wedding invitation',
      createdAt: '2026-12-10T11:00:00.000Z',
      event: { id: 'evt-sanduni-ravindu', title: 'Sanduni & Ravindu — Wedding & Homecoming', slug: 'sanduni-ravindu-wedding' },
    },
    {
      id: 'act-2',
      eventId: 'evt-sanduni-ravindu',
      type: 'SEATING_UPDATED',
      summary: 'Published interactive seating plan (6 tables · 48 seats)',
      createdAt: '2026-12-11T15:30:00.000Z',
      event: { id: 'evt-sanduni-ravindu', title: 'Sanduni & Ravindu — Wedding & Homecoming', slug: 'sanduni-ravindu-wedding' },
    },
  ];

  return {
    events,
    guests,
    tables,
    tasks,
    budget,
    vendors,
    coPlanners,
    photos,
    activities,
    organization: {
      name: 'Invitara Studio',
      brandColor: '#c81e51',
      planTier: 'PRO',
    },
  };
}

function loadDb(): DemoDatabase {
  if (typeof window === 'undefined') {
    return createSeedDatabase();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as DemoDatabase;
  } catch {
    return createSeedDatabase();
  }
}

function saveDb(db: DemoDatabase): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota issues
  }
}

export function computeStats(guests: InvitaraGuest[]): EventStats {
  let attending = 0;
  let declined = 0;
  let maybe = 0;
  let waitlisted = 0;
  let pending = 0;
  let confirmedHeadcount = 0;
  let checkedIn = 0;

  for (const g of guests) {
    switch (g.rsvpStatus) {
      case 'ATTENDING':
        attending += 1;
        confirmedHeadcount += 1 + Math.max(0, g.plusOnesCount);
        break;
      case 'DECLINED':
        declined += 1;
        break;
      case 'MAYBE':
        maybe += 1;
        break;
      case 'WAITLISTED':
        waitlisted += 1;
        break;
      default:
        pending += 1;
    }
    if (g.checkedInAt) checkedIn += 1;
  }

  return {
    totalInvited: guests.length,
    responded: attending + declined + maybe + waitlisted,
    attending,
    declined,
    maybe,
    waitlisted,
    pending,
    confirmedHeadcount,
    checkedIn,
  };
}

export async function generatePassQr(token: string) {
  const qrDataUrl = await QRCode.toDataURL(token, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 320,
  });
  return { signedPassToken: token, qrDataUrl };
}

export const demoStore = {
  getOverview(): DashboardOverview {
    const db = loadDb();
    let totalGuests = 0;
    let totalResponded = 0;
    let confirmedHeadcount = 0;
    let checkedInCount = 0;
    let totalViews = 0;

    const upcomingEvents = db.events
      .map((event) => {
        const eventGuests = db.guests.filter((g) => g.eventId === event.id);
        const stats = computeStats(eventGuests);
        totalGuests += stats.totalInvited;
        totalResponded += stats.responded;
        confirmedHeadcount += stats.confirmedHeadcount;
        checkedInCount += stats.checkedIn;
        totalViews += event.viewCount;
        return { ...event, stats };
      })
      .filter((e) => e.status !== 'ARCHIVED' && e.status !== 'CANCELLED')
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

    return {
      summary: {
        totalEvents: db.events.length,
        publishedEvents: db.events.filter((e) => e.status === 'PUBLISHED').length,
        totalGuests,
        totalResponded,
        confirmedHeadcount,
        checkedInCount,
        totalViews,
      },
      upcomingEvents: upcomingEvents.slice(0, 5),
      recentActivity: db.activities.slice(0, 12),
    };
  },

  listEvents(search?: string, status?: string): InvitaraEvent[] {
    const db = loadDb();
    return db.events
      .filter((e) => (!status || status === 'ALL' ? true : e.status === status))
      .filter((e) => {
        if (!search?.trim()) return true;
        const q = search.toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          (e.venueName ?? '').toLowerCase().includes(q) ||
          e.slug.toLowerCase().includes(q)
        );
      })
      .map((event) => ({
        ...event,
        stats: computeStats(db.guests.filter((g) => g.eventId === event.id)),
      }));
  },

  getEvent(id: string): InvitaraEvent | null {
    const db = loadDb();
    const event = db.events.find((e) => e.id === id);
    if (!event) return null;
    return {
      ...event,
      stats: computeStats(db.guests.filter((g) => g.eventId === event.id)),
    };
  },

  createEvent(input: Partial<InvitaraEvent> & { title: string; startsAt: string }): InvitaraEvent {
    const db = loadDb();
    const baseSlug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    const suffix = Math.random().toString(16).slice(2, 6);
    const newEvent: InvitaraEvent = {
      id: randomToken('evt'),
      title: input.title.trim(),
      slug: `${baseSlug || 'event'}-${suffix}`,
      subtitle: input.subtitle ?? null,
      description: input.description ?? null,
      storyTitle: input.storyTitle ?? null,
      storyBody: input.storyBody ?? null,
      hostNames: input.hostNames ?? null,
      eventType: input.eventType ?? 'WEDDING',
      status: input.status ?? 'DRAFT',
      startsAt: input.startsAt,
      endsAt: input.endsAt ?? null,
      timezone: input.timezone ?? 'UTC',
      venueName: input.venueName ?? null,
      venueAddress: input.venueAddress ?? null,
      venueMapUrl: input.venueMapUrl ?? null,
      isVirtual: input.isVirtual ?? false,
      virtualMeetingUrl: input.virtualMeetingUrl ?? null,
      coverImageUrl: input.coverImageUrl ?? null,
      themeId: input.themeId ?? 'ariya-pearl',
      openingStyle: input.openingStyle ?? 'pearl-seal',
      musicTrackId: input.musicTrackId ?? 'harp-prelude',
      designConfig: input.designConfig ?? {
        accentColor: '#c81e51',
        envelopeReveal: true,
        fontStyle: 'editorial',
        showCountdown: true,
      },
      sectionsConfig: input.sectionsConfig ?? [
        { id: 'story', label: 'Our Story & Message', enabled: true },
        { id: 'events', label: 'Events & Functions', enabled: true },
        { id: 'venue', label: 'Venue & Google Maps', enabled: true },
        { id: 'gallery', label: 'Photo Gallery', enabled: true },
        { id: 'seating', label: 'Find Your Table', enabled: true },
        { id: 'faq', label: 'Guest Details & FAQs', enabled: true },
        { id: 'rsvp', label: 'Live RSVP & Pass', enabled: true },
      ],
      scheduleItems: input.scheduleItems ?? [],
      faqItems: input.faqItems ?? [],
      dressCode: input.dressCode ?? null,
      registryLinks: input.registryLinks ?? [],
      galleryPhotos: input.galleryPhotos ?? [],
      whatsappTemplate:
        input.whatsappTemplate ??
        'Dear {salutation}, you are warmly invited to {title} on {date}. Open your card & RSVP: {link}',
      rsvpDeadline: input.rsvpDeadline ?? null,
      maxCapacity: input.maxCapacity ?? null,
      allowPlusOnes: input.allowPlusOnes ?? true,
      requireApproval: input.requireApproval ?? false,
      collectDietary: input.collectDietary ?? true,
      seatingPublished: input.seatingPublished ?? false,
      isPasswordProtected: input.isPasswordProtected ?? false,
      hasAccessPin: input.isPasswordProtected ?? false,
      viewCount: 0,
      createdAt: new Date().toISOString(),
    };
    db.events.unshift(newEvent);
    db.activities.unshift({
      id: randomToken('act'),
      eventId: newEvent.id,
      type: newEvent.status === 'PUBLISHED' ? 'EVENT_PUBLISHED' : 'EVENT_CREATED',
      summary: `Created invitation "${newEvent.title}"`,
      createdAt: new Date().toISOString(),
      event: { id: newEvent.id, title: newEvent.title, slug: newEvent.slug },
    });
    saveDb(db);
    return { ...newEvent, stats: computeStats([]) };
  },

  updateEvent(id: string, patch: Partial<InvitaraEvent>): InvitaraEvent | null {
    const db = loadDb();
    const idx = db.events.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const prev = db.events[idx];
    const updated: InvitaraEvent = {
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    db.events[idx] = updated;
    saveDb(db);
    return {
      ...updated,
      stats: computeStats(db.guests.filter((g) => g.eventId === updated.id)),
    };
  },

  duplicateEvent(id: string): InvitaraEvent | null {
    const existing = this.getEvent(id);
    if (!existing) return null;
    return this.createEvent({
      ...existing,
      title: `${existing.title} (Copy)`,
      status: 'DRAFT',
    });
  },

  deleteEvent(id: string): void {
    const db = loadDb();
    db.events = db.events.filter((e) => e.id !== id);
    db.guests = db.guests.filter((g) => g.eventId !== id);
    db.tables = db.tables.filter((t) => t.eventId !== id);
    db.tasks = db.tasks.filter((t) => t.eventId !== id);
    db.budget = db.budget.filter((b) => b.eventId !== id);
    db.vendors = db.vendors.filter((v) => v.eventId !== id);
    db.coPlanners = db.coPlanners.filter((c) => c.eventId !== id);
    db.photos = db.photos.filter((p) => p.eventId !== id);
    db.activities = db.activities.filter((a) => a.eventId !== id);
    saveDb(db);
  },

  listGuests(eventId?: string): InvitaraGuest[] {
    const db = loadDb();
    const filtered = eventId
      ? db.guests.filter((g) => g.eventId === eventId)
      : db.guests;
    return filtered.map((g) => ({
      ...g,
      table: g.tableId
        ? db.tables.find((t) => t.id === g.tableId)
          ? { id: g.tableId, name: db.tables.find((t) => t.id === g.tableId)!.name }
          : null
        : null,
    }));
  },

  createGuest(
    eventId: string,
    input: Partial<InvitaraGuest> & { fullName: string },
  ): InvitaraGuest {
    const db = loadDb();
    const guest: InvitaraGuest = {
      id: randomToken('gst'),
      eventId,
      fullName: input.fullName.trim(),
      email: input.email?.trim().toLowerCase() || null,
      phone: input.phone?.trim() || null,
      groupName: input.groupName?.trim() || 'General',
      side: input.side?.trim() || null,
      functionTag: input.functionTag?.trim() || 'Main Event',
      salutationType: input.salutationType ?? 'SOLO',
      rsvpStatus: input.rsvpStatus ?? 'PENDING',
      approvalStatus: input.approvalStatus ?? 'APPROVED',
      plusOnesAllowed: input.plusOnesAllowed ?? 1,
      plusOnesCount: input.plusOnesCount ?? 0,
      dietaryNotes: input.dietaryNotes?.trim() || null,
      inviteToken: randomToken('tok'),
      qrCodeToken: randomToken('qr'),
      createdAt: new Date().toISOString(),
    };
    db.guests.unshift(guest);
    saveDb(db);
    return guest;
  },

  updateGuest(
    eventId: string,
    guestId: string,
    patch: Partial<InvitaraGuest>,
  ): InvitaraGuest | null {
    const db = loadDb();
    const idx = db.guests.findIndex(
      (g) => g.id === guestId && g.eventId === eventId,
    );
    if (idx === -1) return null;
    db.guests[idx] = { ...db.guests[idx], ...patch };
    saveDb(db);
    return db.guests[idx];
  },

  importGuests(
    eventId: string,
    guests: Array<{
      fullName: string;
      email?: string;
      phone?: string;
      groupName?: string;
      side?: string;
      salutationType?: 'SOLO' | 'COUPLE' | 'FAMILY';
    }>,
  ) {
    const db = loadDb();
    const existingEmails = new Set(
      db.guests
        .filter((g) => g.eventId === eventId && g.email)
        .map((g) => g.email!.toLowerCase()),
    );
    let importedCount = 0;
    let skippedDuplicates = 0;
    for (const item of guests) {
      const email = item.email?.trim().toLowerCase() || null;
      if (email && existingEmails.has(email)) {
        skippedDuplicates += 1;
        continue;
      }
      if (email) existingEmails.add(email);
      db.guests.unshift({
        id: randomToken('gst'),
        eventId,
        fullName: item.fullName.trim(),
        email,
        phone: item.phone?.trim() || null,
        groupName: item.groupName?.trim() || 'General',
        side: item.side?.trim() || null,
        functionTag: 'Main Event',
        salutationType: item.salutationType ?? 'SOLO',
        rsvpStatus: 'PENDING',
        approvalStatus: 'APPROVED',
        plusOnesAllowed: 1,
        plusOnesCount: 0,
        inviteToken: randomToken('tok'),
        qrCodeToken: randomToken('qr'),
        createdAt: new Date().toISOString(),
      });
      importedCount += 1;
    }
    saveDb(db);
    return { importedCount, skippedDuplicates };
  },

  toggleCheckIn(eventId: string, guestId: string): InvitaraGuest | null {
    const db = loadDb();
    const idx = db.guests.findIndex(
      (g) => g.id === guestId && g.eventId === eventId,
    );
    if (idx === -1) return null;
    const prev = db.guests[idx];
    const nextState = !prev.checkedInAt;
    db.guests[idx] = {
      ...prev,
      checkedInAt: nextState ? new Date().toISOString() : null,
      checkedInBy: nextState ? 'Door Pass Scanner' : null,
    };
    saveDb(db);
    return db.guests[idx];
  },

  verifyQrCheckIn(eventId: string, token: string) {
    const db = loadDb();
    const clean = token.trim().split('.')[0];
    const idx = db.guests.findIndex(
      (g) =>
        g.eventId === eventId &&
        (g.qrCodeToken === token.trim() || g.qrCodeToken === clean),
    );
    if (idx === -1) return null;
    const prev = db.guests[idx];
    const alreadyCheckedIn = Boolean(prev.checkedInAt);
    const updated = alreadyCheckedIn
      ? prev
      : {
          ...prev,
          checkedInAt: new Date().toISOString(),
          checkedInBy: 'QR Scanner',
        };
    db.guests[idx] = updated;
    saveDb(db);
    return { valid: true, alreadyCheckedIn, guest: updated };
  },

  deleteGuest(eventId: string, guestId: string) {
    const db = loadDb();
    db.guests = db.guests.filter(
      (g) => !(g.id === guestId && g.eventId === eventId),
    );
    saveDb(db);
  },

  // Seating Floorplan
  getFloorplan(eventId: string) {
    const db = loadDb();
    const event = db.events.find((e) => e.id === eventId);
    return {
      seatingPublished: Boolean(event?.seatingPublished),
      tables: db.tables.filter((t) => t.eventId === eventId),
      guests: db.guests.filter((g) => g.eventId === eventId),
    };
  },

  createTable(
    eventId: string,
    input: {
      name: string;
      shape?: 'ROUND' | 'SQUARE' | 'LONG' | 'HEAD';
      capacity?: number;
      posX?: number;
      posY?: number;
    },
  ): SeatingTable {
    const db = loadDb();
    const tbl: SeatingTable = {
      id: randomToken('tbl'),
      eventId,
      name: input.name.trim(),
      shape: input.shape ?? 'ROUND',
      capacity: input.capacity ?? 8,
      posX: input.posX ?? 140,
      posY: input.posY ?? 140,
    };
    db.tables.push(tbl);
    saveDb(db);
    return tbl;
  },

  updateTable(eventId: string, tableId: string, patch: Partial<SeatingTable>) {
    const db = loadDb();
    const idx = db.tables.findIndex(
      (t) => t.id === tableId && t.eventId === eventId,
    );
    if (idx === -1) return null;
    db.tables[idx] = { ...db.tables[idx], ...patch };
    saveDb(db);
    return db.tables[idx];
  },

  deleteTable(eventId: string, tableId: string) {
    const db = loadDb();
    db.tables = db.tables.filter(
      (t) => !(t.id === tableId && t.eventId === eventId),
    );
    db.guests = db.guests.map((g) =>
      g.tableId === tableId ? { ...g, tableId: null, seatNumber: null } : g,
    );
    saveDb(db);
  },

  assignSeat(
    eventId: string,
    guestId: string,
    tableId: string | null,
    seatNumber: number | null,
  ) {
    const db = loadDb();
    const idx = db.guests.findIndex(
      (g) => g.id === guestId && g.eventId === eventId,
    );
    if (idx === -1) return null;
    db.guests[idx] = {
      ...db.guests[idx],
      tableId,
      seatNumber: tableId ? seatNumber : null,
    };
    saveDb(db);
    return db.guests[idx];
  },

  autoSeatGuests(eventId: string) {
    const db = loadDb();
    const tables = db.tables.filter((t) => t.eventId === eventId);
    const eventGuests = db.guests.filter(
      (g) =>
        g.eventId === eventId &&
        (g.rsvpStatus === 'ATTENDING' || g.rsvpStatus === 'PENDING'),
    );
    const usedByTable = new Map<string, Set<number>>();
    for (const t of tables) usedByTable.set(t.id, new Set());
    for (const g of eventGuests) {
      if (g.tableId && g.seatNumber) usedByTable.get(g.tableId)?.add(g.seatNumber);
    }

    let seatedCount = 0;
    for (const guest of eventGuests) {
      if (guest.tableId) continue;
      for (const table of tables) {
        const used = usedByTable.get(table.id)!;
        if (used.size < table.capacity) {
          let seat = 1;
          while (used.has(seat) && seat <= table.capacity) seat += 1;
          if (seat <= table.capacity) {
            used.add(seat);
            guest.tableId = table.id;
            guest.seatNumber = seat;
            seatedCount += 1;
            break;
          }
        }
      }
    }
    saveDb(db);
    return { seatedCount };
  },

  // Planning Suite
  getPlanningBundle(eventId: string) {
    const db = loadDb();
    return {
      tasks: db.tasks.filter((t) => t.eventId === eventId),
      budgetItems: db.budget.filter((b) => b.eventId === eventId),
      vendors: db.vendors.filter((v) => v.eventId === eventId),
      coPlanners: db.coPlanners.filter((c) => c.eventId === eventId),
      guestPhotos: db.photos.filter((p) => p.eventId === eventId),
    };
  },

  createTask(eventId: string, input: { title: string; category?: string; dueDate?: string; assignee?: string }) {
    const db = loadDb();
    const task: PlanningTask = {
      id: randomToken('tsk'),
      eventId,
      title: input.title.trim(),
      category: input.category || 'General',
      dueDate: input.dueDate || null,
      completed: false,
      assignee: input.assignee || null,
    };
    db.tasks.push(task);
    saveDb(db);
    return task;
  },

  toggleTask(eventId: string, taskId: string, completed: boolean) {
    const db = loadDb();
    const idx = db.tasks.findIndex((t) => t.id === taskId && t.eventId === eventId);
    if (idx !== -1) {
      db.tasks[idx].completed = completed;
      saveDb(db);
    }
  },

  deleteTask(eventId: string, taskId: string) {
    const db = loadDb();
    db.tasks = db.tasks.filter((t) => !(t.id === taskId && t.eventId === eventId));
    saveDb(db);
  },

  createBudgetItem(
    eventId: string,
    input: { title: string; category?: string; estimatedAmount?: number; actualAmount?: number; depositPaid?: number },
  ) {
    const db = loadDb();
    const item: BudgetItem = {
      id: randomToken('bdg'),
      eventId,
      title: input.title.trim(),
      category: input.category || 'Venue & Catering',
      estimatedAmount: input.estimatedAmount ?? 0,
      actualAmount: input.actualAmount ?? 0,
      depositPaid: input.depositPaid ?? 0,
    };
    db.budget.push(item);
    saveDb(db);
    return item;
  },

  deleteBudgetItem(eventId: string, itemId: string) {
    const db = loadDb();
    db.budget = db.budget.filter((b) => !(b.id === itemId && b.eventId === eventId));
    saveDb(db);
  },

  createVendor(
    eventId: string,
    input: { name: string; category?: string; phone?: string; email?: string; status?: string },
  ) {
    const db = loadDb();
    const vendor: VendorItem = {
      id: randomToken('vnd'),
      eventId,
      name: input.name.trim(),
      category: input.category || 'Photography',
      phone: input.phone || null,
      email: input.email || null,
      status: input.status || 'Booked',
    };
    db.vendors.push(vendor);
    saveDb(db);
    return vendor;
  },

  deleteVendor(eventId: string, vendorId: string) {
    const db = loadDb();
    db.vendors = db.vendors.filter((v) => !(v.id === vendorId && v.eventId === eventId));
    saveDb(db);
  },

  createCoPlanner(
    eventId: string,
    input: { name: string; email: string; roleLabel?: string; permissions: Record<string, 'edit' | 'view' | 'none'> },
  ) {
    const db = loadDb();
    const cp: CoPlanner = {
      id: randomToken('cpl'),
      eventId,
      name: input.name.trim(),
      email: input.email.trim(),
      roleLabel: input.roleLabel || 'Family Co-Planner',
      permissions: input.permissions,
    };
    db.coPlanners.push(cp);
    saveDb(db);
    return cp;
  },

  deleteCoPlanner(eventId: string, coPlannerId: string) {
    const db = loadDb();
    db.coPlanners = db.coPlanners.filter((c) => !(c.id === coPlannerId && c.eventId === eventId));
    saveDb(db);
  },

  togglePhotoApproval(eventId: string, photoId: string, approved: boolean) {
    const db = loadDb();
    const idx = db.photos.findIndex((p) => p.id === photoId && p.eventId === eventId);
    if (idx !== -1) {
      db.photos[idx].approved = approved;
      saveDb(db);
    }
  },

  submitGuestPhoto(slug: string, body: { uploaderName: string; imageUrl: string; caption?: string }) {
    const db = loadDb();
    const event = db.events.find((e) => e.slug === slug);
    if (!event) throw new Error('Event not found');
    const photo: GuestPhoto = {
      id: randomToken('pht'),
      eventId: event.id,
      uploaderName: body.uploaderName.trim() || 'Guest',
      imageUrl: body.imageUrl.trim(),
      caption: body.caption?.trim() || null,
      approved: false,
      createdAt: new Date().toISOString(),
    };
    db.photos.unshift(photo);
    saveDb(db);
    return photo;
  },

  async getPublicInvitation(
    slug: string,
    inviteToken?: string,
  ): Promise<PublicInvitationResponse | null> {
    const db = loadDb();
    const event = db.events.find(
      (e) => e.slug === slug && e.status === 'PUBLISHED',
    );
    if (!event) return null;

    const eventGuests = db.guests.filter((g) => g.eventId === event.id);
    const confirmedHeadcount = eventGuests
      .filter((g) => g.rsvpStatus === 'ATTENDING')
      .reduce((acc, g) => acc + 1 + Math.max(0, g.plusOnesCount), 0);

    const matchedGuest = inviteToken
      ? eventGuests.find((g) => g.inviteToken === inviteToken)
      : undefined;

    if (matchedGuest && !matchedGuest.openedAt) {
      matchedGuest.openedAt = new Date().toISOString();
      saveDb(db);
    }

    const pass =
      matchedGuest && matchedGuest.rsvpStatus === 'ATTENDING'
        ? await generatePassQr(matchedGuest.qrCodeToken)
        : null;

    const matchedTable = matchedGuest?.tableId
      ? db.tables.find((t) => t.id === matchedGuest.tableId)
      : undefined;

    const seatingDirectory = event.seatingPublished
      ? eventGuests
          .filter((g) => g.tableId)
          .map((g) => ({
            fullName: g.fullName,
            tableName: db.tables.find((t) => t.id === g.tableId)?.name ?? 'Table',
            seatNumber: g.seatNumber ?? null,
          }))
      : [];

    return {
      locked: false,
      id: event.id,
      slug: event.slug,
      title: event.title,
      subtitle: event.subtitle,
      description: event.description,
      storyTitle: event.storyTitle,
      storyBody: event.storyBody,
      hostNames: event.hostNames,
      eventType: event.eventType,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      timezone: event.timezone,
      venueName: event.venueName,
      venueAddress: event.venueAddress,
      venueMapUrl: event.venueMapUrl,
      isVirtual: event.isVirtual,
      virtualMeetingUrl: event.virtualMeetingUrl,
      coverImageUrl: event.coverImageUrl,
      themeId: event.themeId,
      openingStyle: event.openingStyle,
      musicTrackId: event.musicTrackId,
      designConfig: event.designConfig,
      sectionsConfig: event.sectionsConfig ?? [],
      scheduleItems: event.scheduleItems ?? [],
      faqItems: event.faqItems ?? [],
      dressCode: event.dressCode,
      registryLinks: event.registryLinks ?? [],
      galleryPhotos: event.galleryPhotos ?? [],
      guestPhotos: db.photos.filter((p) => p.eventId === event.id && p.approved),
      rsvpDeadline: event.rsvpDeadline,
      maxCapacity: event.maxCapacity,
      remainingCapacity:
        event.maxCapacity !== null && event.maxCapacity !== undefined
          ? Math.max(0, event.maxCapacity - confirmedHeadcount)
          : null,
      allowPlusOnes: event.allowPlusOnes,
      requireApproval: event.requireApproval,
      collectDietary: event.collectDietary,
      seatingPublished: event.seatingPublished,
      seatingDirectory,
      organization: {
        name: db.organization.name,
        brandColor: db.organization.brandColor,
      },
      personalizedGuest: matchedGuest
        ? {
            fullName: matchedGuest.fullName,
            email: matchedGuest.email,
            salutationType: matchedGuest.salutationType,
            rsvpStatus: matchedGuest.rsvpStatus,
            approvalStatus: matchedGuest.approvalStatus,
            plusOnesAllowed: matchedGuest.plusOnesAllowed,
            plusOnesCount: matchedGuest.plusOnesCount,
            dietaryNotes: matchedGuest.dietaryNotes,
            songRequest: matchedGuest.songRequest,
            personalMessage: matchedGuest.personalMessage,
            inviteToken: matchedGuest.inviteToken,
            tableName: matchedTable?.name ?? null,
            seatNumber: matchedGuest.seatNumber ?? null,
            pass,
          }
        : null,
    };
  },

  async submitPublicRsvp(
    slug: string,
    payload: {
      fullName: string;
      email?: string;
      phone?: string;
      rsvpStatus: 'ATTENDING' | 'DECLINED' | 'MAYBE';
      plusOnesCount?: number;
      dietaryNotes?: string;
      songRequest?: string;
      personalMessage?: string;
      inviteToken?: string;
    },
  ) {
    const db = loadDb();
    const event = db.events.find(
      (e) => e.slug === slug && e.status === 'PUBLISHED',
    );
    if (!event) throw new Error('Invitation not found');

    const emailNorm = payload.email?.trim().toLowerCase() || null;
    const existingIdx = db.guests.findIndex(
      (g) =>
        g.eventId === event.id &&
        ((payload.inviteToken && g.inviteToken === payload.inviteToken) ||
          (emailNorm && g.email?.toLowerCase() === emailNorm)),
    );

    const existing = existingIdx >= 0 ? db.guests[existingIdx] : null;
    const plusOnes = event.allowPlusOnes ? Math.max(0, payload.plusOnesCount ?? 0) : 0;

    let finalStatus: RsvpStatus = payload.rsvpStatus;
    let waitlisted = false;

    if (payload.rsvpStatus === 'ATTENDING' && event.maxCapacity) {
      const currentHeadcount = db.guests
        .filter(
          (g) =>
            g.eventId === event.id &&
            g.rsvpStatus === 'ATTENDING' &&
            g.id !== existing?.id,
        )
        .reduce((acc, g) => acc + 1 + Math.max(0, g.plusOnesCount), 0);

      if (currentHeadcount + 1 + plusOnes > event.maxCapacity) {
        finalStatus = 'WAITLISTED';
        waitlisted = true;
      }
    }

    const needsApproval =
      !existing && Boolean(event.requireApproval) && finalStatus === 'ATTENDING';

    const updatedGuest: InvitaraGuest = existing
      ? {
          ...existing,
          fullName: payload.fullName.trim(),
          email: emailNorm ?? existing.email,
          phone: payload.phone?.trim() || existing.phone,
          rsvpStatus: finalStatus,
          plusOnesCount: finalStatus === 'ATTENDING' ? plusOnes : 0,
          dietaryNotes: payload.dietaryNotes?.trim() || null,
          songRequest: payload.songRequest?.trim() || null,
          personalMessage: payload.personalMessage?.trim() || null,
          respondedAt: new Date().toISOString(),
        }
      : {
          id: randomToken('gst'),
          eventId: event.id,
          fullName: payload.fullName.trim(),
          email: emailNorm,
          phone: payload.phone?.trim() || null,
          groupName: 'Public RSVP',
          salutationType: 'SOLO',
          rsvpStatus: finalStatus,
          approvalStatus: needsApproval ? 'PENDING_APPROVAL' : 'APPROVED',
          plusOnesAllowed: event.allowPlusOnes ? 5 : 0,
          plusOnesCount: finalStatus === 'ATTENDING' ? plusOnes : 0,
          dietaryNotes: payload.dietaryNotes?.trim() || null,
          songRequest: payload.songRequest?.trim() || null,
          personalMessage: payload.personalMessage?.trim() || null,
          inviteToken: randomToken('tok'),
          qrCodeToken: randomToken('qr'),
          respondedAt: new Date().toISOString(),
        };

    if (existingIdx >= 0) {
      db.guests[existingIdx] = updatedGuest;
    } else {
      db.guests.unshift(updatedGuest);
    }

    db.activities.unshift({
      id: randomToken('act'),
      eventId: event.id,
      type: 'RSVP_SUBMITTED',
      summary: `${updatedGuest.fullName} responded ${finalStatus}`,
      createdAt: new Date().toISOString(),
      event: { id: event.id, title: event.title, slug: event.slug },
    });
    saveDb(db);

    const pass =
      finalStatus === 'ATTENDING' && !needsApproval
        ? await generatePassQr(updatedGuest.qrCodeToken)
        : null;

    return { waitlisted, pendingApproval: needsApproval, guest: updatedGuest, pass };
  },

  getOrganization() {
    return loadDb().organization;
  },

  updateOrganization(patch: Partial<DemoDatabase['organization']>) {
    const db = loadDb();
    db.organization = { ...db.organization, ...patch };
    saveDb(db);
    return db.organization;
  },

  exportCsv(eventId: string): string {
    const guests = this.listGuests(eventId);
    const escape = (v: unknown) => {
      const s = String(v ?? '');
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const header = [
      'Full Name',
      'Email',
      'Phone / WhatsApp',
      'Salutation',
      'Side',
      'Function',
      'Group',
      'RSVP Status',
      'Plus Ones',
      'Table',
      'Seat',
      'Dietary Notes',
      'Checked In',
    ].join(',');
    const rows = guests.map((g) =>
      [
        escape(g.fullName),
        escape(g.email),
        escape(g.phone),
        escape(g.salutationType),
        escape(g.side),
        escape(g.functionTag),
        escape(g.groupName),
        escape(g.rsvpStatus),
        escape(g.plusOnesCount),
        escape(g.table?.name ?? ''),
        escape(g.seatNumber ?? ''),
        escape(g.dietaryNotes),
        escape(g.checkedInAt ? 'Yes' : 'No'),
      ].join(','),
    );
    return [header, ...rows].join('\n');
  },
};
