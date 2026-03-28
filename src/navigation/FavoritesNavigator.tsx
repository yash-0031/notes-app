import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { FavoritesStackParamList } from '../types';
import FavoritesScreen from '../screens/notes/FavoritesScreen';
import CreateNoteScreen from '../screens/notes/CreateNoteScreen';

const Stack = createStackNavigator<FavoritesStackParamList>();
const FavoritesNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="FavoritesScreen" component={FavoritesScreen} />
      <Stack.Screen name="CreateNote" component={CreateNoteScreen} />
    </Stack.Navigator>
  );
};

export default FavoritesNavigator;