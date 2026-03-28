import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeStackParamList } from '../types';
import HomeScreen from '../screens/notes/HomeScreen';
import CreateNoteScreen from '../screens/notes/CreateNoteScreen';

const Stack = createStackNavigator<HomeStackParamList>();

const HomeNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen name="HomeScreen" component={HomeScreen} />
            <Stack.Screen name="CreateNote" component={CreateNoteScreen} />
        </Stack.Navigator>
    );
};

export default HomeNavigator;