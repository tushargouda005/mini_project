export type RootStackParamList = {
 
  Login: undefined;
  Signup: undefined;
  SetupAccount: undefined;
  Home: undefined;
  SendMoney: undefined;
  Transactions: undefined;
  Profile: undefined;
};

// Add user profile type
export type UserProfile = {
  fullName: string;
  phoneNumber: string;
  address: string;
  dateOfBirth: string;
  accountNumber: string;
  balance: number;
  createdAt: any;
};