import React from 'react';

interface PenguinLogoProps {
  className?: string;
}

/**
 * Matches SmileyRobotMascot() in MainActivity.kt (lines 351-363):
 * static 96dp circular penguin_logo.png from app/src/main/res/drawable.
 */
export const PenguinLogo: React.FC<PenguinLogoProps> = ({ className = '' }) => (
  <img
    src={`${import.meta.env.BASE_URL}android-res/drawable/penguin_logo.png`}
    alt="Penguin mascot"
    className={`penguin-logo ${className}`}
  />
);
