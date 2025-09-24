import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../context/AuthContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" backgroundColor="#1a365d" />
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: '#1a365d',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="index" 
            options={{ 
              title: 'Login',
              headerShown: false,
            }} 
          />
          <Stack.Screen 
            name="dashboard" 
            options={{ 
              title: 'Dashboard',
              headerLeft: () => null, // Disable back button
            }} 
          />
          <Stack.Screen 
            name="issue-ticket" 
            options={{ title: 'Issue Ticket' }} 
          />
          <Stack.Screen 
            name="scan-ticket" 
            options={{ title: 'Scan Ticket' }} 
          />
          <Stack.Screen 
            name="admin/manage-users" 
            options={{ title: 'Manage Users' }} 
          />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}