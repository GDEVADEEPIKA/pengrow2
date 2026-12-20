import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

interface ToastMessage {
  id: number;
  text: string;
  duration: number;
}

interface ToastContextValue {
  showToast: (text: string, duration?: 'short' | 'long') => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

/**
 * Browser mock for Android Toast.makeText(...).show()
 */
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const timerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, duration: 'short' | 'long' = 'short') => {
    const ms = duration === 'long' ? 3500 : 2200;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setToast({ id: Date.now(), text, duration: ms });
    timerRef.current = window.setTimeout(() => {
      setToast(null);
      timerRef.current = null;
    }, ms);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div key={toast.id} className="android-toast" role="status" aria-live="polite">
          {toast.text}
        </div>
      )}
    </ToastContext.Provider>
  );
};

export function useToast() {
  return useContext(ToastContext);
}

/**
 * Browser mock for Jetpack Compose BackHandler.
 * Triggers on Escape key press or messages forwarded from the HMI iframe.
 */
export function useBackHandler(enabled: boolean, onBack: () => void) {
  const callbackRef = useRef(onBack);
  callbackRef.current = onBack;

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        callbackRef.current();
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data?.type === 'pengrow:escape') {
        callbackRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('message', handleMessage);
    };
  }, [enabled]);
}

/**
 * Mock hardware/robot communication bridge exposed on window for preview diagnostics.
 */
export interface MockRobotStatus {
  connected: boolean;
  mode: string;
  batteryPercent: number;
  firmware: string;
}

export function initMockHardwareBridge() {
  const status: MockRobotStatus = {
    connected: true,
    mode: 'Restaurant Mode',
    batteryPercent: 87,
    firmware: 'pengrow-sim-1.0',
  };
  (window as unknown as Record<string, unknown>).__PENGROW_MOCK_HARDWARE__ = {
    getStatus: () => ({ ...status }),
    sendCommand: (cmd: string, payload?: unknown) => {
      console.info('[MockHardware]', cmd, payload ?? {});
      return { ok: true, simulated: true, cmd };
    },
  };
}
