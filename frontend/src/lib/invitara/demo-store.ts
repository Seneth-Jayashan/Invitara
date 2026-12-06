import QRCode from 'qrcode';
import type {
  ActivityEntry,
  DashboardOverview,
  EventStats,
  InvitaraEvent,
  InvitaraGuest,
  PublicInvitationResponse,
  RsvpStatus,
} from './types';

const STORAGE_KEY = 'invitara_workspace_v1';

interface DemoDatabase {
  events: InvitaraEvent[];
  guests: InvitaraGuest[];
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
  const events: InvitaraEvent[] = [
    {
      id: 'evt-aria-liam',
      title: 'Aria & Liam — Autumn Conservatory Wedding',
      slug: 'aria-liam-wedding',
      subtitle: 'An evening of candlelight, botanicals & strings',
      description:
        'Join us beneath the glass dome of the Conservatory Gardens as we exchange vows and celebrate with dinner, live quartet music, and dancing under the stars.',
      hostNames: 'Aria Montgomery & Liam Vance',
      eventType: 'WEDDING',
      status: 'PUBLISHED',
      startsAt: '2027-05-22T16:30:00.000Z',
      endsAt: '2027-05-22T23:30:00.000Z',
      timezone: 'America/New_York',
      venueName: 'The Conservatory Glasshouse',
      venueAddress: '480 Botanical Parkway, Brooklyn, NY',
      venueMapUrl: 'https://maps.google.com/?q=Brooklyn+Botanic+Garden',
      isVirtual: false,
      themeId: 'champagne-editorial',
      designConfig: {
        accentColor: '#9a6b2f',
        envelopeReveal: true,
        fontStyle: 'editorial',
        showCountdown: true,
      },
      dressCode: 'Black Tie Optional — Earth & Champagne Tones',
      scheduleItems: [
        {
          time: '4:30 PM',
          title: 'Garden Arrival & Champagne Welcome',
          location: 'West Terrace',
        },
        {
          time: '5:15 PM',
          title: 'Ceremony Beneath the Glass Dome',
          location: 'Main Conservatory',
        },
        {
          time: '6:30 PM',
          title: 'Candlelit Tasting Dinner & Toasts',
          location: 'Atrium Hall',
        },
        {
          time: '8:30 PM',
          title: 'First Dance & Late Night Vinyl Lounge',
          location: 'Pavilion',
        },
      ],
      faqItems: [
        {
          question: 'Is valet parking available at the Conservatory?',
          answer:
            'Complimentary valet parking is provided at the West Gate entrance from 4:00 PM until midnight.',
        },
        {
          question: 'Can I bring a guest or update dietary preferences later?',
          answer:
            'Yes — use your personal RSVP link anytime before May 1st to adjust your party size or dietary notes.',
        },
      ],
      registryLinks: [
        { label: 'Honeymoon Fund', url: 'https://invitara.app/registry/aria-liam' },
      ],
      rsvpDeadline: '2027-05-01T23:59:00.000Z',
      maxCapacity: 140,
      allowPlusOnes: true,
      requireApproval: false,
      collectDietary: true,
      isPasswordProtected: false,
      viewCount: 342,
    },
    {
      id: 'evt-lumiere-gala',
      title: 'Lumiere Patron Gala 2027',
      slug: 'lumiere-gala-2026',
      subtitle: 'Annual Contemporary Art & Design Benefit',
      description:
        'An intimate black-tie philanthropic evening honoring emerging visual artists, featuring a private gallery preview, chef-curated tasting menu, and live auction.',
      hostNames: 'Lumiere Foundation',
      eventType: 'GALA',
      status: 'PUBLISHED',
      startsAt: '2027-06-18T19:00:00.000Z',
      endsAt: '2027-06-18T23:45:00.000Z',
      timezone: 'America/Los_Angeles',
      venueName: 'Obsidian Pavilion & Sculpture Court',
      venueAddress: '920 Museum Row, Los Angeles, CA',
      venueMapUrl: 'https://maps.google.com/?q=Los+Angeles+County+Museum+of+Art',
      isVirtual: false,
      themeId: 'midnight-noir',
      designConfig: {
        accentColor: '#d4af37',
        envelopeReveal: true,
        fontStyle: 'editorial',
        showCountdown: true,
      },
      dressCode: 'Black Tie — Monochrome & Gold Accents',
      scheduleItems: [
        {
          time: '7:00 PM',
          title: 'Private Gallery Viewing & Aperitif',
          location: 'North Wing',
        },
        {
          time: '8:00 PM',
          title: 'Keynote & Patron Dinner',
          location: 'Obsidian Hall',
        },
        {
          time: '9:30 PM',
          title: 'Live Benefit Auction & Jazz Quartet',
          location: 'Sculpture Court',
        },
      ],
      faqItems: [
        {
          question: 'How do I present my entry pass at the door?',
          answer:
            'Your confirmed RSVP immediately unlocks a cryptographically signed QR pass on your screen for 1-second express check-in.',
        },
      ],
      rsvpDeadline: '2027-06-10T23:59:00.000Z',
      maxCapacity: 200,
      allowPlusOnes: true,
      requireApproval: false,
      collectDietary: true,
      isPasswordProtected: false,
      viewCount: 518,
    },
    {
      id: 'evt-nexus-summit',
      title: 'Nexus Product & AI Summit',
      slug: 'nexus-summit-2026',
      subtitle: 'Builders, Design Leaders & Systems Architects',
      description:
        'A single-track executive summit exploring craft, resilient systems, and next-generation digital experiences. Hybrid livestream link unlocked upon RSVP.',
      hostNames: 'Nexus Labs',
      eventType: 'CONFERENCE',
      status: 'PUBLISHED',
      startsAt: '2027-07-09T09:00:00.000Z',
      endsAt: '2027-07-09T17:30:00.000Z',
      timezone: 'Europe/London',
      venueName: 'The Barbican Conservatory Hall',
      venueAddress: 'Silk Street, London EC2Y 8DS',
      venueMapUrl: 'https://maps.google.com/?q=Barbican+Centre+London',
      isVirtual: true,
      virtualMeetingUrl: 'https://stream.invitara.app/nexus-summit',
      themeId: 'cobalt-executive',
      designConfig: {
        accentColor: '#3b82f6',
        envelopeReveal: false,
        fontStyle: 'modern',
        showCountdown: true,
      },
      dressCode: 'Smart Casual / Studio Attire',
      scheduleItems: [
        { time: '9:00 AM', title: 'Espresso & Badge Pickup', location: 'Foyer' },
        { time: '10:00 AM', title: 'Opening Keynote: Craft at Scale', location: 'Main Stage' },
        { time: '1:00 PM', title: 'Chef Table Networking Lunch', location: 'Terrace' },
        { time: '4:30 PM', title: 'Fireside & Rooftop Reception', location: 'Sky Deck' },
      ],
      faqItems: [
        {
          question: 'Is a virtual pass included?',
          answer:
            'Yes, both in-person and remote guests receive livestream access and session recordings.',
        },
      ],
      rsvpDeadline: '2027-07-05T23:59:00.000Z',
      maxCapacity: 350,
      allowPlusOnes: false,
      requireApproval: false,
      collectDietary: true,
      isPasswordProtected: false,
      viewCount: 814,
    },
  ];

  const guests: InvitaraGuest[] = [
    {
      id: 'gst-1',
      eventId: 'evt-aria-liam',
      fullName: 'Elena Rostova',
      email: 'elena.rostova@example.com',
      groupName: 'VIP',
      rsvpStatus: 'ATTENDING',
      plusOnesAllowed: 1,
      plusOnesCount: 1,
      dietaryNotes: 'Vegetarian',
      songRequest: 'La Vie En Rose',
      personalMessage: 'Cannot wait to celebrate you both!',
      inviteToken: 'tok_elena_vip',
      qrCodeToken: 'qr_elena_vip_2027',
      respondedAt: '2026-12-01T14:20:00.000Z',
      checkedInAt: null,
    },
    {
      id: 'gst-2',
      eventId: 'evt-aria-liam',
      fullName: 'Marcus Sterling',
      email: 'marcus.sterling@example.com',
      groupName: 'Family',
      rsvpStatus: 'ATTENDING',
      plusOnesAllowed: 2,
      plusOnesCount: 1,
      dietaryNotes: 'Gluten-free',
      inviteToken: 'tok_marcus_fam',
      qrCodeToken: 'qr_marcus_fam_2027',
      respondedAt: '2026-12-02T09:15:00.000Z',
      checkedInAt: null,
    },
    {
      id: 'gst-3',
      eventId: 'evt-aria-liam',
      fullName: 'Priya Nair',
      email: 'priya.nair@example.com',
      groupName: 'Friends',
      rsvpStatus: 'PENDING',
      plusOnesAllowed: 1,
      plusOnesCount: 0,
      inviteToken: 'tok_priya_frd',
      qrCodeToken: 'qr_priya_frd_2027',
    },
    {
      id: 'gst-4',
      eventId: 'evt-lumiere-gala',
      fullName: 'Julian Mercer',
      email: 'julian@mercerfund.org',
      groupName: 'Patron Circle',
      rsvpStatus: 'ATTENDING',
      plusOnesAllowed: 1,
      plusOnesCount: 1,
      dietaryNotes: 'Pescatarian',
      inviteToken: 'tok_julian_pat',
      qrCodeToken: 'qr_julian_pat_2027',
      respondedAt: '2026-12-03T18:10:00.000Z',
      checkedInAt: '2026-12-05T19:02:00.000Z',
    },
    {
      id: 'gst-5',
      eventId: 'evt-lumiere-gala',
      fullName: 'Sora Takahashi',
      email: 'sora@atelier-t.jp',
      groupName: 'Artists',
      rsvpStatus: 'MAYBE',
      plusOnesAllowed: 1,
      plusOnesCount: 0,
      inviteToken: 'tok_sora_art',
      qrCodeToken: 'qr_sora_art_2027',
      respondedAt: '2026-12-04T11:30:00.000Z',
    },
    {
      id: 'gst-6',
      eventId: 'evt-nexus-summit',
      fullName: 'Devon Brooks',
      email: 'devon@scalecloud.io',
      groupName: 'Speakers',
      rsvpStatus: 'ATTENDING',
      plusOnesAllowed: 0,
      plusOnesCount: 0,
      dietaryNotes: 'Nut allergy',
      inviteToken: 'tok_devon_spk',
      qrCodeToken: 'qr_devon_spk_2027',
      respondedAt: '2026-12-05T10:05:00.000Z',
    },
  ];

  const activities: ActivityEntry[] = [
    {
      id: 'act-1',
      eventId: 'evt-lumiere-gala',
      type: 'RSVP_SUBMITTED',
      summary: 'Julian Mercer confirmed attendance (+1 guest)',
      createdAt: '2026-12-05T19:02:00.000Z',
      event: { id: 'evt-lumiere-gala', title: 'Lumiere Patron Gala 2027', slug: 'lumiere-gala-2026' },
    },
    {
      id: 'act-2',
      eventId: 'evt-nexus-summit',
      type: 'RSVP_SUBMITTED',
      summary: 'Devon Brooks confirmed attendance for Nexus Product & AI Summit',
      createdAt: '2026-12-05T10:05:00.000Z',
      event: { id: 'evt-nexus-summit', title: 'Nexus Product & AI Summit', slug: 'nexus-summit-2026' },
    },
    {
      id: 'act-3',
      eventId: 'evt-aria-liam',
      type: 'EVENT_PUBLISHED',
      summary: 'Published Aria & Liam — Autumn Conservatory Wedding',
      createdAt: '2026-12-02T08:00:00.000Z',
      event: { id: 'evt-aria-liam', title: 'Aria & Liam — Autumn Conservatory Wedding', slug: 'aria-liam-wedding' },
    },
  ];

  return {
    events,
    guests,
    activities,
    organization: {
      name: 'Invitara Atelier',
      brandColor: '#3b82f6',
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
    // Ignore storage quota errors gracefully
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
      themeId: input.themeId ?? 'champagne-editorial',
      designConfig: input.designConfig ?? {
        accentColor: '#9a6b2f',
        envelopeReveal: true,
        fontStyle: 'editorial',
        showCountdown: true,
      },
      scheduleItems: input.scheduleItems ?? [],
      faqItems: input.faqItems ?? [],
      dressCode: input.dressCode ?? null,
      registryLinks: input.registryLinks ?? [],
      rsvpDeadline: input.rsvpDeadline ?? null,
      maxCapacity: input.maxCapacity ?? null,
      allowPlusOnes: input.allowPlusOnes ?? true,
      requireApproval: input.requireApproval ?? false,
      collectDietary: input.collectDietary ?? true,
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
    db.activities.unshift({
      id: randomToken('act'),
      eventId: updated.id,
      type:
        updated.status === 'PUBLISHED' && prev.status !== 'PUBLISHED'
          ? 'EVENT_PUBLISHED'
          : 'EVENT_UPDATED',
      summary: `Updated "${updated.title}"`,
      createdAt: new Date().toISOString(),
      event: { id: updated.id, title: updated.title, slug: updated.slug },
    });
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
    db.activities = db.activities.filter((a) => a.eventId !== id);
    saveDb(db);
  },

  listGuests(eventId?: string): InvitaraGuest[] {
    const db = loadDb();
    return eventId ? db.guests.filter((g) => g.eventId === eventId) : db.guests;
  },

  createGuest(
    eventId: string,
    input: {
      fullName: string;
      email?: string;
      phone?: string;
      groupName?: string;
      rsvpStatus?: RsvpStatus;
      plusOnesAllowed?: number;
      plusOnesCount?: number;
      dietaryNotes?: string;
    },
  ): InvitaraGuest {
    const db = loadDb();
    const guest: InvitaraGuest = {
      id: randomToken('gst'),
      eventId,
      fullName: input.fullName.trim(),
      email: input.email?.trim().toLowerCase() || null,
      phone: input.phone?.trim() || null,
      groupName: input.groupName?.trim() || 'General',
      rsvpStatus: input.rsvpStatus ?? 'PENDING',
      plusOnesAllowed: input.plusOnesAllowed ?? 1,
      plusOnesCount: input.plusOnesCount ?? 0,
      dietaryNotes: input.dietaryNotes?.trim() || null,
      inviteToken: randomToken('tok'),
      qrCodeToken: randomToken('qr'),
      createdAt: new Date().toISOString(),
    };
    db.guests.unshift(guest);
    db.activities.unshift({
      id: randomToken('act'),
      eventId,
      type: 'GUEST_ADDED',
      summary: `Added guest ${guest.fullName}`,
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    return guest;
  },

  importGuests(
    eventId: string,
    guests: Array<{ fullName: string; email?: string; groupName?: string }>,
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
        groupName: item.groupName?.trim() || 'General',
        rsvpStatus: 'PENDING',
        plusOnesAllowed: 1,
        plusOnesCount: 0,
        inviteToken: randomToken('tok'),
        qrCodeToken: randomToken('qr'),
        createdAt: new Date().toISOString(),
      });
      importedCount += 1;
    }
    if (importedCount > 0) {
      db.activities.unshift({
        id: randomToken('act'),
        eventId,
        type: 'GUEST_IMPORTED',
        summary: `Imported ${importedCount} guests`,
        createdAt: new Date().toISOString(),
      });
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
    const updated: InvitaraGuest = {
      ...prev,
      checkedInAt: nextState ? new Date().toISOString() : null,
      checkedInBy: nextState ? 'Organizer Door Pass' : null,
    };
    db.guests[idx] = updated;
    if (nextState) {
      db.activities.unshift({
        id: randomToken('act'),
        eventId,
        type: 'GUEST_CHECKED_IN',
        summary: `Checked in ${updated.fullName}`,
        createdAt: new Date().toISOString(),
      });
    }
    saveDb(db);
    return updated;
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
    const updated: InvitaraGuest = alreadyCheckedIn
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

    const pass =
      matchedGuest && matchedGuest.rsvpStatus === 'ATTENDING'
        ? await generatePassQr(matchedGuest.qrCodeToken)
        : null;

    return {
      locked: false,
      id: event.id,
      slug: event.slug,
      title: event.title,
      subtitle: event.subtitle,
      description: event.description,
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
      designConfig: event.designConfig,
      scheduleItems: event.scheduleItems ?? [],
      faqItems: event.faqItems ?? [],
      dressCode: event.dressCode,
      registryLinks: event.registryLinks ?? [],
      rsvpDeadline: event.rsvpDeadline,
      maxCapacity: event.maxCapacity,
      remainingCapacity:
        event.maxCapacity !== null && event.maxCapacity !== undefined
          ? Math.max(0, event.maxCapacity - confirmedHeadcount)
          : null,
      allowPlusOnes: event.allowPlusOnes,
      collectDietary: event.collectDietary,
      organization: {
        name: db.organization.name,
        brandColor: db.organization.brandColor,
      },
      personalizedGuest: matchedGuest
        ? {
            fullName: matchedGuest.fullName,
            email: matchedGuest.email,
            rsvpStatus: matchedGuest.rsvpStatus,
            plusOnesAllowed: matchedGuest.plusOnesAllowed,
            plusOnesCount: matchedGuest.plusOnesCount,
            dietaryNotes: matchedGuest.dietaryNotes,
            songRequest: matchedGuest.songRequest,
            personalMessage: matchedGuest.personalMessage,
            inviteToken: matchedGuest.inviteToken,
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
          rsvpStatus: finalStatus,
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
      finalStatus === 'ATTENDING'
        ? await generatePassQr(updatedGuest.qrCodeToken)
        : null;

    return { waitlisted, guest: updatedGuest, pass };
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
      'Phone',
      'Group',
      'RSVP Status',
      'Plus Ones',
      'Dietary Notes',
      'Checked In',
    ].join(',');
    const rows = guests.map((g) =>
      [
        escape(g.fullName),
        escape(g.email),
        escape(g.phone),
        escape(g.groupName),
        escape(g.rsvpStatus),
        escape(g.plusOnesCount),
        escape(g.dietaryNotes),
        escape(g.checkedInAt ? 'Yes' : 'No'),
      ].join(','),
    );
    return [header, ...rows].join('\n');
  },
};

