import React, { useEffect, useState } from 'react';
import { VideoIntroScreen } from './screens/VideoIntroScreen';
import { AuthScreen } from './screens/AuthScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { HmiScreen } from './screens/HmiScreen';
import { firebaseAuth } from './mocks/firebaseAuth';
import { initMockHardwareBridge, ToastProvider } from './mocks/androidApis';

type Screen = 'videoIntro' | 'auth' | 'welcome' | 'hmi';

const SCREEN_HASH: Record<Screen, string> = {
  videoIntro: '#intro',
  auth: '#auth',
  welcome: '#welcome',
  hmi: '#hmi',
};

function parseInitialScreen(): Screen {
  const hash = window.location.hash.toLowerCase();
  if (hash === '#auth') return 'auth';
  if (hash === '#welcome') return 'welcome';
  if (hash === '#hmi') return 'hmi';
  return 'videoIntro';
}

export const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(parseInitialScreen);
  const [userName, setUserName] = useState<string>(() => {
    return firebaseAuth.currentUser?.displayName || 'User';
  });

  useEffect(() => {
    initMockHardwareBridge();
  }, []);

  // Keep URL hash synced for easy direct jumping in Chrome DevTools during UI testing
  useEffect(() => {
    const nextHash = SCREEN_HASH[currentScreen];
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
  }, [currentScreen]);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentScreen(parseInitialScreen());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <ToastProvider>
      <div key={currentScreen} className="screen-layer">
        {currentScreen === 'videoIntro' && (
          <VideoIntroScreen onVideoFinished={() => setCurrentScreen('auth')} />
        )}

        {currentScreen === 'auth' && (
          <AuthScreen
            onAuthSuccess={(name) => {
              setUserName(name.trim() || 'User');
              setCurrentScreen('welcome');
            }}
          />
        )}

        {currentScreen === 'welcome' && (
          <WelcomeScreen
            userName={userName}
            onContinue={() => setCurrentScreen('hmi')}
            onLogout={() => {
              firebaseAuth.signOut();
              setCurrentScreen('auth');
            }}
          />
        )}

        {currentScreen === 'hmi' && (
          <HmiScreen onExit={() => setCurrentScreen('welcome')} />
        )}
      </div>
    </ToastProvider>
  );
};

export default App;
