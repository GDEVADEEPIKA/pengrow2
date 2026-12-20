import React from 'react';
import { cn } from '@/lib/utils';

export type StardustButtonVariant = 'primary' | 'outlined' | 'danger';

export interface StardustButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: StardustButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
  showSparkle?: boolean;
  children: React.ReactNode;
}

/**
 * Reusable pearl / stardust glossy glass-pill button in `components/ui/`,
 * preserving Pengrow's existing color palette across `primary` (violet),
 * `outlined` (lavender border), and `danger` (red Sign Out) variants.
 * Applied to pre-template screens: Auth, Welcome, and HMI setup flow.
 */
export const StardustButton: React.FC<StardustButtonProps> = ({
  variant = 'primary',
  loading = false,
  fullWidth = true,
  showSparkle = false,
  disabled,
  className,
  type = 'button',
  children,
  ...props
}) => {
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={cn(
        'pearl-btn',
        `pearl-btn--${variant}`,
        fullWidth && 'pearl-btn--full',
        className
      )}
      {...props}
    >
      <span className="pearl-btn__wrap">
        {loading ? (
          <span className="auth-btn-spinner" aria-label="Loading" />
        ) : (
          <span className="pearl-btn__label">
            {showSparkle && (
              <>
                <span className="pearl-btn__sparkle pearl-btn__sparkle--idle" aria-hidden="true">
                  ✧
                </span>
                <span className="pearl-btn__sparkle pearl-btn__sparkle--hover" aria-hidden="true">
                  ✦
                </span>
              </>
            )}
            {children}
          </span>
        )}
      </span>
    </button>
  );
};

export default StardustButton;
