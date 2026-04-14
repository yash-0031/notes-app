import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { MainTabsParamList } from '../types';
import { colors } from '../constants/colors';
import HomeNavigator from './HomeNavigator';
import FavoritesNavigator from './FavoritesNavigator';
import SharedNotesScreen from '../screens/notes/SharedNotesScreen';
import MoreOptionsScreen from '../screens/profile/MoreOptionsScreen';
import AIQueryScreen from '../screens/ai/AIQueryScreen';

const Tab = createBottomTabNavigator<MainTabsParamList>();

const MainTabNavigator = () => {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Tab.Navigator
        id="main-tabs"
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textLight,
          tabBarStyle: {
            backgroundColor: colors.background,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeNavigator}
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="home" size={24} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Favorites"
          component={FavoritesNavigator}
          options={{
            tabBarLabel: 'Favorites',
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="star" size={24} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="AI"
          component={AIQueryScreen}
          options={{
            tabBarLabel: 'AI',
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="auto-awesome" size={24} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Shared"
          component={SharedNotesScreen}
          options={{
            tabBarLabel: 'Shared',
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="share" size={24} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="MoreOptions"
          component={MoreOptionsScreen}
          options={{
            tabBarLabel: 'More',
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="more-horiz" size={24} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </SafeAreaView>
  );
};

const styles = {
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
} as const;

export default MainTabNavigator;
