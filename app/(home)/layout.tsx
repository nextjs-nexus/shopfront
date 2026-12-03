import Header from '@/components/shared/header';
import Footer from '@/components/footer';

// The home page runs edge to edge: the header lies over the hero photograph
// and each section sets its own width. Every other store page uses the
// (root) layout with the solid header and the centred wrapper.
export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className='flex min-h-screen flex-col'>
      <Header overlay />
      <main id='main' className='flex-1'>
        {children}
      </main>
      <Footer />
    </div>
  );
}
