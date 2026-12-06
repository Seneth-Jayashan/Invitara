import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/invitara/toast-provider';

export const metadata: Metadata = {
  title: {
    default: 'Invitara — Smart Digital Invitation & Event Platform',
    template: '%s | Invitara',
  },
  description:
    'Create, customize, distribute, and track luxury digital invitations, real-time RSVPs, and QR door check-ins.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <meta name="color-scheme" content="light dark" />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-primary/20">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
