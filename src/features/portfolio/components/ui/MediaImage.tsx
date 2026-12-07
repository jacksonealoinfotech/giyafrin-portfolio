import { motion } from 'motion/react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import type { MediaAsset } from '../../types/portfolio.types';
import { EASE, EASE_IN_OUT } from './motion';

interface MediaImageProps {
  image: MediaAsset;
  className?: string;
  imgClassName?: string;
  /** Eager-load above-the-fold images (e.g. hero, project cover). */
  priority?: boolean;
  /** Wipe the image in with a clip-path mask when scrolled into view. */
  reveal?: boolean;
  /** Force an aspect ratio (object-cover). Defaults to the image's intrinsic ratio. */
  aspect?: string;
}

/**
 * Responsive, lazy-loaded image with reserved space (no layout shift),
 * a soft placeholder and an optional mask reveal.
 */
export function MediaImage({
  image,
  className,
  imgClassName,
  priority = false,
  reveal = false,
  aspect,
}: MediaImageProps) {
  const [loaded, setLoaded] = useState(false);

  const wrapperStyle = { aspectRatio: aspect ?? `${image.width} / ${image.height}` };

  const img = (
    <img
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      onLoad={() => {
        setLoaded(true);
      }}
      ref={(node) => {
        // Cached images may finish before React attaches onLoad.
        if (node?.complete) setLoaded(true);
      }}
      className={cn(
        'size-full object-cover transition-[opacity,transform] duration-[1200ms] ease-[var(--ease-out-expo)]',
        loaded ? 'opacity-100' : 'opacity-0',
        imgClassName,
      )}
    />
  );

  if (!reveal) {
    return (
      <div className={cn('relative overflow-hidden bg-paper-deep', className)} style={wrapperStyle}>
        {img}
      </div>
    );
  }

  /*
   * Reveal: an accent block sweeps across, the image is unmasked behind it
   * and settles from a slight zoom.
   */
  return (
    <motion.div
      className={cn('relative overflow-hidden bg-paper-deep', className)}
      style={wrapperStyle}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
    >
      <motion.div
        className="size-full"
        variants={{
          hidden: { clipPath: 'inset(0% 100% 0% 0%)', scale: 1.18 },
          visible: {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            transition: {
              clipPath: { duration: 0.9, ease: EASE, delay: 0.38 },
              scale: { duration: 1.6, ease: EASE, delay: 0.38 },
            },
          },
        }}
      >
        {img}
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-signal"
        variants={{
          hidden: { x: '-101%' },
          visible: {
            x: ['-101%', '0%', '0%', '101%'],
            transition: { duration: 1.25, times: [0, 0.38, 0.48, 1], ease: EASE_IN_OUT },
          },
        }}
      />
    </motion.div>
  );
}
