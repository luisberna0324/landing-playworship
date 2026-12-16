import { useEffect } from 'react';
import { MobileShowcase } from './components/MobileShowcase';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductOverview } from './components/ProductOverview';
import { ScrollShowcase } from './components/ScrollShowcase';
import { Downloads } from './components/Downloads';
import { Pricing } from './components/Pricing';
import { Faq } from './components/Faq';
import { Footer } from './components/Footer';
import { BillingProvider } from './context/BillingContext';

export default function App() {
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try { const id = decodeURIComponent(window.location.hash.slice(1));if (id) document.getElementById(id)?.scrollIntoView(); } catch { /* Ignore malformed fragments. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return <BillingProvider>
    <a className="skip-link" href="#main">Saltar al contenido</a>
    <Header />
    <main id="main">
      <Hero />
      <ScrollShowcase />
      <ProductOverview />
      <MobileShowcase />
      <Downloads />
      <Pricing />
      <Faq />
      <section className="closing" aria-labelledby="closing-title">
        <div className="container">
          <p className="eyebrow">PlayWorship Local</p>
          <h2 id="closing-title">Prepara tu próximo ensayo.</h2>
          <a className="btn-primary" href="#descargas">Descargar gratis</a>
          <p>¿Tienes preguntas? <a href="https://t.me/+T9yAuOWOJiMwMGMx" target="_blank" rel="noopener noreferrer">Conversemos en Telegram</a></p>
        </div>
      </section>
    </main>
    <Footer />
  </BillingProvider>;
}
