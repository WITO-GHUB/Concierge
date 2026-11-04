// useState enables memory
import { useState } from "react";

// React version of HTML tags
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text, // <p>
  TextInput, // <input>
  TouchableOpacity, // tappable <button>
} from "react-native";

// Navigation to other screens

// Supabase client (database), authorization calls utilize this
import { supabase } from "../lib/supabase";

// What appears on the screen
export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // true while waiting on Supabase authentication

  // Runs when Login is tapped, async pauses until Supabase authenticates
  const handleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);

    if (error) {
      Alert.alert("Login failed", error.message); // Invalid login credentials
    } else {
      Alert.alert("Logged in", "Login succeeded."); // TEMPORARY
    }
  };

  // Runs when sign up is selected
  const handleSignUp = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);

    if (error) {
      Alert.alert("Sign up failed", error.message);
    } else {
      Alert.alert(
        "Check your email",
        "Confirm your email to finish signing up.",
      );
    }
  };

  // Guest override, skips Supabase authentication
  const handleGuest = () => {
    console.log("Continuing as guest");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.title}>Concierge</Text>
      <Text style={styles.subtitle}>Plan your next outing</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#888"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Loading..." : "Log In"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={handleSignUp}
        disabled={loading}
      >
        <Text style={styles.secondaryButtonText}>Sign Up</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleGuest}>
        <Text style={styles.guestText}>Continue as Guest</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

// STYLES | React native version of CSS
const styles = StyleSheet.create({
  container: {
    flex: 1, // Fills the entire screen
    justifyContent: "center", // Center children vertically
    paddingHorizontal: 24,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 32,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
    fontSize: 16,
  },
  button: {
    // Filled black "Log in" button
    backgroundColor: "#000",
    borderRadius: 8,
    padding: 16,
    alignItems: "center", // Center text horizontally
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  secondaryButton: {
    // Outlined "Sign up" button
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 12,
  },
  secondaryButtonText: { color: "#000", fontSize: 16, fontWeight: "600" },
  guestText: {
    textAlign: "center",
    marginTop: 20,
    color: "#666",
    textDecorationLine: "underline",
  },
});
