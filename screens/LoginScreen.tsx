import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { activities } from '../lib/activities';
import { LoginRegController, useAuth } from '../lib/auth';
import { ActivityPhoto, Button, colors, Heading, Icon, Loading, Page, styles } from '../components/concierge-ui';

export default function LoginScreen() {
  const { ready, continueAsGuest } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  async function submit(action: 'login' | 'register' | 'guest') {
    setMessage('');
    setFailed(false);
    if (action !== 'guest' && (!email.trim() || !password)) {
      setFailed(true);
      setMessage('Enter your email and password to continue.');
      return;
    }
    setBusy(true);
    try {
      if (action === 'guest') await continueAsGuest();
      else if (action === 'login') await LoginRegController.login(email, password);
      else if (!await LoginRegController.register(email, password)) setMessage('Check your inbox to confirm your email, then log in.');
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <Loading />;

  return (
    <KeyboardAvoidingView style={local.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Page>
        <View style={local.content}>
          <View style={styles.row}><Icon name="compass" /><Text style={local.brand}>Concierge</Text></View>
          <View style={local.photo}><ActivityPhoto activity={activities[0]} height={182} /></View>
          <Heading title="Plan your next outing" subtitle="Discover San Francisco and put your favorite stops into one itinerary." />
          <View style={local.fields}>
            <Text style={styles.label}>Email</Text>
            <TextInput accessibilityLabel="Email" style={styles.field} value={email} onChangeText={setEmail}
              autoCapitalize="none" autoComplete="email" keyboardType="email-address" editable={!busy} />
            <Text style={styles.label}>Password</Text>
            <TextInput accessibilityLabel="Password" style={styles.field} value={password} onChangeText={setPassword}
              secureTextEntry autoComplete="current-password" editable={!busy} onSubmitEditing={() => void submit('login')} />
          </View>
          {message ? <Text accessibilityLiveRegion="polite" style={failed ? styles.error : styles.body}>{message}</Text> : null}
          <Button label={busy ? 'Please wait…' : 'Log in'} disabled={busy} onPress={() => void submit('login')} />
          <Button label="Create an account" kind="secondary" disabled={busy} onPress={() => void submit('register')} />
          <Button label="Continue as guest" icon="arrow-right" kind="plain" disabled={busy} onPress={() => void submit('guest')} />
        </View>
      </Page>
    </KeyboardAvoidingView>
  );
}

const local = StyleSheet.create({
  container: { flex: 1 },
  content: { width: '100%', maxWidth: 445, alignSelf: 'center', gap: 12 },
  fields: { gap: 7, marginVertical: 4 },
  brand: { fontSize: 17, fontWeight: '800', color: colors.green },
  photo: { borderRadius: 17, overflow: 'hidden', marginTop: 4 },
});
