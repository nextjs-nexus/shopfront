import Header from '@/components/shared/header';
import Footer from '@/components/footer';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className='flex min-h-screen flex-col'>
      <Header />
      <main id='main' className='wrapper flex-1 py-10 md:py-14'>
        {children}
      </main>
      <Footer />
    </div>
  );
}
