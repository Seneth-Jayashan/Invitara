import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { RedisService } from '../redis/redis.service.js';
import {
  createEventSlug,
  hashAccessPin,
  sanitizeExternalUrl,
} from '../common/security.util.js';
import type { AuthenticatedUser } from '../auth/current-user.decorator.js';
import {
  CreateEventDto,
  EventQueryDto,
  UpdateEventDto,
} from './dto/event.dto.js';

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  private sanitizeEventResponse<T extends { accessPinHash?: string | null }>(
    event: T,
  ) {
    const { accessPinHash, ...safeEvent } = event;
    return {
      ...safeEvent,
      hasAccessPin: Boolean(accessPinHash),
    };
  }

  private sanitizeRegistryLinks(
    links?: Array<{ label: string; url: string }>,
  ): Array<{ label: string; url: string }> | undefined {
    if (!links) return undefined;
    const sanitized: Array<{ label: string; url: string }> = [];
    for (const item of links) {
      const safeUrl = sanitizeExternalUrl(item.url);
      if (!safeUrl) {
        throw new BadRequestException(
          `Invalid URL in registry link "${item.label}". Only http/https URLs are permitted.`,
        );
      }
      sanitized.push({ label: item.label.trim(), url: safeUrl });
    }
    return sanitized;
  }

  private sanitizePhotoUrls(urls?: string[]): string[] | undefined {
    if (!urls) return undefined;
    const result: string[] = [];
    for (const u of urls) {
      const safe = sanitizeExternalUrl(u);
      if (safe) result.push(safe);
    }
    return result;
  }

  async assertEventAccess(eventId: string, userId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        organization: {
          include: {
            members: {
              where: { userId },
              select: { role: true },
            },
          },
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const isOwnerOrMember =
      event.creatorId === userId ||
      event.organization.ownerId === userId ||
      event.organization.members.length > 0;

    if (!isOwnerOrMember) {
      throw new ForbiddenException('You do not have permission to access this event');
    }

    return event;
  }

  async listEvents(user: AuthenticatedUser, query: EventQueryDto) {
    const where: Prisma.EventWhereInput = {
      OR: [
        { creatorId: user.id },
        { organization: { ownerId: user.id } },
        { organization: { members: { some: { userId: user.id } } } },
      ],
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? {
            AND: [
              {
                OR: [
                  { title: { contains: query.search, mode: 'insensitive' } },
                  { venueName: { contains: query.search, mode: 'insensitive' } },
                  { slug: { contains: query.search, mode: 'insensitive' } },
                ],
              },
            ],
          }
        : {}),
    };

    const events = await this.prisma.event.findMany({
      where,
      orderBy: [{ startsAt: 'asc' }, { createdAt: 'desc' }],
      include: {
        guests: {
          select: {
            rsvpStatus: true,
            plusOnesCount: true,
            checkedInAt: true,
          },
        },
      },
    });

    return events.map((event) => {
      const stats = this.computeGuestStats(event.guests);
      const { guests: _guests, ...rest } = event;
      return {
        ...this.sanitizeEventResponse(rest),
        stats,
      };
    });
  }

  async createEvent(user: AuthenticatedUser, dto: CreateEventDto) {
    let orgId = user.defaultOrganizationId;
    if (!orgId) {
      const org = await this.prisma.organization.create({
        data: {
          name: user.name ? `${user.name}'s Studio` : 'Personal Studio',
          slug: createEventSlug('studio'),
          ownerId: user.id,
          members: { create: { userId: user.id, role: 'OWNER' } },
        },
      });
      orgId = org.id;
    }

    const venueMapUrl = dto.venueMapUrl
      ? sanitizeExternalUrl(dto.venueMapUrl)
      : null;
    if (dto.venueMapUrl && !venueMapUrl) {
      throw new BadRequestException('Invalid venueMapUrl');
    }

    const virtualMeetingUrl = dto.virtualMeetingUrl
      ? sanitizeExternalUrl(dto.virtualMeetingUrl)
      : null;
    if (dto.virtualMeetingUrl && !virtualMeetingUrl) {
      throw new BadRequestException('Invalid virtualMeetingUrl');
    }

    const coverImageUrl = dto.coverImageUrl
      ? sanitizeExternalUrl(dto.coverImageUrl)
      : null;
    if (dto.coverImageUrl && !coverImageUrl) {
      throw new BadRequestException('Invalid coverImageUrl');
    }

    const registryLinks = this.sanitizeRegistryLinks(dto.registryLinks);
    const galleryPhotos = this.sanitizePhotoUrls(dto.galleryPhotos);

    const isPasswordProtected = Boolean(dto.isPasswordProtected);
    let accessPinHash: string | null = null;
    if (isPasswordProtected) {
      if (!dto.accessPin) {
        throw new BadRequestException(
          'An access PIN is required when PIN protection is enabled',
        );
      }
      accessPinHash = hashAccessPin(dto.accessPin);
    }

    const slug = createEventSlug(dto.title);

    const created = await this.prisma.event.create({
      data: {
        organizationId: orgId,
        creatorId: user.id,
        title: dto.title.trim(),
        slug,
        subtitle: dto.subtitle?.trim() || null,
        description: dto.description?.trim() || null,
        storyTitle: dto.storyTitle?.trim() || null,
        storyBody: dto.storyBody?.trim() || null,
        hostNames: dto.hostNames?.trim() || null,
        eventType: dto.eventType ?? 'WEDDING',
        status: dto.status ?? 'DRAFT',
        startsAt: new Date(dto.startsAt),
        endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
        timezone: dto.timezone || 'UTC',
        venueName: dto.venueName?.trim() || null,
        venueAddress: dto.venueAddress?.trim() || null,
        venueMapUrl,
        isVirtual: Boolean(dto.isVirtual),
        virtualMeetingUrl,
        coverImageUrl,
        themeId: dto.themeId || 'ariya-pearl',
        openingStyle: dto.openingStyle || 'pearl-seal',
        musicTrackId: dto.musicTrackId || null,
        designConfig: (dto.designConfig ?? {
          accentColor: '#c81e51',
          envelopeReveal: true,
          fontStyle: 'editorial',
          showCountdown: true,
        }) as Prisma.InputJsonValue,
        sectionsConfig: (dto.sectionsConfig ?? [
          { id: 'story', label: 'Our Story', enabled: true },
          { id: 'events', label: 'Function Schedule', enabled: true },
          { id: 'venue', label: 'Venue & Map', enabled: true },
          { id: 'gallery', label: 'Photo Gallery', enabled: true },
          { id: 'seating', label: 'Find Your Table', enabled: true },
          { id: 'faq', label: 'Guest FAQs', enabled: true },
          { id: 'rsvp', label: 'Live RSVP', enabled: true },
        ]) as unknown as Prisma.InputJsonValue,
        scheduleItems: (dto.scheduleItems ?? []) as unknown as Prisma.InputJsonValue,
        faqItems: (dto.faqItems ?? []) as unknown as Prisma.InputJsonValue,
        dressCode: dto.dressCode?.trim() || null,
        registryLinks: (registryLinks ?? []) as unknown as Prisma.InputJsonValue,
        galleryPhotos: (galleryPhotos ?? []) as unknown as Prisma.InputJsonValue,
        whatsappTemplate:
          dto.whatsappTemplate?.trim() ||
          'Dear {salutation}, you are warmly invited to {title} on {date}! Open your personal card & RSVP here: {link}',
        rsvpDeadline: dto.rsvpDeadline ? new Date(dto.rsvpDeadline) : null,
        maxCapacity: dto.maxCapacity ?? null,
        allowPlusOnes: dto.allowPlusOnes ?? true,
        requireApproval: dto.requireApproval ?? false,
        collectDietary: dto.collectDietary ?? true,
        seatingPublished: dto.seatingPublished ?? false,
        isPasswordProtected,
        accessPinHash,
        activities: {
          create: {
            actorId: user.id,
            type: dto.status === 'PUBLISHED' ? 'EVENT_PUBLISHED' : 'EVENT_CREATED',
            summary: `Created invitation "${dto.title.trim()}"`,
          },
        },
      },
    });

    return this.sanitizeEventResponse(created);
  }

  async getEvent(eventId: string, user: AuthenticatedUser) {
    await this.assertEventAccess(eventId, user.id);

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        guests: {
          orderBy: { createdAt: 'desc' },
        },
        activities: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const stats = this.computeGuestStats(event.guests);
    return {
      ...this.sanitizeEventResponse(event),
      stats,
    };
  }

  async updateEvent(
    eventId: string,
    user: AuthenticatedUser,
    dto: UpdateEventDto,
  ) {
    const existing = await this.assertEventAccess(eventId, user.id);

    const data: Prisma.EventUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.subtitle !== undefined) data.subtitle = dto.subtitle?.trim() || null;
    if (dto.description !== undefined)
      data.description = dto.description?.trim() || null;
    if (dto.storyTitle !== undefined)
      data.storyTitle = dto.storyTitle?.trim() || null;
    if (dto.storyBody !== undefined)
      data.storyBody = dto.storyBody?.trim() || null;
    if (dto.hostNames !== undefined) data.hostNames = dto.hostNames?.trim() || null;
    if (dto.eventType !== undefined) data.eventType = dto.eventType;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.startsAt !== undefined) data.startsAt = new Date(dto.startsAt);
    if (dto.endsAt !== undefined)
      data.endsAt = dto.endsAt ? new Date(dto.endsAt) : null;
    if (dto.timezone !== undefined) data.timezone = dto.timezone;
    if (dto.venueName !== undefined) data.venueName = dto.venueName?.trim() || null;
    if (dto.venueAddress !== undefined)
      data.venueAddress = dto.venueAddress?.trim() || null;

    if (dto.venueMapUrl !== undefined) {
      const sanitized = dto.venueMapUrl ? sanitizeExternalUrl(dto.venueMapUrl) : null;
      if (dto.venueMapUrl && !sanitized) {
        throw new BadRequestException('Invalid venueMapUrl');
      }
      data.venueMapUrl = sanitized;
    }
    if (dto.isVirtual !== undefined) data.isVirtual = dto.isVirtual;
    if (dto.virtualMeetingUrl !== undefined) {
      const sanitized = dto.virtualMeetingUrl
        ? sanitizeExternalUrl(dto.virtualMeetingUrl)
        : null;
      if (dto.virtualMeetingUrl && !sanitized) {
        throw new BadRequestException('Invalid virtualMeetingUrl');
      }
      data.virtualMeetingUrl = sanitized;
    }
    if (dto.coverImageUrl !== undefined) {
      const sanitized = dto.coverImageUrl
        ? sanitizeExternalUrl(dto.coverImageUrl)
        : null;
      if (dto.coverImageUrl && !sanitized) {
        throw new BadRequestException('Invalid coverImageUrl');
      }
      data.coverImageUrl = sanitized;
    }
    if (dto.themeId !== undefined) data.themeId = dto.themeId;
    if (dto.openingStyle !== undefined) data.openingStyle = dto.openingStyle;
    if (dto.musicTrackId !== undefined) data.musicTrackId = dto.musicTrackId;
    if (dto.designConfig !== undefined)
      data.designConfig = dto.designConfig as Prisma.InputJsonValue;
    if (dto.sectionsConfig !== undefined)
      data.sectionsConfig = dto.sectionsConfig as unknown as Prisma.InputJsonValue;
    if (dto.scheduleItems !== undefined)
      data.scheduleItems = dto.scheduleItems as unknown as Prisma.InputJsonValue;
    if (dto.faqItems !== undefined)
      data.faqItems = dto.faqItems as unknown as Prisma.InputJsonValue;
    if (dto.dressCode !== undefined) data.dressCode = dto.dressCode?.trim() || null;
    if (dto.registryLinks !== undefined) {
      data.registryLinks = (this.sanitizeRegistryLinks(dto.registryLinks) ??
        []) as unknown as Prisma.InputJsonValue;
    }
    if (dto.galleryPhotos !== undefined) {
      data.galleryPhotos = (this.sanitizePhotoUrls(dto.galleryPhotos) ??
        []) as unknown as Prisma.InputJsonValue;
    }
    if (dto.whatsappTemplate !== undefined) {
      data.whatsappTemplate = dto.whatsappTemplate?.trim() || null;
    }
    if (dto.rsvpDeadline !== undefined) {
      data.rsvpDeadline = dto.rsvpDeadline ? new Date(dto.rsvpDeadline) : null;
    }
    if (dto.maxCapacity !== undefined) data.maxCapacity = dto.maxCapacity;
    if (dto.allowPlusOnes !== undefined) data.allowPlusOnes = dto.allowPlusOnes;
    if (dto.requireApproval !== undefined)
      data.requireApproval = dto.requireApproval;
    if (dto.collectDietary !== undefined)
      data.collectDietary = dto.collectDietary;
    if (dto.seatingPublished !== undefined)
      data.seatingPublished = dto.seatingPublished;

    if (dto.isPasswordProtected !== undefined) {
      data.isPasswordProtected = dto.isPasswordProtected;
      if (!dto.isPasswordProtected) {
        data.accessPinHash = null;
      } else if (dto.accessPin) {
        data.accessPinHash = hashAccessPin(dto.accessPin);
      } else if (!existing.accessPinHash) {
        throw new BadRequestException(
          'An access PIN is required when enabling PIN protection',
        );
      }
    } else if (dto.accessPin) {
      data.accessPinHash = hashAccessPin(dto.accessPin);
      data.isPasswordProtected = true;
    }

    const activityType =
      dto.status === 'PUBLISHED' && existing.status !== 'PUBLISHED'
        ? 'EVENT_PUBLISHED'
        : dto.status === 'ARCHIVED' && existing.status !== 'ARCHIVED'
          ? 'EVENT_ARCHIVED'
          : 'EVENT_UPDATED';

    const updated = await this.prisma.event.update({
      where: { id: eventId },
      data: {
        ...data,
        activities: {
          create: {
            actorId: user.id,
            type: activityType,
            summary:
              activityType === 'EVENT_PUBLISHED'
                ? `Published invitation "${dto.title ?? existing.title}"`
                : `Updated invitation "${dto.title ?? existing.title}"`,
          },
        },
      },
    });

    await this.redis.del(`public:invite:${existing.slug}`);
    return this.sanitizeEventResponse(updated);
  }

  async duplicateEvent(eventId: string, user: AuthenticatedUser) {
    const existing = await this.assertEventAccess(eventId, user.id);
    const copyTitle = `${existing.title} (Copy)`;
    const created = await this.prisma.event.create({
      data: {
        organizationId: existing.organizationId,
        creatorId: user.id,
        title: copyTitle,
        slug: createEventSlug(copyTitle),
        subtitle: existing.subtitle,
        description: existing.description,
        storyTitle: existing.storyTitle,
        storyBody: existing.storyBody,
        hostNames: existing.hostNames,
        eventType: existing.eventType,
        status: 'DRAFT',
        startsAt: existing.startsAt,
        endsAt: existing.endsAt,
        timezone: existing.timezone,
        venueName: existing.venueName,
        venueAddress: existing.venueAddress,
        venueMapUrl: existing.venueMapUrl,
        isVirtual: existing.isVirtual,
        virtualMeetingUrl: existing.virtualMeetingUrl,
        coverImageUrl: existing.coverImageUrl,
        themeId: existing.themeId,
        openingStyle: existing.openingStyle,
        musicTrackId: existing.musicTrackId,
        designConfig: (existing.designConfig ?? {}) as Prisma.InputJsonValue,
        sectionsConfig: (existing.sectionsConfig ?? []) as Prisma.InputJsonValue,
        scheduleItems: (existing.scheduleItems ?? []) as Prisma.InputJsonValue,
        faqItems: (existing.faqItems ?? []) as Prisma.InputJsonValue,
        dressCode: existing.dressCode,
        registryLinks: (existing.registryLinks ?? []) as Prisma.InputJsonValue,
        galleryPhotos: (existing.galleryPhotos ?? []) as Prisma.InputJsonValue,
        whatsappTemplate: existing.whatsappTemplate,
        rsvpDeadline: existing.rsvpDeadline,
        maxCapacity: existing.maxCapacity,
        allowPlusOnes: existing.allowPlusOnes,
        requireApproval: existing.requireApproval,
        collectDietary: existing.collectDietary,
        seatingPublished: false,
        isPasswordProtected: false,
        accessPinHash: null,
        activities: {
          create: {
            actorId: user.id,
            type: 'EVENT_CREATED',
            summary: `Duplicated from "${existing.title}"`,
          },
        },
      },
    });

    return this.sanitizeEventResponse(created);
  }

  async deleteEvent(eventId: string, user: AuthenticatedUser) {
    const existing = await this.assertEventAccess(eventId, user.id);
    await this.prisma.event.delete({ where: { id: eventId } });
    await this.redis.del(`public:invite:${existing.slug}`);
    return { deleted: true, id: eventId };
  }

  async getEventAnalytics(eventId: string, user: AuthenticatedUser) {
    await this.assertEventAccess(eventId, user.id);

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        guests: {
          select: {
            rsvpStatus: true,
            plusOnesCount: true,
            groupName: true,
            dietaryNotes: true,
            checkedInAt: true,
            respondedAt: true,
          },
        },
      },
    });

    if (!event) throw new NotFoundException('Event not found');

    const stats = this.computeGuestStats(event.guests);

    const groupMap = new Map<string, { total: number; attending: number }>();
    const dietaryList: Array<{ note: string }> = [];

    for (const guest of event.guests) {
      const group = guest.groupName?.trim() || 'General';
      const entry = groupMap.get(group) ?? { total: 0, attending: 0 };
      entry.total += 1;
      if (guest.rsvpStatus === 'ATTENDING') entry.attending += 1;
      groupMap.set(group, entry);

      if (guest.dietaryNotes?.trim()) {
        dietaryList.push({ note: guest.dietaryNotes.trim() });
      }
    }

    return {
      eventId: event.id,
      title: event.title,
      viewCount: event.viewCount,
      stats,
      groups: Array.from(groupMap.entries()).map(([name, counts]) => ({
        name,
        ...counts,
      })),
      dietaryCount: dietaryList.length,
      dietaryNotes: dietaryList.slice(0, 50),
    };
  }

  async getDashboardOverview(user: AuthenticatedUser) {
    const events = await this.prisma.event.findMany({
      where: {
        OR: [
          { creatorId: user.id },
          { organization: { ownerId: user.id } },
          { organization: { members: { some: { userId: user.id } } } },
        ],
      },
      orderBy: { startsAt: 'asc' },
      include: {
        guests: {
          select: {
            rsvpStatus: true,
            plusOnesCount: true,
            checkedInAt: true,
          },
        },
      },
    });

    const eventIds = events.map((e) => e.id);
    const recentActivity = eventIds.length
      ? await this.prisma.eventActivity.findMany({
          where: { eventId: { in: eventIds } },
          orderBy: { createdAt: 'desc' },
          take: 12,
          include: {
            event: { select: { id: true, title: true, slug: true } },
          },
        })
      : [];

    let totalGuests = 0;
    let totalResponded = 0;
    let confirmedHeadcount = 0;
    let checkedInCount = 0;
    let totalViews = 0;

    const now = new Date();
    const upcomingEvents = [];

    for (const event of events) {
      totalViews += event.viewCount;
      const stats = this.computeGuestStats(event.guests);
      totalGuests += stats.totalInvited;
      totalResponded += stats.responded;
      confirmedHeadcount += stats.confirmedHeadcount;
      checkedInCount += stats.checkedIn;

      if (event.startsAt >= now && event.status !== 'ARCHIVED' && event.status !== 'CANCELLED') {
        const { guests: _guests, ...rest } = event;
        upcomingEvents.push({
          ...this.sanitizeEventResponse(rest),
          stats,
        });
      }
    }

    return {
      summary: {
        totalEvents: events.length,
        publishedEvents: events.filter((e) => e.status === 'PUBLISHED').length,
        totalGuests,
        totalResponded,
        confirmedHeadcount,
        checkedInCount,
        totalViews,
      },
      upcomingEvents: upcomingEvents.slice(0, 5),
      recentActivity,
    };
  }

  computeGuestStats(
    guests: Array<{
      rsvpStatus: string;
      plusOnesCount: number;
      checkedInAt: Date | null;
    }>,
  ) {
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

    const totalInvited = guests.length;
    const responded = attending + declined + maybe + waitlisted;

    return {
      totalInvited,
      responded,
      attending,
      declined,
      maybe,
      waitlisted,
      pending,
      confirmedHeadcount,
      checkedIn,
    };
  }
}
