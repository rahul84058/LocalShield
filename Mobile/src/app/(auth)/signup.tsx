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
  ScrollView,
  TouchableWithoutFeedback,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { Feather, FontAwesome } from '@expo/vector-icons';

export default function SignupScreen() {
  const router = useRouter();
  const { login, register, googleLogin } = useAuth();
  
  const [role, setRole] = useState<'resident' | 'authority'>('resident');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [documentUploaded, setDocumentUploaded] = useState(false);

  const handleSignup = async () => {
    if (!name || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (role === 'authority' && !documentUploaded) {
      setError('Please upload a valid authority document before signing up.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const backendRole = role === 'authority' ? 'Verified Local Authority' : 'Resident';
      await register(name, email, password, backendRole);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
      console.error('Signup error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    if (role === 'authority' && !documentUploaded) {
      setError('Please upload a valid authority document before signing up with Google.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const backendRole = role === 'authority' ? 'Verified Local Authority' : 'Resident';
      await googleLogin(backendRole);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Google Auth failed. Please try again.');
      console.error('Google Auth error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadMock = () => {
    setDocumentUploaded(true);
    alert('Document uploaded successfully (Mock)');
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
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
          <View style={styles.handleBar} />
          
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join your neighborhood today</Text>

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

          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter full name"
            placeholderTextColor="#9ca3af"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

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
            placeholder="Create password"
            placeholderTextColor="#9ca3af"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {role === 'authority' && (
            <>
              <Text style={styles.label}>Authority Verification Document</Text>
              <TouchableOpacity style={styles.uploadBtn} onPress={handleUploadMock}>
                <Feather name={documentUploaded ? "check-circle" : "upload-cloud"} size={20} color="#2F7A63" />
                <Text style={styles.uploadBtnText}>{documentUploaded ? "Document Uploaded" : "Upload valid doc to verify"}</Text>
              </TouchableOpacity>
              <Text style={styles.helpText}>Please upload a clear picture of your official ID or badge.</Text>
            </>
          )}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity 
            style={[styles.btnPrimary, isLoading && styles.btnPrimaryDisabled]} 
            onPress={handleSignup}
            disabled={isLoading}
          >
            <Text style={styles.btnPrimaryText}>{isLoading ? 'Signing Up...' : 'Sign Up'}</Text>
          </TouchableOpacity>

          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity 
            style={[styles.btnGoogle, isLoading && styles.btnPrimaryDisabled]} 
            onPress={handleGoogleSignup}
            disabled={isLoading}
          >
            <FontAwesome name="google" size={18} color="#16233A" style={{ marginRight: 10 }} />
            <Text style={styles.btnGoogleText}>Continue with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toggleAuthBtn}
            onPress={() => router.replace('/(auth)/login')}
          >
            <Text style={styles.toggleAuthText}>Already have an account? Sign in</Text>
          </TouchableOpacity>
        </ScrollView>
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
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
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
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(47, 122, 99, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(47, 122, 99, 0.3)',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  uploadBtnText: {
    color: '#2F7A63',
    fontWeight: '600',
    fontSize: 14,
  },
  helpText: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 6,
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
