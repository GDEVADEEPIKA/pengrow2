import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { RoboWorkzBackground } from '../components/RoboWorkzBackground';
import { PenguinLogo } from '../components/PenguinLogo';
import { StardustButton } from '@/components/ui/stardust-button';

const ROBOT_MODES = [
  'Restaurant Mode',
  'Event Mode',
  'Hospital Mode',
  'Jewellery Store Mode',
] as const;

interface WelcomeScreenProps {
  userName: string;
  onContinue: () => void;
  onLogout: () => void;
}

/**
 * Port of WelcomeScreen in MainActivity.kt (lines 936-1087):
 * - Penguin logo + "Welcome, {userName}!"
 * - "Select Mode" with 4 uniform cards (2x2 responsive grid on tablet/landscape)
 * - Selecting Restaurant Mode launches the HMI dashboard
 * - Other modes show "{mode} is not ready yet"
 * - Sign Out button returns to AuthScreen
 */
export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  userName,
  onContinue,
  onLogout,
}) => {
  const [selected, setSelected] = useState<string>(ROBOT_MODES[0]);
  const [notReadyMessage, setNotReadyMessage] = useState<string | null>(null);

  const handleSelectMode = (mode: string) => {
    setSelected(mode);
    if (mode === 'Restaurant Mode') {
      setNotReadyMessage(null);
      onContinue();
    } else {
      setNotReadyMessage(`${mode} is not ready yet`);
    }
  };

  return (
    <RoboWorkzBackground>
      <div className="welcome-scroll">
        <div className="welcome-inner">
          <PenguinLogo />

          <h1 className="welcome-title">
            Welcome, <span className="welcome-title-name">{userName}</span>!
          </h1>

          <p className="welcome-section-label">Select Mode</p>

          <div className="mode-grid">
            {ROBOT_MODES.map((mode) => {
              const isSelected = mode === selected;
              return (
                <button
                  key={mode}
                  type="button"
                  className={`mode-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelectMode(mode)}
                  aria-pressed={isSelected}
                >
                  <span className="mode-card-label">{mode}</span>
                  <span className="mode-card-check" aria-hidden="true">
                    {isSelected && (
                      <span className="mode-check-orb">
                        <Check size={15} strokeWidth={3} color="#FFFFFF" />
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {notReadyMessage && (
            <p className="welcome-not-ready" role="status">
              {notReadyMessage}
            </p>
          )}

          <StardustButton
            variant="danger"
            className="welcome-signout-stardust"
            onClick={onLogout}
          >
            Sign Out
          </StardustButton>
        </div>
      </div>
    </RoboWorkzBackground>
  );
};
