import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TouchableWithoutFeedback,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { FontAwesome } from '@expo/vector-icons';

export default function LoginScreen() {
  const router = useRouter();
  const { login, googleLogin } = useAuth();
  
  const [role, setRole] = useState<'resident' | 'authority'>('resident');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setIsLoading(true);
    try {
      await googleLogin();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Google Auth failed. Please try again.');
      console.error('Google Auth error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    router.back();
  };

  return (
    <TouchableWithoutFeedback onPress={handleClose}>
      <View style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardContainer}
        >
          <TouchableWithoutFeedback>
            <View style={styles.sheet}>
        <View style={styles.handleBar} />
        
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to your account</Text>

        <View style={styles.rolePicker}>
          <TouchableOpacity
            style={[styles.roleBtn, role === 'resident' && styles.roleBtnActive]}
            onPress={() => setRole('resident')}
          >
            <Text style={[styles.roleBtnText, role === 'resident' && styles.roleBtnTextActive]}>
              Resident
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleBtn, role === 'authority' && styles.roleBtnActive]}
            onPress={() => setRole('authority')}
          >
            <Text style={[styles.roleBtnText, role === 'authority' && styles.roleBtnTextActive]}>
              Authority
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter email"
          placeholderTextColor="#9ca3af"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter password"
          placeholderTextColor="#9ca3af"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={{ alignSelf: 'flex-end', marginTop: 8 }}>
          <Text style={{ color: '#2F7A63', fontSize: 13, fontWeight: '600' }}>Forgot Password?</Text>
        </TouchableOpacity>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity 
          style={[styles.btnPrimary, isLoading && styles.btnPrimaryDisabled]} 
          onPress={handleLogin}
          disabled={isLoading}
        >
          <Text style={styles.btnPrimaryText}>{isLoading ? 'Signing In...' : 'Sign In'}</Text>
        </TouchableOpacity>

        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity 
          style={[styles.btnGoogle, isLoading && styles.btnPrimaryDisabled]} 
          onPress={handleGoogleLogin}
          disabled={isLoading}
        >
          <FontAwesome name="google" size={18} color="#16233A" style={{ marginRight: 10 }} />
          <Text style={styles.btnGoogleText}>Continue with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.toggleAuthBtn}
          onPress={() => router.replace('/(auth)/signup')}
        >
          <Text style={styles.toggleAuthText}>Don't have an account? Sign up</Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  </KeyboardAvoidingView>
</View>
</TouchableWithoutFeedback>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  keyboardContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#F5F1E7',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
  },
  handleBar: {
    width: 40,
    height: 5,
    backgroundColor: '#d1d5db',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#16233A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 24,
  },
  rolePicker: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  roleBtnActive: {
    backgroundColor: 'rgba(47, 122, 99, 0.1)',
    borderColor: '#2F7A63',
  },
  roleBtnText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: 'bold',
  },
  roleBtnTextActive: {
    color: '#2F7A63',
  },
  label: {
    color: '#16233A',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#ffffff',
    color: '#16233A',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#d1d5db',
    fontSize: 15,
  },
  btnPrimary: {
    backgroundColor: '#16233A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  btnPrimaryDisabled: {
    opacity: 0.6,
  },
  btnPrimaryText: {
    color: '#F5F1E7',
    fontSize: 16,
    fontWeight: 'bold',
  },
  toggleAuthBtn: {
    marginTop: 20,
    alignItems: 'center',
  },
  toggleAuthText: {
    color: '#2F7A63',
    fontSize: 14,
    fontWeight: '600',
  },
  errorText: {
    color: '#C7402F',
    marginTop: 12,
    fontSize: 13,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#d1d5db',
  },
  dividerText: {
    marginHorizontal: 12,
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '500',
  },
  btnGoogle: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  btnGoogleText: {
    color: '#16233A',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
