import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { CurrentUser, type AuthenticatedUser } from '../auth/current-user.decorator.js';
import {
  CheckInToggleDto,
  CreateGuestDto,
  ImportGuestsDto,
  UpdateGuestDto,
  VerifyCheckInDto,
} from './dto/guest.dto.js';
import { GuestsService } from './guests.service.js';

@Controller('api/events/:eventId')
@UseGuards(SupabaseAuthGuard)
export class GuestsController {
  constructor(private readonly guestsService: GuestsService) {}

  @Get('guests')
  listGuests(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('group') group?: string,
    @Query('functionTag') functionTag?: string,
  ) {
    return this.guestsService.listGuests(eventId, user, {
      search,
      status,
      group,
      functionTag,
    });
  }

  @Post('guests')
  createGuest(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateGuestDto,
  ) {
    return this.guestsService.createGuest(eventId, user, dto);
  }

  @Post('guests/import')
  importGuests(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ImportGuestsDto,
  ) {
    return this.guestsService.importGuests(eventId, user, dto);
  }

  @Get('guests/export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="guests.csv"')
  exportCsv(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.guestsService.exportGuestsCsv(eventId, user);
  }

  @Patch('guests/:guestId')
  updateGuest(
    @Param('eventId') eventId: string,
    @Param('guestId') guestId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateGuestDto,
  ) {
    return this.guestsService.updateGuest(eventId, guestId, user, dto);
  }

  @Post('guests/:guestId/whatsapp-sent')
  markWhatsappSent(
    @Param('eventId') eventId: string,
    @Param('guestId') guestId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.guestsService.markWhatsappSent(eventId, guestId, user);
  }

  @Delete('guests/:guestId')
  deleteGuest(
    @Param('eventId') eventId: string,
    @Param('guestId') guestId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.guestsService.deleteGuest(eventId, guestId, user);
  }

  @Post('guests/:guestId/check-in')
  toggleCheckIn(
    @Param('eventId') eventId: string,
    @Param('guestId') guestId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CheckInToggleDto,
  ) {
    return this.guestsService.toggleCheckIn(eventId, guestId, user, dto.checkedIn);
  }

  @Post('check-in/verify')
  verifyQrCheckIn(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: VerifyCheckInDto,
  ) {
    return this.guestsService.verifyQrCheckIn(eventId, user, dto.token);
  }
}
