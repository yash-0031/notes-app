import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { NotesProvider } from './src/context/NotesContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NotesProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </NotesProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
