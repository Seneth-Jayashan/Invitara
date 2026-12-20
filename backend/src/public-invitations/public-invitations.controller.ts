import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  SubmitPublicRsvpDto,
  VerifyInvitationPinDto,
} from './dto/public-rsvp.dto.js';
import { PublicInvitationsService } from './public-invitations.service.js';

@Controller('api/public')
export class PublicInvitationsController {
  constructor(
    private readonly publicInvitationsService: PublicInvitationsService,
  ) {}

  @Get('invitations/:slug')
  getInvitation(
    @Param('slug') slug: string,
    @Query('token') token?: string,
  ) {
    return this.publicInvitationsService.getPublicInvitation(slug, token);
  }

  @Post('invitations/:slug/verify-pin')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 12, ttl: 60000 } })
  verifyPin(
    @Param('slug') slug: string,
    @Body() dto: VerifyInvitationPinDto,
  ) {
    return this.publicInvitationsService.getPublicInvitation(
      slug,
      dto.token,
      dto.pin,
    );
  }

  @Post('invitations/:slug/rsvp')
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  submitRsvp(
    @Param('slug') slug: string,
    @Body() dto: SubmitPublicRsvpDto,
  ) {
    return this.publicInvitationsService.submitRsvp(slug, dto);
  }

  @Post('invitations/:slug/photos')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  submitPhoto(
    @Param('slug') slug: string,
    @Body() body: { uploaderName: string; imageUrl: string; caption?: string },
  ) {
    return this.publicInvitationsService.submitGuestPhoto(slug, body);
  }

  @Get('invitations/:slug/calendar.ics')
  @Header('Content-Type', 'text/calendar; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="event.ics"')
  getCalendarIcs(@Param('slug') slug: string) {
    return this.publicInvitationsService.generateCalendarIcs(slug);
  }

  @Get('passes/:token')
  getPass(@Param('token') token: string) {
    return this.publicInvitationsService.getPassDetails(token);
  }
}
