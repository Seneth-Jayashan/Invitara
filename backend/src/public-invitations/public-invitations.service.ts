import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import QRCode from 'qrcode';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  escapeIcsText,
  generateSecureToken,
  sanitizeExternalUrl,
  signPassPayload,
  verifyAccessPin,
  verifySignedPassPayload,
} from '../common/security.util.js';
import { SubmitPublicRsvpDto } from './dto/public-rsvp.dto.js';

@Injectable()
export class PublicInvitationsService {
  constructor(private readonly prisma: PrismaService) {}

  private getPassSecret(): string {
    return (
      process.env.PASS_SIGNING_SECRET ||
      process.env.SUPABASE_JWT_SECRET ||
      'invitara-dev-pass-secret'
    );
  }

  private async buildGuestPass(qrCodeToken: string) {
    const signedPassToken = signPassPayload(qrCodeToken, this.getPassSecret());
    const qrDataUrl = await QRCode.toDataURL(signedPassToken, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 320,
    });
    return { signedPassToken, qrDataUrl };
  }

  async getPublicInvitation(slug: string, inviteToken?: string, pin?: string) {
    const event = await this.prisma.event.findFirst({
      where: {
        slug,
        status: 'PUBLISHED',
      },
      include: {
        organization: {
          select: { name: true, brandColor: true, logoUrl: true },
        },
        guests: {
          select: {
            id: true,
            fullName: true,
            rsvpStatus: true,
            plusOnesCount: true,
            seatNumber: true,
            table: { select: { name: true } },
          },
        },
        guestPhotos: {
          where: { approved: true },
          orderBy: { createdAt: 'desc' },
          take: 24,
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Invitation not found or not yet published');
    }

    if (event.isPasswordProtected && event.accessPinHash) {
      const unlocked = Boolean(pin && verifyAccessPin(pin, event.accessPinHash));
      if (!unlocked) {
        return {
          locked: true,
          id: event.id,
          slug: event.slug,
          title: event.title,
          subtitle: event.subtitle,
          hostNames: event.hostNames,
          eventType: event.eventType,
          themeId: event.themeId,
          openingStyle: event.openingStyle,
          designConfig: event.designConfig,
          organization: event.organization,
        };
      }
    }

    await this.prisma.event
      .update({
        where: { id: event.id },
        data: { viewCount: { increment: 1 } },
      })
      .catch(() => undefined);

    const confirmedHeadcount = event.guests
      .filter((g) => g.rsvpStatus === 'ATTENDING')
      .reduce((acc, g) => acc + 1 + Math.max(0, g.plusOnesCount), 0);

    let personalizedGuest: Record<string, unknown> | null = null;
    if (inviteToken) {
      const guest = await this.prisma.guest.findFirst({
        where: { eventId: event.id, inviteToken },
        include: { table: { select: { name: true } } },
      });
      if (guest) {
        if (!guest.openedAt) {
          await this.prisma.guest
            .update({
              where: { id: guest.id },
              data: { openedAt: new Date() },
            })
            .catch(() => undefined);
        }

        const pass =
          guest.rsvpStatus === 'ATTENDING'
            ? await this.buildGuestPass(guest.qrCodeToken)
            : null;

        personalizedGuest = {
          fullName: guest.fullName,
          email: guest.email,
          salutationType: guest.salutationType,
          rsvpStatus: guest.rsvpStatus,
          approvalStatus: guest.approvalStatus,
          plusOnesAllowed: guest.plusOnesAllowed,
          plusOnesCount: guest.plusOnesCount,
          dietaryNotes: guest.dietaryNotes,
          songRequest: guest.songRequest,
          personalMessage: guest.personalMessage,
          inviteToken: guest.inviteToken,
          tableName: guest.table?.name ?? null,
          seatNumber: guest.seatNumber,
          ...(pass ? { pass } : {}),
        };
      }
    }

    const seatingDirectory = event.seatingPublished
      ? event.guests
          .filter((g) => g.table?.name)
          .map((g) => ({
            fullName: g.fullName,
            tableName: g.table!.name,
            seatNumber: g.seatNumber,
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
      guestPhotos: event.guestPhotos,
      rsvpDeadline: event.rsvpDeadline,
      maxCapacity: event.maxCapacity,
      remainingCapacity:
        event.maxCapacity !== null
          ? Math.max(0, event.maxCapacity - confirmedHeadcount)
          : null,
      allowPlusOnes: event.allowPlusOnes,
      requireApproval: event.requireApproval,
      collectDietary: event.collectDietary,
      seatingPublished: event.seatingPublished,
      seatingDirectory,
      organization: event.organization,
      personalizedGuest,
    };
  }

  async submitRsvp(slug: string, dto: SubmitPublicRsvpDto) {
    if (dto.website && dto.website.trim().length > 0) {
      throw new BadRequestException('Invalid submission');
    }

    const event = await this.prisma.event.findFirst({
      where: { slug, status: 'PUBLISHED' },
      include: {
        guests: {
          select: {
            id: true,
            email: true,
            inviteToken: true,
            rsvpStatus: true,
            plusOnesCount: true,
          },
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Invitation not found or not published');
    }

    if (event.isPasswordProtected && event.accessPinHash) {
      if (!dto.pin || !verifyAccessPin(dto.pin, event.accessPinHash)) {
        throw new ForbiddenException('Valid event access PIN is required');
      }
    }

    if (event.rsvpDeadline && new Date() > event.rsvpDeadline) {
      throw new BadRequestException('The RSVP deadline for this event has passed');
    }

    const emailNormalized = dto.email?.trim().toLowerCase() || null;

    const existingGuest = await this.prisma.guest.findFirst({
      where: {
        eventId: event.id,
        OR: [
          ...(dto.inviteToken ? [{ inviteToken: dto.inviteToken }] : []),
          ...(emailNormalized ? [{ email: emailNormalized }] : []),
        ],
      },
    });

    const requestedPlusOnes = event.allowPlusOnes
      ? Math.min(
          dto.plusOnesCount ?? 0,
          existingGuest ? existingGuest.plusOnesAllowed : 5,
        )
      : 0;

    let finalStatus: 'ATTENDING' | 'DECLINED' | 'MAYBE' | 'WAITLISTED' =
      dto.rsvpStatus;
    let waitlisted = false;

    if (dto.rsvpStatus === 'ATTENDING' && event.maxCapacity !== null) {
      const currentHeadcount = event.guests
        .filter(
          (g) => g.rsvpStatus === 'ATTENDING' && g.id !== existingGuest?.id,
        )
        .reduce((acc, g) => acc + 1 + Math.max(0, g.plusOnesCount), 0);

      if (currentHeadcount + 1 + requestedPlusOnes > event.maxCapacity) {
        finalStatus = 'WAITLISTED';
        waitlisted = true;
      }
    }

    const needsHostApproval =
      !existingGuest && Boolean(event.requireApproval) && finalStatus === 'ATTENDING';

    const savedGuest = existingGuest
      ? await this.prisma.guest.update({
          where: { id: existingGuest.id },
          data: {
            fullName: dto.fullName.trim(),
            ...(emailNormalized ? { email: emailNormalized } : {}),
            ...(dto.phone !== undefined ? { phone: dto.phone?.trim() || null } : {}),
            rsvpStatus: finalStatus,
            plusOnesCount: finalStatus === 'ATTENDING' ? requestedPlusOnes : 0,
            dietaryNotes: event.collectDietary
              ? dto.dietaryNotes?.trim() || null
              : null,
            songRequest: dto.songRequest?.trim() || null,
            personalMessage: dto.personalMessage?.trim() || null,
            respondedAt: new Date(),
          },
        })
      : await this.prisma.guest.create({
          data: {
            eventId: event.id,
            fullName: dto.fullName.trim(),
            email: emailNormalized,
            phone: dto.phone?.trim() || null,
            groupName: 'Public RSVP',
            rsvpStatus: finalStatus,
            approvalStatus: needsHostApproval ? 'PENDING_APPROVAL' : 'APPROVED',
            plusOnesAllowed: event.allowPlusOnes ? 5 : 0,
            plusOnesCount: finalStatus === 'ATTENDING' ? requestedPlusOnes : 0,
            dietaryNotes: event.collectDietary
              ? dto.dietaryNotes?.trim() || null
              : null,
            songRequest: dto.songRequest?.trim() || null,
            personalMessage: dto.personalMessage?.trim() || null,
            inviteToken: generateSecureToken(18),
            qrCodeToken: generateSecureToken(18),
            respondedAt: new Date(),
          },
        });

    await this.prisma.eventActivity.create({
      data: {
        eventId: event.id,
        type: 'RSVP_SUBMITTED',
        summary: `${savedGuest.fullName} responded ${finalStatus}`,
      },
    });

    const pass =
      finalStatus === 'ATTENDING' && !needsHostApproval
        ? await this.buildGuestPass(savedGuest.qrCodeToken)
        : null;

    return {
      waitlisted,
      pendingApproval: needsHostApproval,
      guest: {
        id: savedGuest.id,
        fullName: savedGuest.fullName,
        email: savedGuest.email,
        rsvpStatus: savedGuest.rsvpStatus,
        approvalStatus: savedGuest.approvalStatus,
        plusOnesCount: savedGuest.plusOnesCount,
        dietaryNotes: savedGuest.dietaryNotes,
        songRequest: savedGuest.songRequest,
        personalMessage: savedGuest.personalMessage,
        respondedAt: savedGuest.respondedAt,
      },
      pass,
    };
  }

  async submitGuestPhoto(
    slug: string,
    body: { uploaderName: string; imageUrl: string; caption?: string },
  ) {
    const safeUrl = sanitizeExternalUrl(body.imageUrl);
    if (!safeUrl) {
      throw new BadRequestException('Only valid http/https image URLs are allowed');
    }
    const event = await this.prisma.event.findFirst({
      where: { slug, status: 'PUBLISHED' },
    });
    if (!event) throw new NotFoundException('Invitation not found');

    return this.prisma.guestPhoto.create({
      data: {
        eventId: event.id,
        uploaderName: body.uploaderName.trim().slice(0, 80) || 'Guest',
        imageUrl: safeUrl,
        caption: body.caption?.trim().slice(0, 200) || null,
        approved: false,
      },
    });
  }

  async getPassDetails(signedOrRawToken: string) {
    const rawToken =
      verifySignedPassPayload(signedOrRawToken, this.getPassSecret()) ??
      signedOrRawToken;

    const guest = await this.prisma.guest.findUnique({
      where: { qrCodeToken: rawToken },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            slug: true,
            startsAt: true,
            endsAt: true,
            timezone: true,
            venueName: true,
            venueAddress: true,
            themeId: true,
          },
        },
      },
    });

    if (!guest) {
      throw new NotFoundException('Pass not found');
    }

    const pass = await this.buildGuestPass(guest.qrCodeToken);

    return {
      guestName: guest.fullName,
      rsvpStatus: guest.rsvpStatus,
      plusOnesCount: guest.plusOnesCount,
      checkedInAt: guest.checkedInAt,
      event: guest.event,
      pass,
    };
  }

  async generateCalendarIcs(slug: string): Promise<string> {
    const event = await this.prisma.event.findFirst({
      where: { slug, status: 'PUBLISHED' },
    });

    if (!event) {
      throw new NotFoundException('Invitation not found');
    }

    const formatIcsDate = (date: Date) =>
      date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

    const start = formatIcsDate(event.startsAt);
    const end = formatIcsDate(
      event.endsAt ?? new Date(event.startsAt.getTime() + 3 * 60 * 60 * 1000),
    );
    const stamp = formatIcsDate(new Date());
    const location = [event.venueName, event.venueAddress]
      .filter(Boolean)
      .join(', ');

    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Invitara//Digital Invitation Platform//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${event.id}@invitara.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escapeIcsText(event.title)}`,
      ...(event.description
        ? [`DESCRIPTION:${escapeIcsText(event.description)}`]
        : []),
      ...(location ? [`LOCATION:${escapeIcsText(location)}`] : []),
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
  }
}
