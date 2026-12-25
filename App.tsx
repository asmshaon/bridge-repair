// Each weight comes from its own folder, so the app holds only these three
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { ReemKufi_600SemiBold } from '@expo-google-fonts/reem-kufi/600SemiBold';
import { GameApp } from './src/shared';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { config } from './src/config';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [loaded, failed] = useFonts({ Figtree_400Regular, Figtree_700Bold, ReemKufi_600SemiBold });
  // If a font fails, the phone's own font is used
  if (!loaded && !failed) return null;
  return (
    <>
      <StatusBar hidden />
      <GameApp config={config} onReady={() => { SplashScreen.hideAsync().catch(() => {}); }} />
    </>
  );
}
