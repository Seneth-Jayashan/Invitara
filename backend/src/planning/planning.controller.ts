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
  CreateBudgetDto,
  CreateCoPlannerDto,
  CreateTaskDto,
  CreateVendorDto,
  UpdateTaskDto,
} from './dto/planning.dto.js';
import { PlanningService } from './planning.service.js';

@Controller('api/events/:eventId/planning')
@UseGuards(SupabaseAuthGuard)
export class PlanningController {
  constructor(private readonly planningService: PlanningService) {}

  @Get()
  getBundle(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.planningService.getPlanningBundle(eventId, user);
  }

  @Post('tasks')
  createTask(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTaskDto,
  ) {
    return this.planningService.createTask(eventId, user, dto);
  }

  @Patch('tasks/:taskId')
  updateTask(
    @Param('eventId') eventId: string,
    @Param('taskId') taskId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.planningService.updateTask(eventId, taskId, user, dto);
  }

  @Delete('tasks/:taskId')
  deleteTask(
    @Param('eventId') eventId: string,
    @Param('taskId') taskId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.planningService.deleteTask(eventId, taskId, user);
  }

  @Post('budget')
  createBudget(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateBudgetDto,
  ) {
    return this.planningService.createBudgetItem(eventId, user, dto);
  }

  @Delete('budget/:itemId')
  deleteBudget(
    @Param('eventId') eventId: string,
    @Param('itemId') itemId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.planningService.deleteBudgetItem(eventId, itemId, user);
  }

  @Post('vendors')
  createVendor(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateVendorDto,
  ) {
    return this.planningService.createVendor(eventId, user, dto);
  }

  @Delete('vendors/:vendorId')
  deleteVendor(
    @Param('eventId') eventId: string,
    @Param('vendorId') vendorId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.planningService.deleteVendor(eventId, vendorId, user);
  }

  @Post('co-planners')
  createCoPlanner(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateCoPlannerDto,
  ) {
    return this.planningService.createCoPlanner(eventId, user, dto);
  }

  @Delete('co-planners/:coPlannerId')
  deleteCoPlanner(
    @Param('eventId') eventId: string,
    @Param('coPlannerId') coPlannerId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.planningService.deleteCoPlanner(eventId, coPlannerId, user);
  }

  @Patch('photos/:photoId')
  togglePhoto(
    @Param('eventId') eventId: string,
    @Param('photoId') photoId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { approved: boolean },
  ) {
    return this.planningService.togglePhotoApproval(
      eventId,
      photoId,
      user,
      Boolean(body.approved),
    );
  }
}

