'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { invitaraApi } from '@/lib/invitara/api';
import type { InvitaraEvent } from '@/lib/invitara/types';
import { InvitationStudio } from '@/components/invitara/invitation-studio';

export default function EditInvitationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [event, setEvent] = useState<InvitaraEvent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    invitaraApi
      .getEvent(id)
      .then((res) => {
        if (active) {
          setEvent(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-16 text-center text-sm text-muted-foreground">
        Loading invitation studio...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-3">
        <h1 className="text-xl font-bold">Invitation not found</h1>
        <p className="text-sm text-muted-foreground">
          It may have been deleted or belongs to another workspace.
        </p>
        <Link
          href="/dashboard/invitations"
          className="inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          Back to Invitations
        </Link>
      </div>
    );
  }

  return <InvitationStudio initialEvent={event} />;
}

