import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import GestureNavigator from './src/navigator/GestureNavigator';
import GestureNavigatorV2 from './src/navigator/GestureNavigatorV2';
import VersionToggle from './src/components/VersionToggle';
import { BG_STAGE } from './src/constants/tokens';

export default function App() {
  const [version, setVersion] = useState<'v1' | 'v2'>('v1');

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <View style={[styles.root, { backgroundColor: BG_STAGE }]}>
          <StatusBar style="light" />

          {/* Navigator — full screen */}
          {version === 'v1' ? <GestureNavigator /> : <GestureNavigatorV2 />}

          {/* Version toggle — sibling of navigator, receives touches first (higher z) */}
          <VersionToggle version={version} onSwitch={() => setVersion(v => v === 'v1' ? 'v2' : 'v1')} />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
});
