import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module.js';
import { PlanningController } from './planning.controller.js';
import { PlanningService } from './planning.service.js';

@Module({
  imports: [EventsModule],
  controllers: [PlanningController],
  providers: [PlanningService],
})
export class PlanningModule { }

