import React from 'react';
import { cn } from '@/lib/utils';

export type GradientBackgroundVariant = 'violet' | 'indigo';

const CHECKS_OVERLAY =
  'linear-gradient(to right, rgba(46, 16, 101, 0.035) 1px, transparent 1px) 0 0 / 64px 64px, ' +
  'linear-gradient(to bottom, rgba(46, 16, 101, 0.035) 1px, transparent 1px) 0 0 / 64px 64px';

const GRADIENT_STYLES: Record<GradientBackgroundVariant, string> = {
  // Primary Pengrow pre-template background (from demo.tsx)
  violet: 'radial-gradient(125% 125% at 50% 90%, #fff 40%, #7c3aed 100%)',
  // Alternate top-anchored indigo variant (from gradient-backgrounds.tsx)
  indigo: 'radial-gradient(125% 125% at 50% 10%, #fff 40%, #6366f1 100%)',
};

export interface GradientBackgroundProps {
  variant?: GradientBackgroundVariant;
  showGrid?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Reusable radial gradient background placed in `components/ui/` following
 * the shadcn component layout. Used for all Pengrow screens up to and
 * including template selection; post-selection screens render their own
 * template background image.
 */
export const GradientBackground: React.FC<GradientBackgroundProps> = ({
  variant = 'violet',
  showGrid = true,
  className,
  children,
}) => (
  <div className={cn('gradient-bg-root', className)}>
    <div
      className="gradient-bg-layer"
      style={{
        background: showGrid
          ? `${CHECKS_OVERLAY}, ${GRADIENT_STYLES[variant]}`
          : GRADIENT_STYLES[variant],
      }}
      aria-hidden="true"
    />
    <div className="gradient-bg-content">{children}</div>
  </div>
);

export const Component = GradientBackground;
export default GradientBackground;
