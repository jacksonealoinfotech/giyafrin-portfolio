import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

import { Asterisk } from '../components/ui/Decor';
import { ScrollHighlight } from '../components/ui/Kinetic';
import { Reveal } from '../components/ui/Reveal';

const MANIFESTO =
  'Good design isn’t decoration. It’s how an idea becomes impossible to ignore — clear enough to read in a second, bold enough to remember for years.';

/** Short statement whose words light up as the reader scrolls. */
export function Manifesto() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-90, 180]);
  const x = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section
      ref={ref}
      aria-label="Design manifesto"
      className="relative overflow-hidden pb-8 pt-24 sm:pt-36"
    >
      <div className="container-x relative">
        <Reveal className="eyebrow mb-8 flex items-center gap-3 text-stone" y={12}>
          <Asterisk className="size-3 text-signal" /> Manifesto
        </Reveal>
        <ScrollHighlight
          text={MANIFESTO}
          className="max-w-6xl font-display text-[clamp(1.9rem,4.4vw,4.4rem)] font-bold leading-[1.08] tracking-[-0.035em]"
          accentWords={['impossible', 'ignore', 'remember']}
          accentClassName="serif-accent font-normal text-signal"
        />
        <motion.div
          aria-hidden="true"
          style={{ rotate, x }}
          className="pointer-events-none absolute -right-10 -top-6 hidden text-noir/[0.06] md:block"
        >
          <Asterisk className="size-[22rem]" />
        </motion.div>
      </div>
    </section>
  );
}
