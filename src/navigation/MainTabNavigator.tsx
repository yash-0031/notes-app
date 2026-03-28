import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabsParamList } from '../types';
import { colors } from '../constants/colors';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import HomeNavigator from './HomeNavigator';
import FavoritesNavigator from './FavoritesNavigator';
import SharedNotesScreen from '../screens/notes/SharedNotesScreen';
import MoreOptionsScreen from '../screens/profile/MoreOptionsScreen';

const AIScreen = () => (
  <View style={styles.aiContainer}>
    <MaterialIcons name="auto-awesome" size={64} color={colors.primary} />
    <Text style={styles.aiText}>AI Features Coming Soon</Text>
    <Text style={styles.aiSubtext}>Get ready for smart note-taking!</Text>
  </View>
);
const Tab = createBottomTabNavigator<MainTabsParamList>();

const MainTabNavigator = () => {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Tab.Navigator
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
          component={AIScreen}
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  aiContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },

  aiText: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },

  aiSubtext: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});

export default MainTabNavigator;