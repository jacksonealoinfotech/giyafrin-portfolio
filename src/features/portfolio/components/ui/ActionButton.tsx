import { ArrowUpRight } from 'lucide-react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { type ComponentPropsWithoutRef, type ReactNode, useRef } from 'react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';

import { RollText } from './Kinetic';

type Variant = 'signal' | 'noir' | 'outline' | 'paper';
type Size = 'md' | 'lg';

const variants: Record<Variant, string> = {
  signal: 'bg-signal text-noir',
  noir: 'bg-noir text-paper',
  outline: 'border border-current bg-transparent text-current',
  paper: 'bg-paper text-noir',
};

const fills: Record<Variant, string> = {
  signal: 'bg-noir',
  noir: 'bg-signal',
  outline: 'bg-noir',
  paper: 'bg-signal',
};

const hoverText: Record<Variant, string> = {
  signal: 'group-hover:text-paper',
  noir: 'group-hover:text-noir',
  outline: 'group-hover:text-paper',
  paper: 'group-hover:text-noir',
};

const sizes: Record<Size, string> = {
  md: 'h-12 px-6 text-sm',
  lg: 'h-14 px-7 text-[0.95rem] sm:h-16 sm:px-9',
};

interface BaseProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  icon?: ReactNode | false;
  className?: string;
  magnetic?: boolean;
}

type ButtonAsLink = BaseProps & { to: string } & Omit<
    ComponentPropsWithoutRef<typeof Link>,
    'to' | 'className' | 'children'
  >;
type ButtonAsAnchor = BaseProps & { href: string } & Omit<
    ComponentPropsWithoutRef<'a'>,
    'href' | 'className' | 'children'
  >;
type ButtonAsButton = BaseProps &
  Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'>;

export type ActionButtonProps = ButtonAsLink | ButtonAsAnchor | ButtonAsButton;

/**
 * Pill button with a fill sweep on hover, rotating arrow and an optional
 * magnetic pull on fine pointers. Renders a router Link, an anchor or a button.
 */
export function ActionButton(props: ActionButtonProps) {
  const {
    children,
    variant = 'signal',
    size = 'md',
    icon,
    className,
    magnetic = true,
    ...rest
  } = props;
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (event: React.PointerEvent) => {
    if (!magnetic || reduce || event.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((event.clientX - rect.left - rect.width / 2) * 0.22);
    y.set((event.clientY - rect.top - rect.height / 2) * 0.3);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  const classes = cn(
    'group relative isolate inline-flex select-none items-center justify-center gap-3 overflow-hidden rounded-full font-display font-semibold tracking-tight transition-colors duration-500',
    variants[variant],
    sizes[size],
    className,
  );

  const inner = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 -z-10 translate-y-[101%] rounded-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0',
          fills[variant],
        )}
      />
      <span className={cn('relative transition-colors duration-300', hoverText[variant])}>
        {typeof children === 'string' ? <RollText>{children}</RollText> : children}
      </span>
      {icon === false ? null : (
        <span
          aria-hidden="true"
          className={cn(
            'relative grid size-6 place-items-center transition-[transform,color] duration-500 ease-[var(--ease-out-expo)] group-hover:rotate-45',
            hoverText[variant],
          )}
        >
          {icon ?? <ArrowUpRight className="size-5" strokeWidth={2} />}
        </span>
      )}
    </>
  );

  let element: ReactNode;
  if ('to' in rest) {
    const { to, ...linkRest } = rest;
    element = (
      <Link to={to} className={classes} {...linkRest}>
        {inner}
      </Link>
    );
  } else if ('href' in rest) {
    const { href, ...anchorRest } = rest;
    element = (
      <a href={href} className={classes} {...anchorRest}>
        {inner}
      </a>
    );
  } else {
    const buttonRest = rest;
    element = (
      <button type="button" className={classes} {...buttonRest}>
        {inner}
      </button>
    );
  }

  return (
    <motion.span
      ref={ref}
      className="inline-flex"
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {element}
    </motion.span>
  );
}
