import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { db, auth } from '../firebaseConfig';
import { doc, setDoc, Timestamp } from 'firebase/firestore';

type Props = NativeStackScreenProps<RootStackParamList, 'SetupAccount'>;

export default function SetupAccountScreen({ navigation }: Props) {
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');

  // Generate random account number
  const generateAccountNumber = () => {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
  };

  const [loading, setLoading] = useState(false);

  const handleSetupAccount = async () => {
    // Validation
    if (!fullName.trim()) {
      Alert.alert('Error', 'Please enter your full name');
      return;
    }

    if (!phoneNumber.trim() || phoneNumber.length < 10) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    if (!address.trim()) {
      Alert.alert('Error', 'Please enter your address');
      return;
    }

    if (!dateOfBirth.trim()) {
      Alert.alert('Error', 'Please enter your date of birth (DD/MM/YYYY)');
      return;
    }

    // Validate date format
    const datePattern = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!datePattern.test(dateOfBirth)) {
      Alert.alert('Error', 'Date of birth must be in DD/MM/YYYY format');
      return;
    }

    setLoading(true);

    try {
      const userId = auth.currentUser?.uid;
      if (!userId) {
        throw new Error('User not authenticated');
      }

      const accountNumber = generateAccountNumber();

      // Save data to Firestore FIRST and wait for it to complete
      await setDoc(doc(db, 'users', userId), {
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        address: address.trim(),
        dateOfBirth: dateOfBirth.trim(),
        accountNumber: accountNumber,
        balance: 1000, // Set initial balance to 1000 for all accounts
        email: auth.currentUser?.email,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });

      // Only navigate AFTER data is successfully saved
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });

    } catch (error: any) {
      console.error('Setup account error:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.content}>
        <Text style={styles.title}>Setup Your Account</Text>
        <Text style={styles.subtitle}>Please provide your details to complete registration</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            placeholder="John Doe"
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
          />

          <Text style={styles.label}>Phone Number *</Text>
          <TextInput
            placeholder="+1 234 567 8900"
            style={styles.input}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Address *</Text>
          <TextInput
            placeholder="123 Main Street, City, State, ZIP"
            style={[styles.input, styles.textArea]}
            value={address}
            onChangeText={setAddress}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.label}>Date of Birth (DD/MM/YYYY) *</Text>
          <TextInput
            placeholder="01/01/1990"
            style={styles.input}
            value={dateOfBirth}
            onChangeText={setDateOfBirth}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />

          <View style={styles.balanceInfo}>
            <Text style={styles.balanceLabel}>Initial Balance:</Text>
            <Text style={styles.balanceAmount}>$1,000.00</Text>
            <Text style={styles.balanceNote}>All accounts start with $1,000</Text>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={handleSetupAccount}
          >
            <Text style={styles.buttonText}>Complete Setup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5'
  },
  content: {
    padding: 20,
    paddingBottom: 40
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 20
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30
  },
  form: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    backgroundColor: '#F9F9F9'
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top'
  },
  balanceInfo: {
    backgroundColor: '#E8F5E9',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4CAF50'
  },
  balanceLabel: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '600',
    marginBottom: 4
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1B5E20',
    marginBottom: 4
  },
  balanceNote: {
    fontSize: 12,
    color: '#388E3C',
    fontStyle: 'italic'
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    marginTop: 30
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600'
  }
});