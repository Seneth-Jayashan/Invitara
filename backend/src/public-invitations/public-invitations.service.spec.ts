import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { hashAccessPin } from '../common/security.util.js';
import { PublicRsvpChoiceDto } from './dto/public-rsvp.dto.js';
import { PublicInvitationsService } from './public-invitations.service.js';

function createMockPrisma() {
  return {
    event: {
      findFirst: vi.fn(),
      update: vi.fn().mockResolvedValue({}),
    },
    guest: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    eventActivity: {
      create: vi.fn().mockResolvedValue({}),
    },
  };
}

describe('PublicInvitationsService', () => {
  it('hides private venue details when event is PIN protected and no PIN is supplied', async () => {
    const prisma = createMockPrisma();
    prisma.event.findFirst.mockResolvedValue({
      id: 'evt-1',
      slug: 'vip-gala',
      title: 'VIP Gala',
      subtitle: 'Black Tie',
      hostNames: 'Invitara Studios',
      eventType: 'GALA',
      themeId: 'midnight-noir',
      designConfig: {},
      isPasswordProtected: true,
      accessPinHash: hashAccessPin('4829'),
      venueAddress: 'Secret Penthouse 42',
      organization: { name: 'Studio', brandColor: '#000', logoUrl: null },
      guests: [],
    });

    const service = new PublicInvitationsService(prisma as any);
    const lockedRes = await service.getPublicInvitation('vip-gala');
    expect(lockedRes.locked).toBe(true);
    expect('venueAddress' in lockedRes).toBe(false);

    const unlockedRes = await service.getPublicInvitation(
      'vip-gala',
      undefined,
      '4829',
    );
    expect(unlockedRes.locked).toBe(false);
    expect((unlockedRes as { venueAddress?: string }).venueAddress).toBe(
      'Secret Penthouse 42',
    );
  });

  it('rejects honeypot spam submissions and waitlists when capacity is reached', async () => {
    const prisma = createMockPrisma();
    const service = new PublicInvitationsService(prisma as any);

    await expect(
      service.submitRsvp('vip-gala', {
        fullName: 'Bot',
        rsvpStatus: PublicRsvpChoiceDto.ATTENDING,
        website: 'https://spam.example',
      }),
    ).rejects.toThrow(BadRequestException);

    prisma.event.findFirst.mockResolvedValue({
      id: 'evt-2',
      slug: 'intimate-dinner',
      status: 'PUBLISHED',
      maxCapacity: 2,
      allowPlusOnes: true,
      collectDietary: true,
      isPasswordProtected: false,
      accessPinHash: null,
      rsvpDeadline: null,
      guests: [{ id: 'g-1', rsvpStatus: 'ATTENDING', plusOnesCount: 1 }],
    });
    prisma.guest.findFirst.mockResolvedValue(null);
    prisma.guest.create.mockImplementation(async ({ data }: any) => ({
      id: 'g-2',
      ...data,
    }));

    const result = await service.submitRsvp('intimate-dinner', {
      fullName: 'Elena Vance',
      email: 'elena@example.com',
      rsvpStatus: PublicRsvpChoiceDto.ATTENDING,
      plusOnesCount: 0,
    });

    expect(result.waitlisted).toBe(true);
    expect(result.guest.rsvpStatus).toBe('WAITLISTED');
    expect(result.pass).toBeNull();
  });

  it('issues a signed QR pass when attending within capacity', async () => {
    const prisma = createMockPrisma();
    const service = new PublicInvitationsService(prisma as any);

    prisma.event.findFirst.mockResolvedValue({
      id: 'evt-3',
      slug: 'open-summit',
      status: 'PUBLISHED',
      maxCapacity: 50,
      allowPlusOnes: true,
      collectDietary: true,
      isPasswordProtected: true,
      accessPinHash: hashAccessPin('1234'),
      rsvpDeadline: null,
      guests: [],
    });
    prisma.guest.findFirst.mockResolvedValue(null);
    prisma.guest.create.mockImplementation(async ({ data }: any) => ({
      id: 'g-3',
      ...data,
    }));

    await expect(
      service.submitRsvp('open-summit', {
        fullName: 'Guest',
        rsvpStatus: PublicRsvpChoiceDto.ATTENDING,
        pin: '0000',
      }),
    ).rejects.toThrow(ForbiddenException);

    const res = await service.submitRsvp('open-summit', {
      fullName: 'Marcus Chen',
      email: 'marcus@example.com',
      rsvpStatus: PublicRsvpChoiceDto.ATTENDING,
      plusOnesCount: 1,
      pin: '1234',
    });

    expect(res.waitlisted).toBe(false);
    expect(res.guest.rsvpStatus).toBe('ATTENDING');
    expect(res.pass?.signedPassToken).toContain('.');
    expect(res.pass?.qrDataUrl).toMatch(/^data:image\/png;base64,/);
  });
});

