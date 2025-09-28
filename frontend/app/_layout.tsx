import { Stack } from 'expo-router';
import React from 'react';
import { StatusBar } from 'react-native';
import { AuthProvider } from '../lib/auth';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar barStyle="dark-content" />
      <Stack
        screenOptions={{
          headerShown: false
        }}
        initialRouteName='index'
      >
        <Stack.Screen name='index' />
        <Stack.Screen name='events' />
        <Stack.Screen name='login' />
      </Stack>
    </AuthProvider>
  );
}
