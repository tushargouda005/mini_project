import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  Image,
  ActivityIndicator 
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

const handleLogin = async () => {
  if (!email || !password) {
    Alert.alert('Error', 'Please fill in all fields');
    return;
  }

  setLoading(true);
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userId = userCredential.user.uid;

    // Check if user profile exists
    const userDoc = await getDoc(doc(db, 'users', userId));
    
    if (userDoc.exists()) {
      // Profile exists, go to Home
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    } else {
      // No profile, go to SetupAccount
      navigation.reset({
        index: 0,
        routes: [{ name: 'SetupAccount' }],
      });
    }
  } catch (error: any) {
    console.error('Login error:', error);
    let errorMessage = 'Login failed';
    
    if (error.code === 'auth/user-not-found') {
      errorMessage = 'No account found with this email';
    } else if (error.code === 'auth/wrong-password') {
      errorMessage = 'Incorrect password';
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = 'Invalid email address';
    } else if (error.code === 'auth/invalid-credential') {
      errorMessage = 'Invalid email or password';
    }
    
    Alert.alert('Login Failed', errorMessage);
  } finally {
    setLoading(false);
  }
};
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
         
        <Text style={styles.title}>💳 Bank App</Text>
        <Text style={styles.subtitle}>Welcome back! Please login to continue</Text>
      </View>

      <View style={styles.formContainer}>
        <TextInput 
          placeholder="Email" 
          style={styles.input} 
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!loading}
        />
        
        <TextInput 
          placeholder="Password" 
          secureTextEntry 
          style={styles.input} 
          value={password}
          onChangeText={setPassword}
          editable={!loading}
        />

        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => navigation.navigate('Signup')}
          style={styles.signupContainer}
          disabled={loading}
        >
          <Text style={styles.signupText}>
            Don't have an account? <Text style={styles.signupLink}>Sign Up</Text>
          </Text>
        </TouchableOpacity>
      </View>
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
  headerContainer: {
    marginBottom: 40,
    alignItems: 'center'
  },
  title: { 
    fontSize: 36, 
    fontWeight: '700', 
    textAlign: 'center', 
    marginBottom: 10,
    color: '#007AFF'
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center'
  },
  formContainer: {
    width: '100%'
  },
  input: {
    borderWidth: 1, 
    borderColor: '#ddd', 
    padding: 15, 
    borderRadius: 12, 
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#F9F9F9'
  },
  button: {
    backgroundColor: '#007AFF', 
    padding: 16, 
    borderRadius: 12, 
    marginTop: 10
  },
  buttonDisabled: {
    opacity: 0.6
  },
  buttonText: { 
    color: '#fff', 
    fontSize: 18, 
    textAlign: 'center',
    fontWeight: '600'
  },
  signupContainer: {
    marginTop: 20,
    alignItems: 'center'
  },
  signupText: {
    fontSize: 16,
    color: '#666'
  },
  signupLink: {
    color: '#007AFF',
    fontWeight: '600'
  }
});