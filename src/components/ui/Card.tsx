import { Card as AntCard, type CardProps as AntCardProps } from 'antd';

import { cn } from '@/lib/utils';

export interface CardProps extends AntCardProps {
  padded?: boolean;
}

export function Card({ className, padded = true, styles, ...props }: CardProps) {
  const resolvedStyles: AntCardProps['styles'] =
    typeof styles === 'function'
      ? (info) => {
          const base = styles(info) ?? {};
          return {
            ...base,
            body: {
              ...(padded ? {} : { padding: 0 }),
              ...base.body,
            },
          };
        }
      : {
          ...styles,
          body: {
            ...(padded ? {} : { padding: 0 }),
            ...styles?.body,
          },
        };

  return (
    <AntCard
      className={cn(
        'border border-[var(--color-border)] bg-[var(--color-bg-surface)] shadow-[var(--shadow-xs)]',
        className,
      )}
      styles={resolvedStyles}
      {...props}
    />
  );
}
