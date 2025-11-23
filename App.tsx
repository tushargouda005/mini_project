import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import TransactionsScreen from './screens/TransactionScreen';
import SendMoneyScreen from './screens/SendMoneyScreen';
import ProfileScreen from './screens/ProfileScreen';
import { RootStackParamList } from './types';
import SignupScreen from './screens/SignupScreen';
import SetupAccountScreen from './screens/SetupAccountScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Login"  // Change this from "Login" to "Welcome"
        screenOptions={{ headerShown: false }}
      >
        
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Transactions" component={TransactionsScreen} />
        <Stack.Screen name="SendMoney" component={SendMoneyScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="SetupAccount" component={SetupAccountScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}