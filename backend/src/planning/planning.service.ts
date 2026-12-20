import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { EventsService } from '../events/events.service.js';
import type { AuthenticatedUser } from '../auth/current-user.decorator.js';
import {
  CreateBudgetDto,
  CreateCoPlannerDto,
  CreateTaskDto,
  CreateVendorDto,
  UpdateTaskDto,
} from './dto/planning.dto.js';

@Injectable()
export class PlanningService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) { }

  async getPlanningBundle(eventId: string, user: AuthenticatedUser) {
    await this.eventsService.assertEventAccess(eventId, user.id);

    const [tasks, budgetItems, vendors, coPlanners, guestPhotos] =
      await Promise.all([
        this.prisma.planningTask.findMany({
          where: { eventId },
          orderBy: { createdAt: 'asc' },
        }),
        this.prisma.budgetItem.findMany({
          where: { eventId },
          orderBy: { createdAt: 'asc' },
        }),
        this.prisma.vendorItem.findMany({
          where: { eventId },
          orderBy: { createdAt: 'asc' },
        }),
        this.prisma.coPlanner.findMany({
          where: { eventId },
          orderBy: { createdAt: 'asc' },
        }),
        this.prisma.guestPhoto.findMany({
          where: { eventId },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

    return { tasks, budgetItems, vendors, coPlanners, guestPhotos };
  }

  async createTask(eventId: string, user: AuthenticatedUser, dto: CreateTaskDto) {
    await this.eventsService.assertEventAccess(eventId, user.id);
    return this.prisma.planningTask.create({
      data: {
        eventId,
        title: dto.title.trim(),
        category: dto.category?.trim() || 'General',
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        assignee: dto.assignee?.trim() || null,
      },
    });
  }

  async updateTask(
    eventId: string,
    taskId: string,
    user: AuthenticatedUser,
    dto: UpdateTaskDto,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);
    const existing = await this.prisma.planningTask.findFirst({
      where: { id: taskId, eventId },
    });
    if (!existing) throw new NotFoundException('Task not found');
    return this.prisma.planningTask.update({
      where: { id: taskId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.completed !== undefined ? { completed: dto.completed } : {}),
        ...(dto.category !== undefined ? { category: dto.category } : {}),
        ...(dto.dueDate !== undefined
          ? { dueDate: dto.dueDate ? new Date(dto.dueDate) : null }
          : {}),
      },
    });
  }

  async deleteTask(eventId: string, taskId: string, user: AuthenticatedUser) {
    await this.eventsService.assertEventAccess(eventId, user.id);
    await this.prisma.planningTask.deleteMany({ where: { id: taskId, eventId } });
    return { deleted: true };
  }

  async createBudgetItem(
    eventId: string,
    user: AuthenticatedUser,
    dto: CreateBudgetDto,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);
    return this.prisma.budgetItem.create({
      data: {
        eventId,
        title: dto.title.trim(),
        category: dto.category?.trim() || 'Venue & Catering',
        estimatedAmount: dto.estimatedAmount ?? 0,
        actualAmount: dto.actualAmount ?? 0,
        depositPaid: dto.depositPaid ?? 0,
        notes: dto.notes?.trim() || null,
      },
    });
  }

  async deleteBudgetItem(
    eventId: string,
    itemId: string,
    user: AuthenticatedUser,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);
    await this.prisma.budgetItem.deleteMany({ where: { id: itemId, eventId } });
    return { deleted: true };
  }

  async createVendor(
    eventId: string,
    user: AuthenticatedUser,
    dto: CreateVendorDto,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);
    return this.prisma.vendorItem.create({
      data: {
        eventId,
        name: dto.name.trim(),
        category: dto.category?.trim() || 'Photography',
        phone: dto.phone?.trim() || null,
        email: dto.email?.trim() || null,
        status: dto.status?.trim() || 'Booked',
        notes: dto.notes?.trim() || null,
      },
    });
  }

  async deleteVendor(eventId: string, vendorId: string, user: AuthenticatedUser) {
    await this.eventsService.assertEventAccess(eventId, user.id);
    await this.prisma.vendorItem.deleteMany({ where: { id: vendorId, eventId } });
    return { deleted: true };
  }

  async createCoPlanner(
    eventId: string,
    user: AuthenticatedUser,
    dto: CreateCoPlannerDto,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);
    return this.prisma.coPlanner.create({
      data: {
        eventId,
        name: dto.name.trim(),
        email: dto.email.trim().toLowerCase(),
        roleLabel: dto.roleLabel?.trim() || 'Family Co-Planner',
        permissions: dto.permissions as Prisma.InputJsonValue,
      },
    });
  }

  async deleteCoPlanner(
    eventId: string,
    coPlannerId: string,
    user: AuthenticatedUser,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);
    await this.prisma.coPlanner.deleteMany({
      where: { id: coPlannerId, eventId },
    });
    return { deleted: true };
  }

  async togglePhotoApproval(
    eventId: string,
    photoId: string,
    user: AuthenticatedUser,
    approved: boolean,
  ) {
    await this.eventsService.assertEventAccess(eventId, user.id);
    return this.prisma.guestPhoto.update({
      where: { id: photoId },
      data: { approved },
    });
  }
}

