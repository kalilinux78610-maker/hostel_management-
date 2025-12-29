import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import StudentDashboardScreen from './src/screens/StudentDashboardScreen';
import RectorDashboardScreen from './src/screens/RectorDashboardScreen';
import WardenDashboardScreen from './src/screens/WardenDashboardScreen';
import SecurityDashboardScreen from './src/screens/SecurityDashboardScreen';

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1E3A8A" />
      </View>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  // Role Based Routing
  switch (user.role) {
    case 'student':
      return <StudentDashboardScreen />;
    case 'rector':
      return <RectorDashboardScreen />;
    case 'warden':
      return <WardenDashboardScreen />;
    case 'security':
      return <SecurityDashboardScreen />;
    default:
      return <StudentDashboardScreen />;
  }
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="auto" />
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
