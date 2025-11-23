import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ActivityIndicator 
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Signup'>;

export default function SignupScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

const handleSignup = async () => {
  if (!email || !password || !confirmPassword) {
    Alert.alert('Error', 'Please fill in all fields');
    return;
  }

  if (password !== confirmPassword) {
    Alert.alert('Error', 'Passwords do not match');
    return;
  }

  if (password.length < 6) {
    Alert.alert('Error', 'Password must be at least 6 characters');
    return;
  }

  setLoading(true);
  try {
    await createUserWithEmailAndPassword(auth, email, password);
    // Go directly to SetupAccount after signup
    navigation.reset({
      index: 0,
      routes: [{ name: 'SetupAccount' }],
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    let errorMessage = 'Failed to create account';
    
    if (error.code === 'auth/email-already-in-use') {
      errorMessage = 'This email is already registered';
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = 'Invalid email address';
    } else if (error.code === 'auth/weak-password') {
      errorMessage = 'Password is too weak';
    }
    
    Alert.alert('Signup Failed', errorMessage);
  } finally {
    setLoading(false);
  }
};
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.backButton}>← Back to Login</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Create Account</Text>

      <TextInput 
        placeholder="Email" 
        style={styles.input} 
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      
      <TextInput 
        placeholder="Password (min 6 characters)" 
        secureTextEntry 
        style={styles.input} 
        value={password}
        onChangeText={setPassword}
      />

      <TextInput 
        placeholder="Confirm Password" 
        secureTextEntry 
        style={styles.input} 
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleSignup}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign Up</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    padding: 25,
    backgroundColor: '#fff'
  },
  backButton: {
    fontSize: 16,
    color: '#007AFF',
    marginBottom: 20
  },
  title: { 
    fontSize: 32, 
    fontWeight: '700', 
    textAlign: 'center', 
    marginBottom: 40 
  },
  input: {
    borderWidth: 1, 
    borderColor: '#ddd', 
    padding: 15, 
    borderRadius: 8, 
    marginBottom: 15,
    fontSize: 16
  },
  button: {
    backgroundColor: '#34C759', 
    padding: 15, 
    borderRadius: 8, 
    marginTop: 10
  },
  buttonText: { 
    color: '#fff', 
    fontSize: 18, 
    textAlign: 'center',
    fontWeight: '600'
  }
});