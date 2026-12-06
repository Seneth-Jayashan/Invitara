import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Patch,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { IsHexColor, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service.js';
import { constantTimeEquals } from '../common/security.util.js';
import { AuthService } from './auth.service.js';
import { SupabaseAuthGuard } from './supabase-auth.guard.js';
import { CurrentUser, type AuthenticatedUser } from './current-user.decorator.js';

class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  organizationName?: string;

  @IsOptional()
  @IsHexColor()
  brandColor?: string;
}

@Controller('api/auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
  ) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleSupabaseWebhook(
    @Headers('authorization') authHeader: string | undefined,
    @Body()
    payload: {
      type?: string;
      table?: string;
      schema?: string;
      record?: {
        id?: string;
        email?: string;
        raw_user_meta_data?: {
          full_name?: string;
          name?: string;
          avatar_url?: string;
        };
      };
    },
  ) {
    const webhookSecret = process.env.SUPABASE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      throw new UnauthorizedException('Webhook secret is not configured');
    }

    const expected = `Bearer ${webhookSecret}`;
    if (!authHeader || !constantTimeEquals(authHeader, expected)) {
      throw new UnauthorizedException('Invalid Webhook Secret');
    }

    if (
      payload.type === 'INSERT' &&
      payload.table === 'users' &&
      payload.schema === 'auth' &&
      payload.record?.id &&
      payload.record?.email
    ) {
      const { id, email, raw_user_meta_data } = payload.record;
      await this.authService.syncUserFromJwt({
        sub: id,
        email,
        user_metadata: raw_user_meta_data,
      });
      this.logger.log(`User synced via Webhook: ${email}`);
    }

    return { status: 'success' };
  }

  @Get('me')
  @UseGuards(SupabaseAuthGuard)
  async getMe(@CurrentUser() user: AuthenticatedUser) {
    const profile = await this.authService.getProfile(user.id);
    return { user: profile ?? user };
  }

  @Patch('me')
  @UseGuards(SupabaseAuthGuard)
  async updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    const updated = await this.authService.updateProfile(user.id, dto);
    return { user: updated };
  }
}
