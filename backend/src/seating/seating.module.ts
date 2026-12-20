import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module.js';
import { SeatingController } from './seating.controller.js';
import { SeatingService } from './seating.service.js';

@Module({
  imports: [EventsModule],
  controllers: [SeatingController],
  providers: [SeatingService],
})
export class SeatingModule { }

