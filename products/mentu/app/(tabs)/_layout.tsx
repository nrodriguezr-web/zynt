import { Tabs } from 'expo-router/js-tabs';

import { WelcomeScreen } from '../../features/login';
import { NavBar } from '../../features/nav';

export default function TabsLayout() {
  return (
    <WelcomeScreen>
      <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <NavBar {...props} />}>
        <Tabs.Screen name="index" />
        <Tabs.Screen name="sessions" />
        <Tabs.Screen name="you" />
      </Tabs>
    </WelcomeScreen>
  );
}
