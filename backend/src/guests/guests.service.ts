import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { EventsService } from '../events/events.service.js';
import {
  generateSecureToken,
  verifySignedPassPayload,
} from '../common/security.util.js';
import type { AuthenticatedUser } from '../auth/current-user.decorator.js';
import {
  CreateGuestDto,
  ImportGuestsDto,
  UpdateGuestDto,
} from './dto/guest.dto.js';

@Injectable()
export class GuestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) { }

  private escapeCsvCell(raw: string | number | null | undefined): string {
    const str = String(raw ?? '');
    // Defend against spreadsheet formula injection (=, +, -, @, tab, CR)
    const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${neutralized.replace(/"/g, '""')}"`;
  }

  async listGuests(
    eventId: string,
    user: AuthenticatedUser,
    filters: { search?: string; status?: string; group?: string },
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const guests = await this.prisma.guest.findMany({
      where: {
        eventId,
        ...(filters.status ? { rsvpStatus: filters.status as any } : {}),
        ...(filters.group
          ? { groupName: { equals: filters.group, mode: 'insensitive' } }
          : {}),
        ...(filters.search
          ? {
            OR: [
              { fullName: { contains: filters.search, mode: 'insensitive' } },
              { email: { contains: filters.search, mode: 'insensitive' } },
              { groupName: { contains: filters.search, mode: 'insensitive' } },
            ],
          }
          : {}),
      },
      orderBy: [{ createdAt: 'desc' }],
    });

    return guests;
  }

  async createGuest(
    eventId: string,
    user: AuthenticatedUser,
    dto: CreateGuestDto,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const emailNormalized = dto.email?.trim().toLowerCase() || null;

    if (emailNormalized) {
      const duplicate = await this.prisma.guest.findFirst({
        where: { eventId, email: emailNormalized },
      });
      if (duplicate) {
        throw new BadRequestException(
          `A guest with email "${emailNormalized}" is already on this event list.`,
        );
      }
    }

    const guest = await this.prisma.guest.create({
      data: {
        eventId,
        fullName: dto.fullName.trim(),
        email: emailNormalized,
        phone: dto.phone?.trim() || null,
        groupName: dto.groupName?.trim() || 'General',
        rsvpStatus: dto.rsvpStatus ?? 'PENDING',
        plusOnesAllowed: dto.plusOnesAllowed ?? 1,
        plusOnesCount: dto.plusOnesCount ?? 0,
        dietaryNotes: dto.dietaryNotes?.trim() || null,
        inviteToken: generateSecureToken(18),
        qrCodeToken: generateSecureToken(18),
      },
    });

    await this.prisma.eventActivity.create({
      data: {
        eventId,
        actorId: user.id,
        type: 'GUEST_ADDED',
        summary: `Added guest ${guest.fullName}`,
      },
    });

    return guest;
  }

  async importGuests(
    eventId: string,
    user: AuthenticatedUser,
    dto: ImportGuestsDto,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const existingEmails = new Set(
      (
        await this.prisma.guest.findMany({
          where: { eventId, email: { not: null } },
          select: { email: true },
        })
      )
        .map((g) => g.email?.toLowerCase())
        .filter((e): e is string => Boolean(e)),
    );

    const toCreate: Array<{
      eventId: string;
      fullName: string;
      email: string | null;
      phone: string | null;
      groupName: string;
      rsvpStatus: 'PENDING';
      plusOnesAllowed: number;
      inviteToken: string;
      qrCodeToken: string;
    }> = [];

    let skippedDuplicates = 0;

    for (const item of dto.guests) {
      const emailNormalized = item.email?.trim().toLowerCase() || null;
      if (emailNormalized && existingEmails.has(emailNormalized)) {
        skippedDuplicates += 1;
        continue;
      }
      if (emailNormalized) existingEmails.add(emailNormalized);

      toCreate.push({
        eventId,
        fullName: item.fullName.trim(),
        email: emailNormalized,
        phone: item.phone?.trim() || null,
        groupName: item.groupName?.trim() || 'General',
        rsvpStatus: 'PENDING',
        plusOnesAllowed: item.plusOnesAllowed ?? 1,
        inviteToken: generateSecureToken(18),
        qrCodeToken: generateSecureToken(18),
      });
    }

    if (toCreate.length > 0) {
      await this.prisma.guest.createMany({ data: toCreate });
      await this.prisma.eventActivity.create({
        data: {
          eventId,
          actorId: user.id,
          type: 'GUEST_IMPORTED',
          summary: `Imported ${toCreate.length} guest${toCreate.length === 1 ? '' : 's'}`,
        },
      });
    }

    return {
      importedCount: toCreate.length,
      skippedDuplicates,
    };
  }

  async updateGuest(
    eventId: string,
    guestId: string,
    user: AuthenticatedUser,
    dto: UpdateGuestDto,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const existing = await this.prisma.guest.findFirst({
      where: { id: guestId, eventId },
    });
    if (!existing) {
      throw new NotFoundException('Guest not found for this event');
    }

    return this.prisma.guest.update({
      where: { id: guestId },
      data: {
        ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}),
        ...(dto.email !== undefined
          ? { email: dto.email ? dto.email.trim().toLowerCase() : null }
          : {}),
        ...(dto.phone !== undefined
          ? { phone: dto.phone ? dto.phone.trim() : null }
          : {}),
        ...(dto.groupName !== undefined
          ? { groupName: dto.groupName ? dto.groupName.trim() : null }
          : {}),
        ...(dto.rsvpStatus !== undefined
          ? { rsvpStatus: dto.rsvpStatus, respondedAt: new Date() }
          : {}),
        ...(dto.plusOnesAllowed !== undefined
          ? { plusOnesAllowed: dto.plusOnesAllowed }
          : {}),
        ...(dto.plusOnesCount !== undefined
          ? { plusOnesCount: dto.plusOnesCount }
          : {}),
        ...(dto.dietaryNotes !== undefined
          ? { dietaryNotes: dto.dietaryNotes ? dto.dietaryNotes.trim() : null }
          : {}),
      },
    });
  }

  async deleteGuest(eventId: string, guestId: string, user: AuthenticatedUser) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const existing = await this.prisma.guest.findFirst({
      where: { id: guestId, eventId },
    });
    if (!existing) {
      throw new NotFoundException('Guest not found for this event');
    }

    await this.prisma.guest.delete({ where: { id: guestId } });
    return { deleted: true, id: guestId };
  }

  async toggleCheckIn(
    eventId: string,
    guestId: string,
    user: AuthenticatedUser,
    checkedIn?: boolean,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const guest = await this.prisma.guest.findFirst({
      where: { id: guestId, eventId },
    });
    if (!guest) {
      throw new NotFoundException('Guest not found for this event');
    }

    const nextState = checkedIn ?? !guest.checkedInAt;
    const updated = await this.prisma.guest.update({
      where: { id: guestId },
      data: {
        checkedInAt: nextState ? new Date() : null,
        checkedInBy: nextState ? user.email : null,
      },
    });

    if (nextState) {
      await this.prisma.eventActivity.create({
        data: {
          eventId,
          actorId: user.id,
          type: 'GUEST_CHECKED_IN',
          summary: `Checked in ${guest.fullName}`,
        },
      });
    }

    return updated;
  }

  async verifyQrCheckIn(
    eventId: string,
    user: AuthenticatedUser,
    rawToken: string,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const passSecret =
      process.env.PASS_SIGNING_SECRET ||
      process.env.SUPABASE_JWT_SECRET ||
      'invitara-dev-pass-secret';

    const verifiedToken =
      verifySignedPassPayload(rawToken.trim(), passSecret) ?? rawToken.trim();

    const guest = await this.prisma.guest.findFirst({
      where: {
        eventId,
        qrCodeToken: verifiedToken,
      },
    });

    if (!guest) {
      throw new NotFoundException(
        'Invalid or unrecognized QR pass for this event',
      );
    }

    const alreadyCheckedIn = Boolean(guest.checkedInAt);
    const updated = alreadyCheckedIn
      ? guest
      : await this.prisma.guest.update({
        where: { id: guest.id },
        data: {
          checkedInAt: new Date(),
          checkedInBy: user.email,
        },
      });

    if (!alreadyCheckedIn) {
      await this.prisma.eventActivity.create({
        data: {
          eventId,
          actorId: user.id,
          type: 'GUEST_CHECKED_IN',
          summary: `QR pass verified for ${guest.fullName}`,
        },
      });
    }

    return {
      valid: true,
      alreadyCheckedIn,
      guest: updated,
    };
  }

  async exportGuestsCsv(eventId: string, user: AuthenticatedUser): Promise<string> {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const guests = await this.prisma.guest.findMany({
      where: { eventId },
      orderBy: [{ fullName: 'asc' }],
    });

    const header = [
      'Full Name',
      'Email',
      'Phone',
      'Group',
      'RSVP Status',
      'Plus Ones',
      'Dietary Notes',
      'Checked In',
      'Checked In At',
    ].join(',');

    const rows = guests.map((g) =>
      [
        this.escapeCsvCell(g.fullName),
        this.escapeCsvCell(g.email),
        this.escapeCsvCell(g.phone),
        this.escapeCsvCell(g.groupName),
        this.escapeCsvCell(g.rsvpStatus),
        this.escapeCsvCell(g.plusOnesCount),
        this.escapeCsvCell(g.dietaryNotes),
        this.escapeCsvCell(g.checkedInAt ? 'Yes' : 'No'),
        this.escapeCsvCell(g.checkedInAt?.toISOString() ?? ''),
      ].join(','),
    );

    return [header, ...rows].join('\n');
  }
}

