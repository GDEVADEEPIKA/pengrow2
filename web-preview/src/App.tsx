import React, { useCallback, useEffect, useState } from 'react';
import { VideoIntroScreen } from './screens/VideoIntroScreen';
import { AuthScreen } from './screens/AuthScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { HmiScreen, type HmiRoute } from './screens/HmiScreen';
import { firebaseAuth } from './mocks/firebaseAuth';
import { initMockHardwareBridge, ToastProvider } from './mocks/androidApis';

type Screen = 'videoIntro' | 'auth' | 'welcome' | 'hmi';

const HMI_ROUTES: HmiRoute[] = [
  'details',
  'media',
  'review',
  'submitted',
  'templates',
  'template1',
  'template2',
  'template3',
  'template4',
  'template5',
  'template6',
  'dashboard',
];

function parseHashRoute(): { screen: Screen; hmiRoute: HmiRoute } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (raw === 'auth') return { screen: 'auth', hmiRoute: 'details' };
  if (raw === 'welcome' || raw === 'modes') return { screen: 'welcome', hmiRoute: 'details' };
  if (raw === 'hmi') return { screen: 'hmi', hmiRoute: 'details' };
  if (raw.startsWith('hmi/')) {
    const sub = raw.slice(4) as HmiRoute;
    if (HMI_ROUTES.includes(sub)) {
      return { screen: 'hmi', hmiRoute: sub };
    }
    return { screen: 'hmi', hmiRoute: 'details' };
  }
  if (HMI_ROUTES.includes(raw as HmiRoute)) {
    return { screen: 'hmi', hmiRoute: raw as HmiRoute };
  }
  return { screen: 'videoIntro', hmiRoute: 'details' };
}

function getHashForRoute(screen: Screen, hmiRoute: HmiRoute): string {
  if (screen === 'videoIntro') return '#intro';
  if (screen === 'auth') return '#auth';
  if (screen === 'welcome') return '#welcome';
  return `#hmi/${hmiRoute}`;
}

export const App: React.FC = () => {
  const [routeState, setRouteState] = useState<{ screen: Screen; hmiRoute: HmiRoute }>(
    parseHashRoute
  );
  const { screen: currentScreen, hmiRoute } = routeState;

  const [userName, setUserName] = useState<string>(() => {
    return firebaseAuth.currentUser?.displayName || 'User';
  });

  useEffect(() => {
    initMockHardwareBridge();
  }, []);

  // Keep URL hash synced for every screen & HMI sub-route
  useEffect(() => {
    const nextHash = getHashForRoute(currentScreen, hmiRoute);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
    // Mirror enableEdgeToEdge dark/light theme-color behavior
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        currentScreen === 'videoIntro' ? '#000000' : '#F6F0FF'
      );
    }
  }, [currentScreen, hmiRoute]);

  useEffect(() => {
    const onHashChange = () => {
      setRouteState(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleHmiRouteChange = useCallback((nextRoute: HmiRoute) => {
    setRouteState((prev) =>
      prev.screen === 'hmi' && prev.hmiRoute === nextRoute
        ? prev
        : { screen: 'hmi', hmiRoute: nextRoute }
    );
  }, []);

  return (
    <ToastProvider>
      <div key={currentScreen} className="screen-layer">
        {currentScreen === 'videoIntro' && (
          <VideoIntroScreen
            onVideoFinished={() =>
              setRouteState({ screen: 'auth', hmiRoute: 'details' })
            }
          />
        )}

        {currentScreen === 'auth' && (
          <AuthScreen
            onAuthSuccess={(name) => {
              setUserName(name.trim() || 'User');
              setRouteState({ screen: 'welcome', hmiRoute: 'details' });
            }}
          />
        )}

        {currentScreen === 'welcome' && (
          <WelcomeScreen
            userName={userName}
            onContinue={() =>
              setRouteState({ screen: 'hmi', hmiRoute: 'details' })
            }
            onLogout={() => {
              firebaseAuth.signOut();
              setRouteState({ screen: 'auth', hmiRoute: 'details' });
            }}
          />
        )}

        {currentScreen === 'hmi' && (
          <HmiScreen
            initialRoute={hmiRoute}
            onRouteChange={handleHmiRouteChange}
            onExit={() =>
              setRouteState({ screen: 'welcome', hmiRoute: 'details' })
            }
          />
        )}
      </div>
    </ToastProvider>
  );
};

export default App;
