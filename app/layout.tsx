import type { Metadata } from "next";
import { Inter } from 'next/font/google';
import { APP_DESCRIPTION, APP_NAME, SERVER_URL } from '@/lib/constants/index';
import '@/assets/styles/globals.css';
import { ThemeProvider } from "next-themes";
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: {
    template: `%s | Prostore`,
    default: APP_NAME,
  },
  description: APP_DESCRIPTION,
  metadataBase: new URL(SERVER_URL),
};

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider
          attribute='class'
          defaultTheme='light'
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
