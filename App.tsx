import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import BootSplash from 'react-native-bootsplash';
import { getBuildNumber } from 'react-native-device-info';
import NetInfo, { useNetInfo } from '@react-native-community/netinfo';
import type { AppSettings } from './src/engine';
import { useGame, type LevelCompleteInfo } from './src/hooks/useGame';
import { useSettings } from './src/hooks/useSettings';
import { HomeScreen } from './src/ui/screens/HomeScreen';
import { GameScreen } from './src/ui/screens/GameScreen';
import { LevelCompleteScreen } from './src/ui/screens/LevelCompleteScreen';
import { MilestoneScreen } from './src/ui/screens/MilestoneScreen';
import { GameOverScreen } from './src/ui/screens/GameOverScreen';
import { SettingsScreen } from './src/ui/screens/SettingsScreen';
import { SplashScreen } from './src/ui/screens/SplashScreen';
import { WebViewScreen, type WebViewPage } from './src/ui/screens/WebViewScreen';
import { ForceUpdateScreen } from './src/ui/screens/ForceUpdateScreen';
import { NoInternetScreen } from './src/ui/screens/NoInternetScreen';
import { isAllowedFrom, type Screen } from './src/ui/navigation/AppNavigation';
import { ThemeProvider, useTheme } from './src/ui/theme';
import { ExitConfirmModal } from './src/ui/components/ExitConfirmModal';
import { isMilestoneLevel, getMilestoneData, type MilestoneData } from './src/engine/milestones';
import { initializeAds } from './src/ads/admob';
import { getStoreUrl, getUpdateCheck, initRemoteConfig, type UpdateCheckResult } from './src/config/remoteConfig';

function App() {
  const { settings, updateSettings } = useSettings();
  const netInfo = useNetInfo();
  const [updateCheck, setUpdateCheck] = useState<UpdateCheckResult | null>(null);
  const [updateCheckDone, setUpdateCheckDone] = useState(false);
  const checkedUpdateRef = useRef(false);
  const isOffline = netInfo.isConnected === false || netInfo.isInternetReachable === false;

  useEffect(() => {
    initializeAds().catch(() => {
      // Ads are non-critical; keep app usable if initialization fails.
    });
  }, []);

  useEffect(() => {
    if (isOffline || (updateCheckDone && updateCheck?.needsUpdate)) {
      BootSplash.hide({ fade: true }).catch(() => {});
    }
  }, [isOffline, updateCheckDone, updateCheck]);

  useEffect(() => {
    if (isOffline || checkedUpdateRef.current) {
      return;
    }
    checkedUpdateRef.current = true;
    let mounted = true;
    const run = async () => {
      try {
        await initRemoteConfig();
        const result = getUpdateCheck(Number(getBuildNumber()));
        if (mounted) {
          setUpdateCheck(result);
        }
      } catch (e) {
        // Fail open: don't block the app if remote config is unavailable.
        console.warn('Remote config update check failed', e);
      } finally {
        if (mounted) {
          setUpdateCheckDone(true);
        }
      }
    };
    run().catch(() => {});
    return () => {
      mounted = false;
    };
  }, [isOffline]);

  return (
    <SafeAreaProvider>
      <ThemeProvider theme={settings.theme}>
        <AppRoot
          settings={settings}
          updateSettings={updateSettings}
          isOffline={isOffline}
          updateCheckDone={updateCheckDone}
          updateCheck={updateCheck}
        />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function AppRoot({
  settings,
  updateSettings,
  isOffline,
  updateCheckDone,
  updateCheck,
}: {
  settings: ReturnType<typeof useSettings>['settings'];
  updateSettings: (patch: Partial<AppSettings>) => void;
  isOffline: boolean;
  updateCheckDone: boolean;
  updateCheck: UpdateCheckResult | null;
}) {
  const theme = useTheme();
  return (
    <>
      <StatusBar
        barStyle={settings.theme === 'dark' ? 'light-content' : 'dark-content'}
      />
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        {isOffline ? (
          <NoInternetScreen
            onRetry={() => {
              NetInfo.refresh().catch(() => {});
            }}
          />
        ) : updateCheckDone && updateCheck?.needsUpdate ? (
          <ForceUpdateScreen
            latestVersionName={updateCheck.latestVersionName}
            storeUrl={getStoreUrl()}
          />
        ) : (
          <AppNavigator settings={settings} updateSettings={updateSettings} />
        )}
      </SafeAreaView>
    </>
  );
}

function AppNavigator({
  settings,
  updateSettings,
}: {
  settings: ReturnType<typeof useSettings>['settings'];
  updateSettings: (patch: Partial<AppSettings>) => void;
}) {
  const theme = useTheme();
  const {
    game,
    bestScore,
    levelProgress,
    hasSavedGame,
    ready,
    selectedIndex,
    startNewGame,
    continueGame,
    retryLevel,
    place,
    selectBlock,
    resetToHome,
  } = useGame();

  const [screen, setScreen] = useState<Screen>('loading');
  const [completeInfo, setCompleteInfo] = useState<LevelCompleteInfo | null>(null);
  const [milestoneData, setMilestoneData] = useState<MilestoneData | null>(null);
  const [webViewPage, setWebViewPage] = useState<WebViewPage>('privacy');
  const [showExitModal, setShowExitModal] = useState(false);

  const navigate = (target: Screen) => {
    setScreen(current => (isAllowedFrom(current, target) ? target : current));
  };

  // Android hardware back button
  useEffect(() => {
    const backAction = () => {
      switch (screen) {
        case 'home':
          setShowExitModal(true);
          return true; // consumed — prevent default exit
        case 'settings':
          navigate('home');
          return true;
        case 'webview':
          navigate('settings');
          return true;
        case 'game':
          resetToHome();
          navigate('home');
          return true;
        case 'gameOver':
          navigate('home');
          return true;
        case 'levelComplete':
          navigate('home');
          return true;
        case 'milestone':
          navigate('home');
          return true;
        default:
          return false;
      }
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => sub.remove();
  }, [screen, resetToHome]);

  const handleOpenWebView = (page: WebViewPage) => {
    setWebViewPage(page);
    navigate('webview');
  };

  const handleLevelComplete = (info: LevelCompleteInfo) => {
    setCompleteInfo(info);
    navigate('levelComplete');
  };

  // Called when the player taps "Next Level" on LevelCompleteScreen.
  // If the level they just finished is a milestone, show the milestone reveal first.
  const handleNextLevel = () => {
    if (completeInfo && isMilestoneLevel(completeInfo.completedLevel)) {
      setMilestoneData(getMilestoneData(completeInfo.completedLevel));
      setCompleteInfo(null);
      navigate('milestone');
    } else {
      setCompleteInfo(null);
      navigate('game');
    }
  };

  useEffect(() => {
    if (game && game.status === 'gameOver') {
      setScreen('gameOver');
    }
  }, [game]);

  return (
    <View style={[styles.safeArea, { backgroundColor: theme.background }]}>
      {screen === 'loading' ? (
          <SplashScreen
            ready={ready}
            onComplete={() => {
              BootSplash.hide({ fade: true });
              setScreen('home');
            }}
          />
        ) : null}

        {screen === 'home' ? (
          <HomeScreen
            bestScore={bestScore}
            level={levelProgress}
            hasSavedGame={hasSavedGame}
            onPlay={() => {
              startNewGame();
              navigate('game');
            }}
            onContinue={() => {
              continueGame().catch(() => {});
              navigate('game');
            }}
            onSettings={() => navigate('settings')}
          />
        ) : null}

        {screen === 'game' && game ? (
          <GameScreen
            game={game}
            selectedIndex={selectedIndex}
            selectBlock={selectBlock}
            place={place}
            onLevelComplete={handleLevelComplete}
          />
        ) : screen === 'game' ? (
          <View style={[styles.center, { backgroundColor: theme.background }]}>
            <ActivityIndicator color={theme.accent} size="large" />
          </View>
        ) : null}

        {screen === 'levelComplete' && completeInfo ? (
          <LevelCompleteScreen
            info={completeInfo}
            onNextLevel={handleNextLevel}
            onHome={() => {
              setCompleteInfo(null);
              navigate('home');
            }}
          />
        ) : null}

        {screen === 'milestone' && milestoneData ? (
          <MilestoneScreen
            data={milestoneData}
            onContinue={() => {
              setMilestoneData(null);
              navigate('game');
            }}
            onHome={() => {
              setMilestoneData(null);
              navigate('home');
            }}
          />
        ) : null}

        {screen === 'gameOver' && game ? (
          <GameOverScreen
            game={game}
            onRetryLevel={() => {
              retryLevel();
              navigate('game');
            }}
            onHome={() => navigate('home')}
          />
        ) : null}

        {screen === 'settings' ? (
          <SettingsScreen
            settings={settings}
            updateSettings={updateSettings}
            onBack={() => navigate('home')}
            onOpenWebView={handleOpenWebView}
          />
        ) : null}

        {screen === 'webview' ? (
          <WebViewScreen
            page={webViewPage}
            onBack={() => navigate('settings')}
          />
        ) : null}

        <ExitConfirmModal
          visible={showExitModal}
          onCancel={() => setShowExitModal(false)}
        />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default App;