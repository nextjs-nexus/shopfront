import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { APP_DESCRIPTION, APP_NAME, SERVER_URL } from '@/lib/constants/index';
import '@/assets/styles/globals.css';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: {
    template: `%s | ${APP_NAME}`,
    default: APP_NAME,
  },
  description: APP_DESCRIPTION,
  metadataBase: new URL(SERVER_URL),
};

export const viewport: Viewport = {
  // The store has one look (no light/dark switch), so the browser chrome
  // always takes the foam colour
  themeColor: '#efe4d3',
};

// Self-hosted with fontpool (Fontshare, ITF). Boska: a Didone with a
// pen-drawn italic for headings. Satoshi: a geometric grotesk for text.
const boska = localFont({
  src: [
    { path: './fonts/boska-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/boska-400-italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/boska-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/boska-500-italic.woff2', weight: '500', style: 'italic' },
  ],
  variable: '--font-boska',
  display: 'swap',
});

const satoshi = localFont({
  src: [
    { path: './fonts/satoshi-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/satoshi-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/satoshi-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-satoshi',
  display: 'swap',
});

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang='en'
      className={`${boska.variable} ${satoshi.variable}`}
    >
      <body className='font-sans antialiased'>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
