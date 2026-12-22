import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft } from 'lucide-react';
import { useBackHandler } from '../mocks/androidApis';

interface HmiScreenProps {
  onExit: () => void;
}

type SetupStep = 'details' | 'media' | 'review' | 'submitted' | 'templates';

interface SetupNavigation {
  step: SetupStep | null;
  canAdvance: boolean;
}

function getSetupNavigation(doc: Document): SetupNavigation {
  const headings = Array.from(doc.querySelectorAll('h1, h2'))
    .map((heading) => heading.textContent?.trim().toLowerCase() ?? '');
  const bodyText = doc.body.textContent?.toLowerCase() ?? '';

  let step: SetupStep | null = null;
  if (headings.some((text) => text.includes('restaurant details'))) {
    step = 'details';
  } else if (headings.some((text) => text.includes('restaurant media'))) {
    step = 'media';
  } else if (headings.some((text) => text.includes('review & confirm'))) {
    step = 'review';
  } else if (bodyText.includes('successfully submitted!')) {
    step = 'submitted';
  } else if (
    bodyText.includes('choose your customizable template') ||
    headings.some((text) => text.includes('choose category')) ||
    bodyText.includes('menu builder') ||
    doc.querySelector('.mic-panel') !== null
  ) {
    step = 'templates';
  }

  if (!step || step === 'templates') {
    return { step, canAdvance: false };
  }

  const primaryButton = Array.from(doc.querySelectorAll('button')).find((button) =>
    /^(continue|confirm)\b/i.test(button.textContent?.trim() ?? '')
  );
  if (!primaryButton || primaryButton.disabled) {
    return { step, canAdvance: false };
  }

  if (step === 'details') {
    const requiredFields = Array.from(
      doc.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
        '[required]'
      )
    );
    const requiredFieldsValid =
      requiredFields.length > 0 &&
      requiredFields.every(
        (field) => field.value.trim().length > 0 && field.checkValidity()
      );
    return { step, canAdvance: requiredFieldsValid };
  }

  return { step, canAdvance: true };
}

/**
 * Port of HmiScreen in MainActivity.kt:
 * Loads the existing Roboworkz HMI app directly from app/src/main/assets/hmi
 * via the Vite dev server middleware at /hmi/index.html.
 * Supports Back navigation inside the HMI iframe first, then returns to WelcomeScreen.
 * Hides the floating `< Modes` pill while the user is choosing a template.
 */
export const HmiScreen: React.FC<HmiScreenProps> = ({ onExit }) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [showModesButton, setShowModesButton] = useState(true);
  const [setupNavigation, setSetupNavigation] = useState<SetupNavigation>({
    step: null,
    canAdvance: false,
  });

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'pengrow:modes-visible') {
        setShowModesButton(Boolean(event.data.visible));
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    const frame = iframeRef.current;
    if (!frame) return;

    let observer: MutationObserver | null = null;
    let observedDocument: Document | null = null;
    const connectToHmi = () => {
      observer?.disconnect();
      observedDocument?.removeEventListener('input', updateNavigation, true);
      observedDocument = frame.contentDocument;
      if (!observedDocument?.body) {
        setSetupNavigation({ step: null, canAdvance: false });
        return;
      }

      observer = new MutationObserver(updateNavigation);
      observer.observe(observedDocument.body, {
        attributes: true,
        attributeFilter: ['disabled'],
        childList: true,
        characterData: true,
        subtree: true,
      });
      observedDocument.addEventListener('input', updateNavigation, true);
      updateNavigation();
    };
    function updateNavigation() {
      if (!observedDocument?.body) return;
      const nextNavigation = getSetupNavigation(observedDocument);
      setSetupNavigation((previousNavigation) =>
        previousNavigation.step === nextNavigation.step &&
        previousNavigation.canAdvance === nextNavigation.canAdvance
          ? previousNavigation
          : nextNavigation
      );
    }

    frame.addEventListener('load', connectToHmi);
    connectToHmi();
    return () => {
      frame.removeEventListener('load', connectToHmi);
      observer?.disconnect();
      observedDocument?.removeEventListener('input', updateNavigation, true);
    };
  }, []);

  const handleBack = () => {
    try {
      const win = iframeRef.current?.contentWindow;
      if (win && win.location.pathname.replace(/\/+$/, '') === '/dashboard') {
        win.history.back();
        return;
      }
    } catch {
      // Cross-origin or navigation guard — fall through to exit
    }
    onExit();
  };

  const handleAdvance = () => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;

    const navigation = getSetupNavigation(doc);
    if (!navigation.step || navigation.step === 'templates' || !navigation.canAdvance) {
      return;
    }

    const primaryButton = Array.from(doc.querySelectorAll('button')).find((button) =>
      /^(continue|confirm)\b/i.test(button.textContent?.trim() ?? '')
    );
    primaryButton?.click();
  };

  useBackHandler(true, handleBack);

  return (
    <div className="hmi-screen">
      <iframe
        ref={iframeRef}
        src="/hmi/index.html"
        title="Roboworkz HMI Dashboard"
        className="hmi-iframe"
        allow="autoplay; fullscreen"
      />
      {setupNavigation.step && setupNavigation.step !== 'templates' && (
        <div className="hmi-nav" aria-label="Setup navigation">
          <button
            type="button"
            className="hmi-nav-button hmi-nav-back"
            onClick={handleBack}
            title="Back to mode selection"
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
          <button
            type="button"
            className="hmi-nav-button hmi-nav-next"
            onClick={handleAdvance}
            disabled={!setupNavigation.canAdvance}
            title={
              setupNavigation.canAdvance
                ? 'Continue to the next setup step'
                : 'Complete the required restaurant details to continue'
            }
          >
            <span>Next</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}
      {showModesButton && !setupNavigation.step && (
        <button
          type="button"
          className="hmi-back-fab"
          onClick={handleBack}
          title="Back to mode selection (Esc)"
        >
          <ChevronLeft size={16} />
          <span>Modes</span>
        </button>
      )}
    </div>
  );
};
