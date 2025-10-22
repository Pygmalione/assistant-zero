import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AssistantZero - AI Assistant',
  description: 'Intelligent AI assistant powered by Agent Zero',
  keywords: ['AI', 'Assistant', 'Chatbot', 'Agent Zero'],
  authors: [{ name: 'SophiTech' }],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://assistantzero.sophitech.pl',
    siteName: 'AssistantZero',
    title: 'AssistantZero - AI Assistant',
    description: 'Intelligent AI assistant powered by Agent Zero',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <div className="flex flex-col h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
