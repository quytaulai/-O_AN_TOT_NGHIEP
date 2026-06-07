import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import HomeownerNavigator from './HomeownerNavigator';
import WorkerNavigator from './WorkerNavigator';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { isAuthenticated, role } = useAuth();
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : role === 'homeowner' ? (
          <Stack.Screen name="HomeownerApp" component={HomeownerNavigator} />
        ) : (
          <Stack.Screen name="WorkerApp" component={WorkerNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
