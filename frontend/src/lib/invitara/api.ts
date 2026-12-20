import { createClient } from '@/lib/supabase/client';
import { demoStore } from './demo-store';
import type {
  BudgetItem,
  CoPlanner,
  DashboardOverview,
  GuestPhoto,
  InvitaraEvent,
  InvitaraGuest,
  PlanningTask,
  PublicInvitationResponse,
  RsvpStatus,
  SeatingTable,
  VendorItem,
} from './types';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export function setDemoCookie(enabled: boolean): void {
  if (typeof document === 'undefined') return;
  document.cookie = enabled
    ? 'invitara_demo=1; path=/; max-age=86400; SameSite=Lax'
    : 'invitara_demo=; path=/; max-age=0';
}

async function getAccessToken(): Promise<string | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      return data.session.access_token;
    }
  } catch {
    // Fallback to local docker token if running in Docker local mode
  }
  if (typeof document !== 'undefined' && document.cookie.includes('invitara_demo=1')) {
    return 'invitara-local-docker-session';
  }
  return null;
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<{ ok: true; data: T } | { ok: false; status: number; message: string }> {
  const token = await getAccessToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const msg = Array.isArray(errBody?.message)
        ? errBody.message.join(', ')
        : errBody?.message || `Request failed (${res.status})`;
      return { ok: false, status: res.status, message: msg };
    }
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false, status: 0, message: 'API unreachable' };
  }
}

export const invitaraApi = {
  async getOverview(): Promise<{
    mode: 'api' | 'local';
    data: DashboardOverview;
  }> {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<DashboardOverview>('/api/events/overview/stats');
      if (res.ok) return { mode: 'api', data: res.data };
    }
    return { mode: 'local', data: demoStore.getOverview() };
  },

  async listEvents(search?: string, status?: string): Promise<InvitaraEvent[]> {
    const token = await getAccessToken();
    if (token) {
      const qs = new URLSearchParams();
      if (search) qs.set('search', search);
      if (status && status !== 'ALL') qs.set('status', status);
      const res = await apiFetch<InvitaraEvent[]>(
        `/api/events${qs.toString() ? `?${qs.toString()}` : ''}`,
      );
      if (res.ok) return res.data;
    }
    return demoStore.listEvents(search, status);
  },

  async getEvent(id: string): Promise<InvitaraEvent | null> {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<InvitaraEvent>(`/api/events/${id}`);
      if (res.ok) return res.data;
    }
    return demoStore.getEvent(id);
  },

  async createEvent(
    payload: Partial<InvitaraEvent> & {
      title: string;
      startsAt: string;
      accessPin?: string;
    },
  ): Promise<InvitaraEvent> {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<InvitaraEvent>('/api/events', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.data;
      if (res.status >= 400 && res.status < 500 && res.status !== 401) {
        throw new Error(res.message);
      }
    }
    return demoStore.createEvent(payload);
  },

  async updateEvent(
    id: string,
    payload: Partial<InvitaraEvent> & { accessPin?: string },
  ): Promise<InvitaraEvent | null> {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<InvitaraEvent>(`/api/events/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.data;
      if (res.status >= 400 && res.status < 500 && res.status !== 401) {
        throw new Error(res.message);
      }
    }
    return demoStore.updateEvent(id, payload);
  },

  async duplicateEvent(id: string): Promise<InvitaraEvent | null> {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<InvitaraEvent>(`/api/events/${id}/duplicate`, {
        method: 'POST',
      });
      if (res.ok) return res.data;
    }
    return demoStore.duplicateEvent(id);
  },

  async deleteEvent(id: string): Promise<void> {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch(`/api/events/${id}`, { method: 'DELETE' });
      if (res.ok) return;
    }
    demoStore.deleteEvent(id);
  },

  async listGuests(eventId: string): Promise<InvitaraGuest[]> {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<InvitaraGuest[]>(`/api/events/${eventId}/guests`);
      if (res.ok) return res.data;
    }
    return demoStore.listGuests(eventId);
  },

  async createGuest(
    eventId: string,
    payload: Partial<InvitaraGuest> & { fullName: string; rsvpStatus?: RsvpStatus },
  ): Promise<InvitaraGuest> {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<InvitaraGuest>(`/api/events/${eventId}/guests`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.data;
      if (res.status >= 400 && res.status < 500 && res.status !== 401) {
        throw new Error(res.message);
      }
    }
    return demoStore.createGuest(eventId, payload);
  },

  async updateGuest(
    eventId: string,
    guestId: string,
    payload: Partial<InvitaraGuest>,
  ): Promise<InvitaraGuest | null> {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<InvitaraGuest>(
        `/api/events/${eventId}/guests/${guestId}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        },
      );
      if (res.ok) return res.data;
    }
    return demoStore.updateGuest(eventId, guestId, payload);
  },

  async markWhatsappSent(eventId: string, guestId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<InvitaraGuest>(
        `/api/events/${eventId}/guests/${guestId}/whatsapp-sent`,
        { method: 'POST' },
      );
      if (res.ok) return res.data;
    }
    return demoStore.updateGuest(eventId, guestId, {
      whatsappSentAt: new Date().toISOString(),
    });
  },

  async importGuests(
    eventId: string,
    guests: Array<{
      fullName: string;
      email?: string;
      phone?: string;
      groupName?: string;
      side?: string;
      salutationType?: 'SOLO' | 'COUPLE' | 'FAMILY';
    }>,
  ) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<{
        importedCount: number;
        skippedDuplicates: number;
      }>(`/api/events/${eventId}/guests/import`, {
        method: 'POST',
        body: JSON.stringify({ guests }),
      });
      if (res.ok) return res.data;
    }
    return demoStore.importGuests(eventId, guests);
  },

  async toggleCheckIn(eventId: string, guestId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<InvitaraGuest>(
        `/api/events/${eventId}/guests/${guestId}/check-in`,
        { method: 'POST', body: JSON.stringify({}) },
      );
      if (res.ok) return res.data;
    }
    return demoStore.toggleCheckIn(eventId, guestId);
  },

  async verifyQrCheckIn(eventId: string, tokenCode: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<{
        valid: boolean;
        alreadyCheckedIn: boolean;
        guest: InvitaraGuest;
      }>(`/api/events/${eventId}/check-in/verify`, {
        method: 'POST',
        body: JSON.stringify({ token: tokenCode }),
      });
      if (res.ok) return res.data;
      if (res.status >= 400 && res.status < 500 && res.status !== 401) {
        throw new Error(res.message);
      }
    }
    const localRes = demoStore.verifyQrCheckIn(eventId, tokenCode);
    if (!localRes) throw new Error('Pass token not found for this event');
    return localRes;
  },

  async deleteGuest(eventId: string, guestId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch(`/api/events/${eventId}/guests/${guestId}`, {
        method: 'DELETE',
      });
      if (res.ok) return;
    }
    demoStore.deleteGuest(eventId, guestId);
  },

  // Seating API
  async getFloorplan(eventId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<{
        seatingPublished: boolean;
        tables: SeatingTable[];
        guests: InvitaraGuest[];
      }>(`/api/events/${eventId}/seating`);
      if (res.ok) return res.data;
    }
    return demoStore.getFloorplan(eventId);
  },

  async createTable(
    eventId: string,
    payload: { name: string; shape?: 'ROUND' | 'SQUARE' | 'LONG' | 'HEAD'; capacity?: number; posX?: number; posY?: number },
  ) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<SeatingTable>(
        `/api/events/${eventId}/seating/tables`,
        { method: 'POST', body: JSON.stringify(payload) },
      );
      if (res.ok) return res.data;
    }
    return demoStore.createTable(eventId, payload);
  },

  async updateTable(eventId: string, tableId: string, payload: Partial<SeatingTable>) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<SeatingTable>(
        `/api/events/${eventId}/seating/tables/${tableId}`,
        { method: 'PATCH', body: JSON.stringify(payload) },
      );
      if (res.ok) return res.data;
    }
    return demoStore.updateTable(eventId, tableId, payload);
  },

  async deleteTable(eventId: string, tableId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch(`/api/events/${eventId}/seating/tables/${tableId}`, {
        method: 'DELETE',
      });
      if (res.ok) return;
    }
    demoStore.deleteTable(eventId, tableId);
  },

  async assignSeat(
    eventId: string,
    guestId: string,
    tableId: string | null,
    seatNumber: number | null,
  ) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<InvitaraGuest>(
        `/api/events/${eventId}/seating/assign`,
        { method: 'POST', body: JSON.stringify({ guestId, tableId, seatNumber }) },
      );
      if (res.ok) return res.data;
    }
    return demoStore.assignSeat(eventId, guestId, tableId, seatNumber);
  },

  async autoSeatGuests(eventId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<{ seatedCount: number }>(
        `/api/events/${eventId}/seating/auto-seat`,
        { method: 'POST' },
      );
      if (res.ok) return res.data;
    }
    return demoStore.autoSeatGuests(eventId);
  },

  // Planning Suite API
  async getPlanningBundle(eventId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<{
        tasks: PlanningTask[];
        budgetItems: BudgetItem[];
        vendors: VendorItem[];
        coPlanners: CoPlanner[];
        guestPhotos: GuestPhoto[];
      }>(`/api/events/${eventId}/planning`);
      if (res.ok) return res.data;
    }
    return demoStore.getPlanningBundle(eventId);
  },

  async createTask(eventId: string, payload: { title: string; category?: string; dueDate?: string; assignee?: string }) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<PlanningTask>(`/api/events/${eventId}/planning/tasks`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.data;
    }
    return demoStore.createTask(eventId, payload);
  },

  async toggleTask(eventId: string, taskId: string, completed: boolean) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch(`/api/events/${eventId}/planning/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      });
      if (res.ok) return;
    }
    demoStore.toggleTask(eventId, taskId, completed);
  },

  async deleteTask(eventId: string, taskId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch(`/api/events/${eventId}/planning/tasks/${taskId}`, {
        method: 'DELETE',
      });
      if (res.ok) return;
    }
    demoStore.deleteTask(eventId, taskId);
  },

  async createBudgetItem(
    eventId: string,
    payload: { title: string; category?: string; estimatedAmount?: number; actualAmount?: number; depositPaid?: number },
  ) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<BudgetItem>(`/api/events/${eventId}/planning/budget`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.data;
    }
    return demoStore.createBudgetItem(eventId, payload);
  },

  async deleteBudgetItem(eventId: string, itemId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch(`/api/events/${eventId}/planning/budget/${itemId}`, {
        method: 'DELETE',
      });
      if (res.ok) return;
    }
    demoStore.deleteBudgetItem(eventId, itemId);
  },

  async createVendor(
    eventId: string,
    payload: { name: string; category?: string; phone?: string; email?: string; status?: string },
  ) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<VendorItem>(`/api/events/${eventId}/planning/vendors`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.data;
    }
    return demoStore.createVendor(eventId, payload);
  },

  async deleteVendor(eventId: string, vendorId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch(`/api/events/${eventId}/planning/vendors/${vendorId}`, {
        method: 'DELETE',
      });
      if (res.ok) return;
    }
    demoStore.deleteVendor(eventId, vendorId);
  },

  async createCoPlanner(
    eventId: string,
    payload: { name: string; email: string; roleLabel?: string; permissions: Record<string, 'edit' | 'view' | 'none'> },
  ) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch<CoPlanner>(`/api/events/${eventId}/planning/co-planners`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.data;
    }
    return demoStore.createCoPlanner(eventId, payload);
  },

  async deleteCoPlanner(eventId: string, coPlannerId: string) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch(`/api/events/${eventId}/planning/co-planners/${coPlannerId}`, {
        method: 'DELETE',
      });
      if (res.ok) return;
    }
    demoStore.deleteCoPlanner(eventId, coPlannerId);
  },

  async togglePhotoApproval(eventId: string, photoId: string, approved: boolean) {
    const token = await getAccessToken();
    if (token) {
      const res = await apiFetch(`/api/events/${eventId}/planning/photos/${photoId}`, {
        method: 'PATCH',
        body: JSON.stringify({ approved }),
      });
      if (res.ok) return;
    }
    demoStore.togglePhotoApproval(eventId, photoId, approved);
  },

  // Public Endpoints
  async getPublicInvitation(
    slug: string,
    inviteToken?: string,
  ): Promise<PublicInvitationResponse | null> {
    const qs = inviteToken ? `?token=${encodeURIComponent(inviteToken)}` : '';
    const res = await apiFetch<PublicInvitationResponse>(
      `/api/public/invitations/${encodeURIComponent(slug)}${qs}`,
    );
    if (res.ok) return res.data;
    return demoStore.getPublicInvitation(slug, inviteToken);
  },

  async verifyInvitationPin(slug: string, pin: string, token?: string) {
    const res = await apiFetch<PublicInvitationResponse>(
      `/api/public/invitations/${encodeURIComponent(slug)}/verify-pin`,
      {
        method: 'POST',
        body: JSON.stringify({ pin, token }),
      },
    );
    if (res.ok) return res.data;
    return demoStore.getPublicInvitation(slug, token);
  },

  async submitPublicRsvp(
    slug: string,
    payload: {
      fullName: string;
      email?: string;
      phone?: string;
      rsvpStatus: 'ATTENDING' | 'DECLINED' | 'MAYBE';
      plusOnesCount?: number;
      dietaryNotes?: string;
      songRequest?: string;
      personalMessage?: string;
      inviteToken?: string;
      pin?: string;
      website?: string;
    },
  ) {
    const res = await apiFetch<{
      waitlisted: boolean;
      pendingApproval?: boolean;
      guest: InvitaraGuest;
      pass: { signedPassToken: string; qrDataUrl: string } | null;
    }>(`/api/public/invitations/${encodeURIComponent(slug)}/rsvp`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) return res.data;
    if (res.status >= 400 && res.status < 500) throw new Error(res.message);
    return demoStore.submitPublicRsvp(slug, payload);
  },

  async submitGuestPhoto(
    slug: string,
    payload: { uploaderName: string; imageUrl: string; caption?: string },
  ) {
    const res = await apiFetch<GuestPhoto>(
      `/api/public/invitations/${encodeURIComponent(slug)}/photos`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
    if (res.ok) return res.data;
    return demoStore.submitGuestPhoto(slug, payload);
  },
};
