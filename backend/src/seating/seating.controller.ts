import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { CurrentUser, type AuthenticatedUser } from '../auth/current-user.decorator.js';
import {
  AssignSeatDto,
  CreateTableDto,
  UpdateTableDto,
} from './dto/seating.dto.js';
import { SeatingService } from './seating.service.js';

@Controller('api/events/:eventId/seating')
@UseGuards(SupabaseAuthGuard)
export class SeatingController {
  constructor(private readonly seatingService: SeatingService) { }

  @Get()
  getFloorplan(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.seatingService.getFloorplan(eventId, user);
  }

  @Post('tables')
  createTable(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTableDto,
  ) {
    return this.seatingService.createTable(eventId, user, dto);
  }

  @Patch('tables/:tableId')
  updateTable(
    @Param('eventId') eventId: string,
    @Param('tableId') tableId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateTableDto,
  ) {
    return this.seatingService.updateTable(eventId, tableId, user, dto);
  }

  @Delete('tables/:tableId')
  deleteTable(
    @Param('eventId') eventId: string,
    @Param('tableId') tableId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.seatingService.deleteTable(eventId, tableId, user);
  }

  @Post('assign')
  assignSeat(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AssignSeatDto,
  ) {
    return this.seatingService.assignSeat(eventId, user, dto);
  }

  @Post('auto-seat')
  autoSeat(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.seatingService.autoSeatGuests(eventId, user);
  }
}

