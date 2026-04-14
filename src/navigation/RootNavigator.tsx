import React from 'react';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';
import SplashScreen from '../components/SplashScreen';
import { useAuth } from '../context/AuthContext';

const RootNavigator = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <SplashScreen />;
  }

  return user ? <MainTabNavigator /> : <AuthNavigator />;
};

export default RootNavigator;
