import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { createEventSlug } from '../common/security.util.js';
import type { AuthenticatedUser } from './current-user.decorator.js';

export interface SupabaseJwtClaims {
  sub: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    name?: string;
    avatar_url?: string;
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Ensures a local PostgreSQL user and default organization exist for the
   * authenticated Supabase user, returning a safe normalized principal.
   */
  async syncUserFromJwt(claims: SupabaseJwtClaims): Promise<AuthenticatedUser> {
    const email = claims.email || `${claims.sub}@users.invitara.local`;
    const name =
      claims.user_metadata?.full_name || claims.user_metadata?.name || null;
    const avatarUrl = claims.user_metadata?.avatar_url || null;

    const user = await this.prisma.user.upsert({
      where: { supabaseUserId: claims.sub },
      update: {
        email,
        ...(name ? { name } : {}),
        ...(avatarUrl ? { avatarUrl } : {}),
      },
      create: {
        supabaseUserId: claims.sub,
        email,
        name,
        avatarUrl,
      },
      include: {
        organizations: {
          orderBy: { createdAt: 'asc' },
          take: 1,
        },
        memberships: {
          orderBy: { createdAt: 'asc' },
          take: 1,
        },
      },
    });

    let defaultOrganizationId =
      user.organizations[0]?.id ?? user.memberships[0]?.organizationId ?? null;

    if (!defaultOrganizationId) {
      const orgName = name ? `${name}'s Studio` : 'Personal Studio';
      const org = await this.prisma.organization.create({
        data: {
          name: orgName,
          slug: createEventSlug(orgName),
          ownerId: user.id,
          members: {
            create: {
              userId: user.id,
              role: 'OWNER',
            },
          },
        },
      });
      defaultOrganizationId = org.id;
      this.logger.log(`Provisioned default studio organization for ${email}`);
    }

    return {
      id: user.id,
      supabaseUserId: user.supabaseUserId,
      email: user.email,
      name: user.name,
      role: user.role,
      planTier: user.planTier,
      defaultOrganizationId,
    };
  }

  async getProfile(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        role: true,
        planTier: true,
        createdAt: true,
        organizations: {
          select: {
            id: true,
            name: true,
            slug: true,
            brandColor: true,
            logoUrl: true,
          },
        },
      },
    });
  }

  async updateProfile(
    userId: string,
    data: { name?: string; organizationName?: string; brandColor?: string },
  ) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: data.name !== undefined ? { name: data.name.trim() } : {},
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        role: true,
        planTier: true,
      },
    });

    if (data.organizationName || data.brandColor) {
      const org = await this.prisma.organization.findFirst({
        where: { ownerId: userId },
        orderBy: { createdAt: 'asc' },
      });
      if (org) {
        await this.prisma.organization.update({
          where: { id: org.id },
          data: {
            ...(data.organizationName
              ? { name: data.organizationName.trim() }
              : {}),
            ...(data.brandColor ? { brandColor: data.brandColor } : {}),
          },
        });
      }
    }

    return user;
  }
}
