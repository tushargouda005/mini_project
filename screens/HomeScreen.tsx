import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  FlatList,
  ActivityIndicator 
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { db, auth } from '../firebaseConfig';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy,
  doc, 
  onSnapshot as onSnapshotDoc
} from 'firebase/firestore';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

type Transaction = {
  id: string;
  amount: number;
  recipient: string;
  type: 'credit' | 'debit';
  createdAt?: any;
};

export default function HomeScreen({ navigation }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  
  
  useEffect(() => {
    const userId = auth.currentUser?.uid;
    
    if (!userId) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
      return;
    }

    // Listen to user profile in real-time (will auto-update when saved)
    const userDocRef = doc(db, 'users', userId);
    const unsubscribeUser = onSnapshotDoc(userDocRef, (docSnapshot) => {
      if (docSnapshot.exists()) {
        const userData = docSnapshot.data();
        console.log('User data from Firestore:', userData);
        console.log('Initial balance from Firestore:', userData.balance);
        setUserProfile(userData);
        
        // Now that we have user data, fetch transactions
        setupTransactionsListener(userData);
      } else {
        // Profile doesn't exist yet, keep loading
        // This will auto-update when SetupAccount saves data
        console.log('Waiting for profile to be created...');
      }
    }, (error) => {
      console.error('Error listening to user profile:', error);
      setLoading(false);
    });

    // Setup transactions listener
    const setupTransactionsListener = (userData: any) => {
      // Simply use the balance from Firestore (no calculation needed)
      const currentBalance = userData.balance || 0;
      console.log('Balance from Firestore:', currentBalance);
      setBalance(currentBalance);
      
      const q = query(
        collection(db, 'transactions'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );

      const unsubscribeTxns = onSnapshot(
        q,
        (snapshot) => {
          // Get recent 5 for display
          const recentList: Transaction[] = snapshot.docs.slice(0, 5).map((doc) => {
            const data = doc.data();
            return {
              id: doc.id,
              amount: data.amount || 0,
              recipient: data.recipient || '',
              type: data.type || 'debit',
              createdAt: data.createdAt,
            };
          });

          setTransactions(recentList);
          setLoading(false);
        },
        (error) => {
          console.error('Error fetching transactions:', error);
          setLoading(false);// line 105
        }
      );
    };

    // Cleanup function
    return () => {
      unsubscribeUser();
    };
  }, [navigation]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Setting up your account...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View>
          <Text style={styles.greeting}>Welcome Back</Text>
          <Text style={styles.userName}>{userProfile?.fullName || 'User'}</Text>
        </View>
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
        <Text style={styles.accountNumber}>
          Account: {userProfile?.accountNumber || 'N/A'}
        </Text>
      </View>

      <View style={styles.row}>
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={() => navigation.navigate('SendMoney')}
        >
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>💸</Text>
          </View>
          <Text style={styles.actionText}>Send Money</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={() => navigation.navigate('Transactions')}
        >
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>📊</Text>
          </View>
          <Text style={styles.actionText}>Transactions</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.profileButton} 
        onPress={() => navigation.navigate('Profile')}
      >
        <Text style={styles.profileIcon}>👤</Text>
        <Text style={styles.profileText}>View Profile</Text>
      </TouchableOpacity>

      <View style={styles.sectionHeader}>
        <Text style={styles.section}>Recent Transactions</Text>
        {transactions.length > 0 && (
          <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        )}
      </View>

      {transactions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>💳</Text>
          <Text style={styles.emptyText}>No transactions yet</Text>
          <Text style={styles.emptySubtext}>
            Start by sending money to someone
          </Text>
        </View>
      ) : (
        <FlatList
          data={transactions}
          renderItem={({ item }) => (
            <View style={styles.transactionItem}>
              <View style={styles.transactionLeft}>
                <View style={[
                  styles.transactionIcon,
                  { backgroundColor: item.type === 'credit' ? '#E8F5E9' : '#FFEBEE' }
                ]}>
                  <Text style={styles.transactionIconText}>
                    {item.type === 'credit' ? '↓' : '↑'}
                  </Text>
                </View>
                <View>
                  <Text style={styles.recipientText}>{item.recipient}</Text>
                  <Text style={styles.dateText}>
                    {item.createdAt?.toDate().toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </Text>
                </View>
              </View>
              <Text style={[
                styles.amountText,
                { color: item.type === 'credit' ? '#34C759' : '#FF3B30' }
              ]}>
                {item.type === 'credit' ? '+' : '-'}${item.amount.toFixed(2)}
              </Text>
            </View>
          )}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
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
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666'
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20
  },
  greeting: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000'
  },
  balanceCard: { 
    backgroundColor: '#007AFF', 
    padding: 25, 
    borderRadius: 20, 
    marginBottom: 20,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5
  },
  balanceLabel: { 
    color: '#fff', 
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 8
  },
  balanceAmount: { 
    color: '#fff', 
    fontSize: 40, 
    fontWeight: '700',
    marginBottom: 10
  },
  accountNumber: {
    color: '#fff',
    fontSize: 13,
    opacity: 0.8
  },
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 15
  },
  actionButton: { 
    backgroundColor: '#fff', 
    padding: 20, 
    width: '48%', 
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center'
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10
  },
  iconText: {
    fontSize: 24
  },
  actionText: { 
    textAlign: 'center', 
    fontWeight: '600',
    fontSize: 14,
    color: '#000'
  },
  profileButton: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 16,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  profileIcon: {
    fontSize: 20,
    marginRight: 8
  },
  profileText: {
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
    color: '#007AFF'
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  section: { 
    fontSize: 20, 
    fontWeight: '700',
    color: '#000'
  },
  viewAll: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600'
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  transactionIconText: {
    fontSize: 20,
    fontWeight: '700'
  },
  recipientText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2
  },
  dateText: {
    fontSize: 12,
    color: '#999'
  },
  amountText: {
    fontSize: 16,
    fontWeight: '700'
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 10
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 5
  },
  emptySubtext: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14
  }
});