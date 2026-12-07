import { ArrowLeft } from 'lucide-react';

import { ActionButton } from '../components/ui/ActionButton';
import { Asterisk } from '../components/ui/Decor';
import { MaskLine } from '../components/ui/Reveal';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta({ title: 'Page not found' });

  return (
    <section className="container-x flex min-h-[90svh] flex-col justify-center pb-20 pt-36" aria-labelledby="nf-title">
      <p className="eyebrow flex items-center gap-2 text-stone">
        <Asterisk className="size-3 text-signal" /> Error 404
      </p>
      <h1 id="nf-title" className="mt-6 font-display text-hero font-bold tracking-[-0.05em]">
        <MaskLine immediate>Lost in the</MaskLine>
        <MaskLine immediate index={1}>
          <span className="serif-accent font-normal text-signal">white space.</span>
        </MaskLine>
      </h1>
      <p className="mt-8 max-w-md text-lead text-noir/75">The page you’re looking for doesn’t exist or has moved. Let’s get you back to the work.</p>
      <div className="mt-10">
        <ActionButton to="/" variant="noir" size="lg" icon={<ArrowLeft className="size-5" />}>
          Back to home
        </ActionButton>
      </div>
    </section>
  );
}
