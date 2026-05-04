import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootTabs } from './src/navigation/RootTabs';
import { ActionsProvider } from './src/data/ActionsContext';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ActionsProvider>
        <NavigationContainer>
          <RootTabs />
        </NavigationContainer>
      </ActionsProvider>
    </SafeAreaProvider>
  );
}

export default App;
