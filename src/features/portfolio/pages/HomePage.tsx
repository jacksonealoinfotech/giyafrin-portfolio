import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { About } from '../sections/About';
import { Contact } from '../sections/Contact';
import { Hero } from '../sections/Hero';
import { Manifesto } from '../sections/Manifesto';
import { Process } from '../sections/Process';
import { Services } from '../sections/Services';
import { Testimonials } from '../sections/Testimonials';
import { Tools } from '../sections/Tools';
import { Works } from '../sections/Works';

export function HomePage() {
  useDocumentMeta({
    description:
      'Portfolio of Giyafrin, a graphic designer creating brand identities, logos, posters, packaging and social media design.',
  });

  return (
    <>
      <Hero />
      <Manifesto />
      <About />
      <Works />
      <Services />
      <Process />
      <Tools />
      <Testimonials />
      <Contact />
    </>
  );
}
