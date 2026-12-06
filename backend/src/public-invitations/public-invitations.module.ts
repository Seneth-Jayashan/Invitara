import { Module } from '@nestjs/common';
import { PublicInvitationsController } from './public-invitations.controller.js';
import { PublicInvitationsService } from './public-invitations.service.js';

@Module({
  controllers: [PublicInvitationsController],
  providers: [PublicInvitationsService],
})
export class PublicInvitationsModule {}

