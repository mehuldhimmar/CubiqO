import { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import BootSplash from 'react-native-bootsplash';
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
import { isAllowedFrom, type Screen } from './src/ui/navigation/AppNavigation';
import { ThemeProvider, useTheme } from './src/ui/theme';
import { isMilestoneLevel, getMilestoneData, type MilestoneData } from './src/engine/milestones';

function App() {
  const { settings, updateSettings } = useSettings();
  return (
    <ThemeProvider theme={settings.theme}>
      <AppNavigator settings={settings} updateSettings={updateSettings} />
    </ThemeProvider>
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
    place,
    selectBlock,
    resetToHome,
  } = useGame();

  const [screen, setScreen] = useState<Screen>('loading');
  const [completeInfo, setCompleteInfo] = useState<LevelCompleteInfo | null>(null);
  const [milestoneData, setMilestoneData] = useState<MilestoneData | null>(null);

  const navigate = (target: Screen) => {
    setScreen(current => (isAllowedFrom(current, target) ? target : current));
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
    <SafeAreaProvider>
      <StatusBar
        barStyle={settings.theme === 'dark' ? 'light-content' : 'dark-content'}
      />
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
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
            onHome={() => {
              resetToHome();
              navigate('home');
            }}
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
            onPlayAgain={() => {
              startNewGame();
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
          />
        ) : null}
      </SafeAreaView>
    </SafeAreaProvider>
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