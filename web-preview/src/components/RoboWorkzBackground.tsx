import React from 'react';
import { GradientBackground } from '@/components/ui/gradient-backgrounds';

interface RoboWorkzBackgroundProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * Shared pre-template background wrapper matching native Android's
 * `RoboWorkzBackground.kt`:
 * `radial-gradient(125% 125% at 50% 90%, #fff 40%, #7c3aed 100%)`
 */
export const RoboWorkzBackground: React.FC<RoboWorkzBackgroundProps> = ({
  children,
  className,
}) => (
  <GradientBackground variant="violet" className={className}>
    {children}
  </GradientBackground>
);
