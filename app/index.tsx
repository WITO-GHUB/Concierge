import { Redirect } from 'expo-router';
import { useAuth } from '../lib/auth';
import LoginScreen from '../screens/LoginScreen';

export default function Index() {
  const { owner, ready } = useAuth();
  if (ready && owner) return <Redirect href="/browse" />;
  return <LoginScreen />;
}
