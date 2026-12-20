'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { InvitationStudio } from '@/components/invitara/invitation-studio';

function NewInvitationContent() {
  const searchParams = useSearchParams();
  const templateId = searchParams.get('template');
  return <InvitationStudio initialTemplateId={templateId} />;
}

export default function NewInvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto py-16 text-center text-sm text-muted-foreground">
          Preparing Invitation Studio...
        </div>
      }
    >
      <NewInvitationContent />
    </Suspense>
  );
}
