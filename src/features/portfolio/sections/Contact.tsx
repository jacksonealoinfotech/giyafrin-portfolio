import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId, useState } from 'react';
import { type FieldError, useForm } from 'react-hook-form';

import { cn } from '@/lib/utils';

import { buildMailto, submitContact } from '../api/contact.api';
import { ActionButton } from '../components/ui/ActionButton';
import { Asterisk } from '../components/ui/Decor';
import { EASE } from '../components/ui/motion';
import { MaskLine, Reveal } from '../components/ui/Reveal';
import { SectionLabel } from '../components/ui/SectionIntro';
import { budgetOptions } from '../data/content';
import { site, socials } from '../data/site';
import {
  type ContactFormInput,
  type ContactFormValues,
  contactSchema,
  projectTypeOptions,
} from '../schemas/contact.schema';

type Status =
  | { state: 'idle' }
  | { state: 'success'; channel: 'endpoint' | 'email' }
  | { state: 'error'; message: string };

const fieldBase =
  'peer block w-full rounded-none border-0 border-b-[1.5px] border-noir/25 bg-transparent px-0 pb-3 pt-2 text-lg text-noir placeholder:text-noir/35 transition-colors focus:border-noir focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-signal-deep';

function FieldMessage({ id, error }: { id: string; error: FieldError | undefined }) {
  return (
    <AnimatePresence initial={false}>
      {error?.message ? (
        <motion.p
          id={id}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="flex items-center gap-1.5 overflow-hidden pt-2 text-sm font-semibold text-signal-deep"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {error.message}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}

function ContactForm() {
  const uid = useId();
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const [lastValues, setLastValues] = useState<ContactFormValues | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', projectType: '', details: '', company: '' },
  });

  const ids = (name: string) => ({ input: `${uid}-${name}`, error: `${uid}-${name}-error` });

  const onSubmit = async (values: ContactFormValues) => {
    setStatus({ state: 'idle' });
    setLastValues(values);
    try {
      const result = await submitContact(values);
      if (result.channel === 'email') {
        window.location.href = result.mailto;
      }
      setStatus({ state: 'success', channel: result.channel });
      reset();
    } catch (error) {
      setStatus({
        state: 'error',
        message: error instanceof Error ? error.message : 'Something went wrong.',
      });
    }
  };

  if (status.state === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="flex min-h-[32rem] flex-col items-start justify-center"
      >
        <motion.span
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }}
          className="grid size-20 place-items-center rounded-full bg-signal text-noir"
        >
          <CheckCircle2 className="size-10" aria-hidden="true" />
        </motion.span>
        <h3 className="mt-8 font-display text-title font-bold tracking-[-0.03em]">
          {status.channel === 'endpoint'
            ? 'Message received — thank you!'
            : 'Almost there — check your email app.'}
        </h3>
        <p className="mt-4 max-w-md text-lg text-noir/75">
          {status.channel === 'endpoint' ? (
            'I read every enquiry personally and will reply within two working days.'
          ) : (
            <>
              Your email app should have opened with the message ready to send. If it didn’t, write
              to{' '}
              <a
                className="font-semibold underline underline-offset-4"
                href={`mailto:${site.email}`}
              >
                {site.email}
              </a>
              .
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus({ state: 'idle' });
          }}
          className="mt-8 font-display font-semibold underline decoration-signal decoration-2 underline-offset-[6px] hover:text-signal-deep"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  const name = ids('name');
  const email = ids('email');
  const type = ids('type');
  const details = ids('details');
  const budgetError = `${uid}-budget-error`;

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      noValidate
      className="space-y-9"
      aria-describedby={`${uid}-required`}
    >
      <p id={`${uid}-required`} className="text-sm text-stone">
        All fields are required.
      </p>

      <div className="grid gap-9 sm:grid-cols-2">
        <div>
          <label htmlFor={name.input} className="eyebrow mb-1 block text-stone">
            Your name
          </label>
          <input
            id={name.input}
            type="text"
            autoComplete="name"
            placeholder="Jane Appleseed"
            className={fieldBase}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? name.error : undefined}
            {...register('name')}
          />
          <FieldMessage id={name.error} error={errors.name} />
        </div>
        <div>
          <label htmlFor={email.input} className="eyebrow mb-1 block text-stone">
            Email
          </label>
          <input
            id={email.input}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="jane@studio.com"
            className={fieldBase}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? email.error : undefined}
            {...register('email')}
          />
          <FieldMessage id={email.error} error={errors.email} />
        </div>
      </div>

      <div>
        <label htmlFor={type.input} className="eyebrow mb-1 block text-stone">
          Project type
        </label>
        <div className="relative">
          <select
            id={type.input}
            className={cn(fieldBase, 'cursor-pointer appearance-none pr-10')}
            aria-invalid={errors.projectType ? true : undefined}
            aria-describedby={errors.projectType ? type.error : undefined}
            {...register('projectType')}
          >
            <option value="" disabled>
              Select a service…
            </option>
            {projectTypeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ArrowUpRight
            className="pointer-events-none absolute right-0 top-3 size-5 rotate-90"
            aria-hidden="true"
          />
        </div>
        <FieldMessage id={type.error} error={errors.projectType} />
      </div>

      <fieldset aria-describedby={errors.budget ? budgetError : undefined}>
        <legend className="eyebrow mb-4 text-stone">Budget range (USD)</legend>
        <div className="flex flex-wrap gap-2">
          {budgetOptions.map((option) => (
            <label key={option} className="cursor-pointer">
              <input type="radio" value={option} className="peer sr-only" {...register('budget')} />
              <span className="block rounded-full border-[1.5px] border-noir/20 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-noir peer-checked:border-noir peer-checked:bg-noir peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal">
                {option}
              </span>
            </label>
          ))}
        </div>
        <FieldMessage id={budgetError} error={errors.budget} />
      </fieldset>

      <div>
        <label htmlFor={details.input} className="eyebrow mb-1 block text-stone">
          Project details
        </label>
        <textarea
          id={details.input}
          rows={4}
          placeholder="Tell me about your brand, goals, timeline…"
          className={cn(fieldBase, 'resize-y')}
          aria-invalid={errors.details ? true : undefined}
          aria-describedby={errors.details ? details.error : undefined}
          {...register('details')}
        />
        <FieldMessage id={details.error} error={errors.details} />
      </div>

      {/* Honeypot */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company
          <input type="text" tabIndex={-1} autoComplete="off" {...register('company')} />
        </label>
      </div>

      <AnimatePresence>
        {status.state === 'error' ? (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex gap-3 rounded-md border-[1.5px] border-signal-deep bg-signal/10 p-4 text-sm"
          >
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-signal-deep" aria-hidden="true" />
            <div>
              <p className="font-semibold">{status.message}</p>
              <p className="mt-1 text-noir/75">
                Please try again, or{' '}
                <a
                  href={lastValues ? buildMailto(lastValues) : `mailto:${site.email}`}
                  className="font-semibold underline underline-offset-2"
                >
                  send it by email instead
                </a>
                .
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-wrap items-center gap-5">
        <ActionButton
          type="submit"
          variant="noir"
          size="lg"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          icon={
            isSubmitting ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />
          }
          magnetic={!isSubmitting}
        >
          {isSubmitting ? 'Sending…' : 'Send Message'}
        </ActionButton>
        <p className="text-sm text-stone">Replies within 2 working days.</p>
      </div>
    </form>
  );
}

export function Contact() {
  const details = [
    { icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
    { icon: Phone, label: 'Phone', value: site.phone, href: site.phoneHref },
    { icon: MapPin, label: 'Location', value: site.location, href: undefined },
  ];

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-signal pb-20 pt-24 text-noir sm:pb-28 sm:pt-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-24 hidden text-noir/10 lg:block"
      >
        <Asterisk className="size-[26rem] animate-spin-slow motion-reduce:animate-none" />
      </div>

      <div className="container-x relative">
        <SectionLabel index="07" label="Contact" className="mb-8 [&>span:first-child]:text-noir" />
        <h2 id="contact-title" className="font-display text-mega font-bold tracking-[-0.045em]">
          <span className="sr-only">Have an Idea? Let’s Make It Visual.</span>
          <span aria-hidden="true">
            <MaskLine index={0}>Have an Idea?</MaskLine>
            <MaskLine index={1}>
              Let’s Make It <span className="serif-accent font-normal text-paper">Visual.</span>
            </MaskLine>
          </span>
        </h2>

        <div className="mt-16 grid gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="inline-flex items-center gap-2.5 rounded-full bg-noir px-4 py-2 text-sm font-semibold text-paper">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal motion-reduce:animate-none" />
                  <span className="relative inline-flex size-2 rounded-full bg-signal" />
                </span>
                {site.availability}
              </p>
              <p className="mt-8 max-w-md font-display text-2xl font-semibold leading-snug tracking-[-0.02em]">
                Whether it’s a new brand, a launch campaign or a single poster — let’s create
                something people won’t scroll past.
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <ul className="mt-12 border-t border-noir/25">
                {details.map(({ icon: Icon, label, value, href }) => (
                  <li key={label} className="border-b border-noir/25">
                    {href ? (
                      <a href={href} className="group flex items-center gap-4 py-5">
                        <Icon className="size-5 shrink-0" aria-hidden="true" />
                        <span className="flex-1">
                          <span className="eyebrow block opacity-70">{label}</span>
                          <span className="block break-all font-display text-lg font-semibold sm:break-normal">
                            {value}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="size-5 transition-transform duration-500 group-hover:rotate-45"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <div className="flex items-center gap-4 py-5">
                        <Icon className="size-5 shrink-0" aria-hidden="true" />
                        <span>
                          <span className="eyebrow block opacity-70">{label}</span>
                          <span className="block font-display text-lg font-semibold">{value}</span>
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.15}>
              <ul className="mt-8 grid grid-cols-2 gap-2" aria-label="Social profiles">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center justify-between rounded-full border-[1.5px] border-noir px-4 py-3 font-display text-sm font-semibold transition-colors hover:bg-noir hover:text-paper"
                    >
                      {social.label}
                      <ArrowUpRight
                        className="size-4 transition-transform duration-500 group-hover:rotate-45"
                        aria-hidden="true"
                      />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>

            <div className="mt-10 hidden lg:block">
              <ActionButton href={`mailto:${site.email}`} variant="noir">
                Or just email me
              </ActionButton>
            </div>
          </div>

          <Reveal className="lg:col-span-7" delay={0.1}>
            <div className="relative rounded-lg bg-paper p-6 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.45)] sm:p-10 lg:p-12">
              <div aria-live="polite">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
