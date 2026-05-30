import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootTabs } from './src/navigation/RootTabs';
import { ActionsProvider } from './src/data/ActionsContext';
import { appStore } from './src/app/createAppStore';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <Provider store={appStore}>
      <SafeAreaProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <ActionsProvider>
          <NavigationContainer>
            <RootTabs />
          </NavigationContainer>
        </ActionsProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
