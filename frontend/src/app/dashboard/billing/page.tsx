'use client';

import { useState } from 'react';
import { Check, Shield, Sparkles } from 'lucide-react';
import { demoStore } from '@/lib/invitara/demo-store';
import { useToast } from '@/components/invitara/toast-provider';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const PLANS = [
  {
    id: 'FREE' as const,
    name: 'Starter',
    price: '$0',
    period: 'forever',
    description: 'For intimate gatherings & personal celebrations.',
    features: [
      'Up to 3 active digital invitations',
      '100 guests per event',
      'QR entry passes & ICS calendar export',
      'Live RSVP & dietary collection',
    ],
  },
  {
    id: 'PRO' as const,
    name: 'Pro Studio',
    price: '$29',
    period: '/ month',
    highlighted: true,
    description: 'For wedding planners, creators, and boutique venues.',
    features: [
      'Unlimited invitations & custom themes',
      '2,500 guests per event + auto-waitlist',
      'PIN-protected private events',
      'Bulk CSV import/export & VIP invite tokens',
    ],
  },
  {
    id: 'ENTERPRISE' as const,
    name: 'Enterprise Venue',
    price: '$149',
    period: '/ month',
    description: 'For hotels, universities, and multi-team organizations.',
    features: [
      'Unlimited guests & concurrent summits',
      'Multi-member RBAC organization studios',
      'Custom domain & brand white-labeling',
      'Dedicated SLA & audit activity trails',
    ],
  },
];

export default function BillingPage() {
  const { notify } = useToast();
  const [currentPlan, setCurrentPlan] = useState<'FREE' | 'PRO' | 'ENTERPRISE'>(
    () => demoStore.getOrganization().planTier,
  );

  const handleSelectPlan = (planId: 'FREE' | 'PRO' | 'ENTERPRISE') => {
    demoStore.updateOrganization({ planTier: planId });
    setCurrentPlan(planId);
    notify({
      tone: 'success',
      title: `Workspace plan updated to ${planId}`,
    });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing &amp; Plans</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Scale your invitation capacity, team seats, and venue check-in workflows.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.id;
          return (
            <Card
              key={plan.id}
              className={`flex flex-col justify-between ${
                plan.highlighted ? 'border-primary ring-2 ring-primary/20' : ''
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
                  {plan.highlighted && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      Popular
                    </span>
                  )}
                </div>
                <CardDescription>{plan.description}</CardDescription>
                <div className="pt-3 flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight">
                    {plan.price}
                  </span>
                  <span className="text-xs text-muted-foreground">{plan.period}</span>
                </div>
              </CardHeader>

              <CardContent>
                <ul className="space-y-2.5 text-sm">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check
                        className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  type="button"
                  variant={isCurrent ? 'secondary' : 'default'}
                  disabled={isCurrent}
                  onClick={() => handleSelectPlan(plan.id)}
                  className="w-full"
                >
                  {isCurrent ? 'Current Plan' : `Switch to ${plan.name}`}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 flex items-start gap-3">
        <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-sm">
          <p className="font-semibold">All plans include Invitara Security Baseline</p>
          <p className="text-muted-foreground mt-0.5">
            HMAC-signed QR passes, scrypt-hashed invitation PINs, rate-limited RSVP forms, and formula-safe CSV exports are enabled on every tier.
          </p>
        </div>
      </div>
    </div>
  );
}

