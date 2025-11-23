import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList,
  ActivityIndicator,
  TouchableOpacity 
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { db, auth } from '../firebaseConfig';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy 
} from 'firebase/firestore';

type Props = NativeStackScreenProps<RootStackParamList, 'Transactions'>;

type Transaction = {
  id: string;
  amount: number;
  recipient: string;
  type: 'credit' | 'debit';
  createdAt?: any;
};

export default function TransactionsScreen({ navigation }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = auth.currentUser?.uid;
    
    if (!userId) {
      navigation.replace('Login');
      return;
    }

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Transaction[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            amount: data.amount || 0,
            recipient: data.recipient || '',
            type: data.type || 'debit',
            createdAt: data.createdAt,
          };
        });
        
        setTransactions(list);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching transactions:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [navigation]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.heading}>All Transactions</Text>
      </View>

      {transactions.length === 0 ? (
        <Text style={styles.emptyText}>No transactions found</Text>
      ) : (
        <FlatList
          data={transactions}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View>
                <Text style={styles.recipient}>{item.recipient}</Text>
                <Text style={styles.date}>
                  {item.createdAt?.toDate().toLocaleDateString()}
                </Text>
              </View>
              <Text style={[
                styles.amount,
                { color: item.type === 'credit' ? '#34C759' : '#FF3B30' }
              ]}>
                {item.type === 'credit' ? '+' : '-'}${item.amount.toFixed(2)}
              </Text>
            </View>
          )}
          keyExtractor={(item) => item.id}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    padding: 20, 
    flex: 1,
    backgroundColor: '#F5F5F5'
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  header: {
    marginBottom: 20
  },
  backButton: {
    fontSize: 16,
    color: '#007AFF',
    marginBottom: 10
  },
  heading: { 
    fontSize: 28, 
    fontWeight: '700'
  },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  recipient: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4
  },
  date: {
    fontSize: 12,
    color: '#666'
  },
  amount: {
    fontSize: 18,
    fontWeight: '700'
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 16
  }
});