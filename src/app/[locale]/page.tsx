import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Approach from '@/components/Approach';
import Services from '@/components/Services';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

import { setRequestLocale } from 'next-intl/server';

export default async function Home({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <Approach />
        <Services />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
