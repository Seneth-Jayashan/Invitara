import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { EventsService } from '../events/events.service.js';
import type { AuthenticatedUser } from '../auth/current-user.decorator.js';
import {
  AssignSeatDto,
  CreateTableDto,
  UpdateTableDto,
} from './dto/seating.dto.js';

@Injectable()
export class SeatingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) { }

  async getFloorplan(eventId: string, user: AuthenticatedUser) {
    const event = await this.eventsService.assertEventAccess(eventId, user.id);

    const [tables, guests] = await Promise.all([
      this.prisma.seatingTable.findMany({
        where: { eventId },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.guest.findMany({
        where: { eventId },
        orderBy: { fullName: 'asc' },
      }),
    ]);

    return {
      seatingPublished: event.seatingPublished,
      tables,
      guests,
    };
  }

  async createTable(
    eventId: string,
    user: AuthenticatedUser,
    dto: CreateTableDto,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    return this.prisma.seatingTable.create({
      data: {
        eventId,
        name: dto.name.trim(),
        shape: dto.shape ?? 'ROUND',
        capacity: dto.capacity ?? 8,
        posX: dto.posX ?? 120,
        posY: dto.posY ?? 120,
      },
    });
  }

  async updateTable(
    eventId: string,
    tableId: string,
    user: AuthenticatedUser,
    dto: UpdateTableDto,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const existing = await this.prisma.seatingTable.findFirst({
      where: { id: tableId, eventId },
    });
    if (!existing) throw new NotFoundException('Table not found');

    return this.prisma.seatingTable.update({
      where: { id: tableId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.shape !== undefined ? { shape: dto.shape } : {}),
        ...(dto.capacity !== undefined ? { capacity: dto.capacity } : {}),
        ...(dto.posX !== undefined ? { posX: dto.posX } : {}),
        ...(dto.posY !== undefined ? { posY: dto.posY } : {}),
        ...(dto.rotation !== undefined ? { rotation: dto.rotation } : {}),
      },
    });
  }

  async deleteTable(eventId: string, tableId: string, user: AuthenticatedUser) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const existing = await this.prisma.seatingTable.findFirst({
      where: { id: tableId, eventId },
    });
    if (!existing) throw new NotFoundException('Table not found');

    await this.prisma.seatingTable.delete({ where: { id: tableId } });
    return { deleted: true, id: tableId };
  }

  async assignSeat(
    eventId: string,
    user: AuthenticatedUser,
    dto: AssignSeatDto,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const guest = await this.prisma.guest.findFirst({
      where: { id: dto.guestId, eventId },
    });
    if (!guest) throw new NotFoundException('Guest not found');

    return this.prisma.guest.update({
      where: { id: guest.id },
      data: {
        tableId: dto.tableId ?? null,
        seatNumber: dto.tableId ? (dto.seatNumber ?? null) : null,
      },
    });
  }

  async autoSeatGuests(eventId: string, user: AuthenticatedUser) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const [tables, guests] = await Promise.all([
      this.prisma.seatingTable.findMany({
        where: { eventId },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.guest.findMany({
        where: { eventId, rsvpStatus: { in: ['ATTENDING', 'PENDING'] } },
        orderBy: [{ side: 'asc' }, { groupName: 'asc' }, { fullName: 'asc' }],
      }),
    ]);

    const occupiedByTable = new Map<string, Set<number>>();
    for (const t of tables) occupiedByTable.set(t.id, new Set());
    for (const g of guests) {
      if (g.tableId && g.seatNumber) {
        occupiedByTable.get(g.tableId)?.add(g.seatNumber);
      }
    }

    let seatedCount = 0;
    for (const guest of guests) {
      if (guest.tableId) continue;
      for (const table of tables) {
        const used = occupiedByTable.get(table.id)!;
        if (used.size < table.capacity) {
          let seat = 1;
          while (used.has(seat) && seat <= table.capacity) seat += 1;
          if (seat <= table.capacity) {
            used.add(seat);
            await this.prisma.guest.update({
              where: { id: guest.id },
              data: { tableId: table.id, seatNumber: seat },
            });
            seatedCount += 1;
            break;
          }
        }
      }
    }

    return { seatedCount };
  }
}

