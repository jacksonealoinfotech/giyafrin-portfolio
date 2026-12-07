import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { site } from '../../data/site';
import { Asterisk } from '../ui/Decor';
import { EASE, EASE_IN_OUT } from '../ui/motion';

/* The letter "G", drawn like a pen-tool path: one large arc + a crossbar. */
const G_PATH = 'M247.5 110.1 A62 62 0 1 0 256.2 176.2 L256.2 150 L215 150';
const ANCHORS: [number, number][] = [
  [247.5, 110.1],
  [138, 150],
  [256.2, 176.2],
  [256.2, 150],
  [215, 150],
];
const HANDLES: [number, number, number, number][] = [
  [247.5, 110.1, 214, 78],
  [138, 112, 138, 188],
  [256.2, 176.2, 232, 206],
];

const STAGES = [
  'Setting type…',
  'Mixing CMYK inks…',
  'Aligning to the grid…',
  'Exporting artboards…',
  'Ready.',
];

const CMYK = [
  { color: '#00AEEF', cx: 168, cy: 128, from: { x: -120, y: -60 } },
  { color: '#EC008C', cx: 232, cy: 128, from: { x: 120, y: -60 } },
  { color: '#FFE600', cx: 200, cy: 182, from: { x: 0, y: 110 } },
];

interface SplashScreenProps {
  /** Called when the curtain starts lifting — page entrance animations can start. */
  onReveal: () => void;
  /** Called once the splash has fully left the screen. */
  onDone: () => void;
}

const MIN_DURATION = 2300;

/**
 * Intro splash themed on a design tool: an artboard with crop marks and rulers,
 * CMYK inks overlapping, a pen-tool path drawing the "G" monogram,
 * a live progress counter, then a layered curtain lift.
 */
export function SplashScreen({ onReveal, onDone }: SplashScreenProps) {
  const progress = useMotionValue(0);
  const [stage, setStage] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const guidePath = useRef<SVGPathElement>(null);
  const finished = useRef(false);

  const counter = useTransform(progress, (v) => String(Math.round(v * 100)).padStart(3, '0'));
  const draw = useTransform(progress, [0.18, 0.78], [0, 1], { clamp: true });
  const penX = useMotionValue(247.5);
  const penY = useMotionValue(110.1);
  const penOpacity = useTransform(progress, [0.16, 0.2, 0.8, 0.86], [0, 1, 1, 0]);
  const fillOpacity = useTransform(progress, [0.82, 0.98], [0, 1]);
  // Inks step back while the pen draws so the monogram reads clearly.
  const inkOpacity = useTransform(progress, [0.2, 0.6], [1, 0.38]);

  useMotionValueEvent(progress, 'change', (v) => {
    setStage(Math.min(STAGES.length - 1, Math.floor(v * 4 + 0.001)));
  });

  // Keep the pen nib on the tip of the path while it draws.
  useMotionValueEvent(draw, 'change', (v) => {
    const path = guidePath.current;
    if (!path) return;
    const point = path.getPointAtLength(v * path.getTotalLength());
    penX.set(point.x);
    penY.set(point.y);
  });

  const leave = () => {
    if (finished.current) return;
    finished.current = true;
    setLeaving(true);
    onReveal();
  };

  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';

    const start = performance.now();
    const fontsReady = document.fonts.ready.catch(() => undefined);
    const first = animate(progress, 0.9, {
      duration: MIN_DURATION / 1000,
      ease: [0.45, 0, 0.2, 1],
    });
    let second: ReturnType<typeof animate> | undefined;
    let timer = 0;

    void fontsReady.then(() => {
      const wait = Math.max(0, MIN_DURATION - (performance.now() - start));
      timer = window.setTimeout(() => {
        first.stop();
        second = animate(progress, 1, {
          duration: 0.45,
          ease: 'easeOut',
          onComplete: () => {
            timer = window.setTimeout(leave, 380);
          },
        });
      }, wait);
    });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter') leave();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      first.stop();
      second?.stop();
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      root.style.overflow = previous;
    };
    // Runs once for the lifetime of the splash.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[100]" aria-live="polite">
      {/* Trailing accent layer for a layered wipe */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-signal"
        initial={{ y: '0%' }}
        animate={leaving ? { y: '-100%' } : { y: '0%' }}
        transition={{ duration: 0.95, ease: EASE_IN_OUT, delay: 0.12 }}
      />
      <motion.div
        className="absolute inset-0 flex flex-col overflow-hidden bg-paper text-noir"
        initial={{ y: '0%' }}
        animate={leaving ? { y: '-100%' } : { y: '0%' }}
        transition={{ duration: 0.9, ease: EASE_IN_OUT }}
        onAnimationComplete={() => {
          if (leaving) onDone();
        }}
      >
        <p className="sr-only">Loading {site.name}’s portfolio</p>

        {/* App chrome: document tab + skip */}
        <motion.div
          className="flex items-center justify-between border-b border-noir/10 px-4 py-3 sm:px-6"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-noir/15" />
              <span className="size-2.5 rounded-full bg-noir/15" />
              <span className="size-2.5 rounded-full bg-signal" />
            </span>
            <span className="truncate rounded-t-md border border-b-0 border-noir/10 bg-paper-deep px-3 py-1 font-mono text-[0.7rem] text-noir/70 sm:text-xs">
              {site.name}_Portfolio.ai @ 100% (CMYK/Preview)
            </span>
          </div>
          <button
            type="button"
            onClick={leave}
            className="shrink-0 rounded-full border border-noir/15 px-3.5 py-1.5 text-xs font-semibold transition-colors hover:border-noir hover:bg-noir hover:text-paper"
          >
            Skip intro
          </button>
        </motion.div>

        {/* Rulers */}
        <div className="relative flex-1">
          <motion.div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-5 origin-left border-b border-noir/10 bg-[repeating-linear-gradient(90deg,rgba(14,14,14,0.28)_0_1px,transparent_1px_10px)] [mask-image:linear-gradient(to_bottom,black_45%,transparent_46%)]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.15 }}
          />
          <motion.div
            aria-hidden="true"
            className="absolute bottom-0 left-0 top-5 w-5 origin-top border-r border-noir/10 bg-[repeating-linear-gradient(180deg,rgba(14,14,14,0.28)_0_1px,transparent_1px_10px)] [mask-image:linear-gradient(to_right,black_45%,transparent_46%)]"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.2 }}
          />

          <div className="absolute inset-0 flex flex-col items-center justify-center gap-8 px-8 pb-28 pt-10 sm:gap-10">
            {/* Artboard */}
            <div className="relative w-[min(76vw,30rem)]">
              <motion.p
                className="mb-2 font-mono text-[0.68rem] text-noir/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                aria-hidden="true"
              >
                Artboard 01 — Monogram
              </motion.p>
              <motion.div
                className="relative aspect-[4/3] bg-[#fbfaf6] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.35)]"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
              >
                <svg
                  viewBox="0 0 400 300"
                  className="absolute inset-0 size-full"
                  aria-hidden="true"
                >
                  {/* Layout guides */}
                  <g stroke="#00AEEF" strokeWidth="0.6" strokeDasharray="3 4" opacity="0.55">
                    {[100, 200, 300].map((x, i) => (
                      <motion.line
                        key={`v${x}`}
                        x1={x}
                        x2={x}
                        y1="0"
                        y2="300"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8, delay: 0.3 + i * 0.07 }}
                      />
                    ))}
                    {[75, 150, 225].map((y, i) => (
                      <motion.line
                        key={`h${y}`}
                        x1="0"
                        x2="400"
                        y1={y}
                        y2={y}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8, delay: 0.35 + i * 0.07 }}
                      />
                    ))}
                  </g>

                  {/* CMYK inks overprinting */}
                  <motion.g style={{ mixBlendMode: 'multiply', opacity: inkOpacity }}>
                    {CMYK.map((ink, i) => (
                      <motion.circle
                        key={ink.color}
                        cx={ink.cx}
                        cy={ink.cy}
                        r="64"
                        fill={ink.color}
                        style={{ mixBlendMode: 'multiply' }}
                        initial={{ opacity: 0, scale: 0.2, x: ink.from.x, y: ink.from.y }}
                        animate={
                          leaving
                            ? { opacity: 0.85, scale: 1.5, x: 0, y: 0 }
                            : { opacity: 0.85, scale: 1, x: 0, y: 0 }
                        }
                        transition={{
                          type: 'spring',
                          stiffness: 90,
                          damping: 14,
                          delay: leaving ? 0 : 0.35 + i * 0.12,
                        }}
                      />
                    ))}
                  </motion.g>

                  {/* Pen-tool monogram */}
                  <path ref={guidePath} d={G_PATH} fill="none" stroke="none" />
                  <g fill="none" stroke="#0e0e0e" strokeWidth="0.8" opacity="0.6">
                    {HANDLES.map(([x1, y1, x2, y2], i) => (
                      <motion.g
                        key={`${x1}-${y1}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 + i * 0.25 }}
                      >
                        <line x1={x1} y1={y1} x2={x2} y2={y2} />
                        <circle cx={x2} cy={y2} r="3" fill="#0e0e0e" />
                      </motion.g>
                    ))}
                  </g>
                  <motion.path
                    d={G_PATH}
                    fill="none"
                    stroke="#0e0e0e"
                    strokeWidth="18"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ pathLength: draw }}
                  />
                  <motion.path
                    d={G_PATH}
                    fill="none"
                    stroke="#ff4a1c"
                    strokeWidth="18"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ opacity: fillOpacity }}
                  />
                  {ANCHORS.map(([x, y], i) => (
                    <motion.rect
                      key={`${x}-${y}`}
                      x={x - 4.5}
                      y={y - 4.5}
                      width="9"
                      height="9"
                      fill="#fbfaf6"
                      stroke="#00AEEF"
                      strokeWidth="1.6"
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        delay: 0.7 + i * 0.18,
                        type: 'spring',
                        stiffness: 400,
                        damping: 18,
                      }}
                      style={{ transformOrigin: `${x}px ${y}px` }}
                    />
                  ))}

                  {/* Pen nib that follows the drawing tip */}
                  <motion.g style={{ x: penX, y: penY, opacity: penOpacity }}>
                    <g transform="translate(4 -30) rotate(18)">
                      <path d="M0 0 L9 22 L0 30 L-9 22 Z" fill="#0e0e0e" />
                      <path d="M0 30 L0 18" stroke="#fbfaf6" strokeWidth="1.4" />
                      <circle cx="0" cy="17" r="2" fill="#fbfaf6" />
                      <rect x="-6" y="-8" width="12" height="9" rx="1.5" fill="#0e0e0e" />
                    </g>
                  </motion.g>
                </svg>

                {/* Crop marks */}
                {(
                  [
                    '-left-4 -top-4',
                    '-right-4 -top-4 rotate-90',
                    '-bottom-4 -right-4 rotate-180',
                    '-bottom-4 -left-4 -rotate-90',
                  ] as const
                ).map((pos, i) => (
                  <motion.svg
                    key={pos}
                    viewBox="0 0 16 16"
                    className={`absolute size-4 text-noir ${pos}`}
                    aria-hidden="true"
                    initial={{ opacity: 0, scale: 1.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.25 + i * 0.06 }}
                  >
                    <path
                      d="M16 12 V0 M12 16 H0"
                      stroke="currentColor"
                      strokeWidth="1"
                      fill="none"
                    />
                  </motion.svg>
                ))}
              </motion.div>
            </div>

            {/* Wordmark */}
            <div className="flex items-center gap-2 overflow-hidden font-display text-[clamp(2.2rem,7vw,4.5rem)] font-extrabold leading-none tracking-[-0.05em]">
              <span className="flex overflow-hidden pb-[0.08em]" aria-hidden="true">
                {site.name.split('').map((char, i) => (
                  <motion.span
                    key={`${char}-${i}`}
                    className="inline-block"
                    initial={{ y: '110%', rotate: 8 }}
                    animate={{ y: '0%', rotate: 0 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.9 + i * 0.05 }}
                  >
                    {char}
                  </motion.span>
                ))}
              </span>
              <motion.span
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 180, damping: 12, delay: 1.35 }}
                className="text-signal"
                aria-hidden="true"
              >
                <Asterisk className="size-[0.55em]" />
              </motion.span>
            </div>
          </div>

          {/* HUD: status + counter */}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-6 pb-6 sm:px-10 sm:pb-8">
            <div className="min-w-0 pb-2">
              <div className="mb-3 flex gap-1.5" aria-hidden="true">
                {['#00AEEF', '#EC008C', '#FFE600', '#0e0e0e', '#ff4a1c'].map((c, i) => (
                  <motion.span
                    key={c}
                    className="block size-4 sm:size-5"
                    style={{ backgroundColor: c }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.5 + i * 0.07 }}
                  />
                ))}
              </div>
              <div className="h-5 overflow-hidden whitespace-nowrap font-mono text-[0.65rem] text-noir/60 sm:text-xs">
                <motion.p
                  key={stage}
                  initial={{ y: '100%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  {STAGES[stage]}
                </motion.p>
              </div>
            </div>
            <p
              className="font-display text-[clamp(2.75rem,11vw,8.5rem)] font-extrabold leading-[0.8] tracking-[-0.06em] tabular-nums"
              aria-hidden="true"
            >
              <motion.span>{counter}</motion.span>
              <span className="text-signal">%</span>
            </p>
          </div>

          <motion.div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1 origin-left bg-noir"
            style={{ scaleX: progress }}
          />
        </div>
      </motion.div>
    </div>
  );
}
