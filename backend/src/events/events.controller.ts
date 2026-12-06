import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { CurrentUser, type AuthenticatedUser } from '../auth/current-user.decorator.js';
import {
  CreateEventDto,
  EventQueryDto,
  UpdateEventDto,
} from './dto/event.dto.js';
import { EventsService } from './events.service.js';

@Controller('api/events')
@UseGuards(SupabaseAuthGuard)
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get('overview/stats')
  getOverview(@CurrentUser() user: AuthenticatedUser) {
    return this.eventsService.getDashboardOverview(user);
  }

  @Get()
  listEvents(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: EventQueryDto,
  ) {
    return this.eventsService.listEvents(user, query);
  }

  @Post()
  createEvent(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateEventDto,
  ) {
    return this.eventsService.createEvent(user, dto);
  }

  @Get(':id')
  getEvent(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.eventsService.getEvent(id, user);
  }

  @Patch(':id')
  updateEvent(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateEventDto,
  ) {
    return this.eventsService.updateEvent(id, user, dto);
  }

  @Post(':id/duplicate')
  duplicateEvent(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.eventsService.duplicateEvent(id, user);
  }

  @Delete(':id')
  deleteEvent(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.eventsService.deleteEvent(id, user);
  }

  @Get(':id/analytics')
  getAnalytics(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.eventsService.getEventAnalytics(id, user);
  }
}

