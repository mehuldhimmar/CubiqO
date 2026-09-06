import { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import BootSplash from 'react-native-bootsplash';
import { useGame, type LevelCompleteInfo } from './src/hooks/useGame';
import { useSettings } from './src/hooks/useSettings';
import { HomeScreen } from './src/ui/screens/HomeScreen';
import { GameScreen } from './src/ui/screens/GameScreen';
import { LevelCompleteScreen } from './src/ui/screens/LevelCompleteScreen';
import { GameOverScreen } from './src/ui/screens/GameOverScreen';
import { SettingsScreen } from './src/ui/screens/SettingsScreen';
import { SplashScreen } from './src/ui/screens/SplashScreen';
import { isAllowedFrom, type Screen } from './src/ui/navigation/AppNavigation';
import { colors } from './src/ui/theme';

function App() {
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
  const { settings, updateSettings } = useSettings();

  const [screen, setScreen] = useState<Screen>('loading');
  const [completeInfo, setCompleteInfo] = useState<LevelCompleteInfo | null>(null);

  const navigate = (target: Screen) => {
    setScreen(current => (isAllowedFrom(current, target) ? target : current));
  };

  const handleLevelComplete = (info: LevelCompleteInfo) => {
    setCompleteInfo(info);
    navigate('levelComplete');
  };

  useEffect(() => {
    if (ready && screen === 'loading') {
      setScreen('home');
    }
  }, [ready, screen]);

  useEffect(() => {
    if (game && game.status === 'gameOver') {
      setScreen('gameOver');
    }
  }, [game]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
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
          <View style={styles.center}>
            <ActivityIndicator color={colors.accent} size="large" />
          </View>
        ) : null}

        {screen === 'levelComplete' && completeInfo ? (
          <LevelCompleteScreen
            info={completeInfo}
            onNextLevel={() => {
              setCompleteInfo(null);
              navigate('game');
            }}
            onHome={() => {
              setCompleteInfo(null);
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
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});

export default App;