import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen 
        name="login" 
        options={{ 
          presentation: 'transparentModal', 
          animation: 'slide_from_bottom',
          contentStyle: { backgroundColor: 'transparent' }
        }} 
      />
      <Stack.Screen 
        name="signup" 
        options={{ 
          presentation: 'transparentModal', 
          animation: 'slide_from_bottom',
          contentStyle: { backgroundColor: 'transparent' }
        }} 
      />
    </Stack>
  );
}
