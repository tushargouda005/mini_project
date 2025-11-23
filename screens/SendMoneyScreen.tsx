import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ActivityIndicator 
} from 'react-native';
import { db, auth } from '../firebaseConfig';
import { addDoc, collection, Timestamp, doc, getDoc, updateDoc, runTransaction } from 'firebase/firestore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SendMoney'>;

export default function SendMoneyScreen({ navigation }: Props) {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentBalance, setCurrentBalance] = useState(0);

  useEffect(() => {
    // Fetch current balance when screen loads
    const fetchBalance = async () => {
      const userId = auth.currentUser?.uid;
      if (userId) {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (userDoc.exists()) {
          setCurrentBalance(userDoc.data().balance || 0);
        }
      }
    };
    fetchBalance();
  }, []);

  const sendMoney = async () => {
    if (!recipient || !amount) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (numAmount > currentBalance) {
      Alert.alert('Insufficient Funds', `You only have $${currentBalance.toFixed(2)} available.`);
      return;
    }

    setLoading(true);
    
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) {
        throw new Error('User not authenticated');
      }

      const userDocRef = doc(db, 'users', userId);

      // Use Firestore transaction to ensure balance is updated atomically
      await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        
        if (!userDoc.exists()) {
          throw new Error('User document not found');
        }

        const currentBalance = userDoc.data().balance || 0;
        const newBalance = currentBalance - numAmount;

        if (newBalance < 0) {
          throw new Error('Insufficient funds');
        }

        // Update user balance
        transaction.update(userDocRef, {
          balance: newBalance,
          updatedAt: Timestamp.now()
        });

        // Create transaction record
        const transactionRef = doc(collection(db, 'transactions'));
        transaction.set(transactionRef, {
          userId: userId,
          recipient: recipient.trim(),
          amount: numAmount,
          type: 'debit',
          createdAt: Timestamp.now()
        });
      });

      Alert.alert('Success', 'Money sent successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack()
        }
      ]);

      setRecipient('');
      setAmount('');
    } catch (error: any) {
      console.error('Send money error:', error);
      
      let errorMessage = 'Failed to send money. Please try again.';
      if (error.message === 'Insufficient funds') {
        errorMessage = 'Insufficient funds to complete this transaction.';
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.backButton}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Send Money</Text>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceAmount}>${currentBalance.toFixed(2)}</Text>
      </View>

      <TextInput
        placeholder="Recipient Name"
        style={styles.input}
        value={recipient}
        onChangeText={setRecipient}
        editable={!loading}
      />

      <TextInput
        placeholder="Amount"
        style={styles.input}
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        editable={!loading}
      />

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={sendMoney}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Send Money</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    padding: 20, 
    flex: 1,
    backgroundColor: '#F5F5F5'
  },
  backButton: {
    fontSize: 16,
    color: '#007AFF',
    marginBottom: 20
  },
  title: { 
    fontSize: 28, 
    fontWeight: '700', 
    marginBottom: 20
  },
  balanceCard: {
    backgroundColor: '#E3F2FD',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2196F3'
  },
  balanceLabel: {
    fontSize: 14,
    color: '#1976D2',
    marginBottom: 5
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0D47A1'
  },
  input: {
    borderWidth: 1, 
    borderColor: '#ddd', 
    padding: 15,
    borderRadius: 12, 
    marginBottom: 15,
    backgroundColor: '#fff',
    fontSize: 16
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
    textAlign: 'center', 
    fontSize: 18,
    fontWeight: '600'
  }
});