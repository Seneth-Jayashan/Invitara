'use client';

import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { demoStore } from '@/lib/invitara/demo-store';
import { useToast } from '@/components/invitara/toast-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function SettingsPage() {
  const { notify } = useToast();
  const initialOrg = demoStore.getOrganization();
  const [orgName, setOrgName] = useState(initialOrg.name);
  const [brandColor, setBrandColor] = useState(initialOrg.brandColor);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    demoStore.updateOrganization({
      name: orgName.trim() || 'Invitara Atelier',
      brandColor,
    });
    notify({
      tone: 'success',
      title: 'Workspace settings saved',
    });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure your studio branding, security defaults, and preferences.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Studio Organization</CardTitle>
          <CardDescription>
            Displayed on your public invitation footers and entry passes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="org-name">Organization / Studio Name</Label>
              <Input
                id="org-name"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="org-color">Brand Accent Color</Label>
              <div className="flex items-center gap-3">
                <input
                  id="org-color"
                  type="color"
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                  className="h-10 w-14 rounded-lg border border-input bg-background p-1 cursor-pointer"
                />
                <code className="text-xs font-mono text-muted-foreground">
                  {brandColor}
                </code>
              </div>
            </div>

            <Button type="submit">Save Workspace Settings</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            Security Posture
          </CardTitle>
          <CardDescription>
            Active protections across authentication, public RSVPs, and passes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• Supabase PKCE + JWT verification with automatic open-redirect guarding.</p>
          <p>• Public RSVP rate limiting, honeypot bot traps, and scrypt PIN hashing.</p>
          <p>• Cryptographically signed QR entry passes with tamper verification.</p>
        </CardContent>
      </Card>
    </div>
  );
}

