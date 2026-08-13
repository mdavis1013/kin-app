import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shapes, spacing } from '../constants/theme';
import { api } from '../constants/api';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) return;
    setLoading(true);
    try {
      const data = await api.login({ school_email: email, password });
      await AsyncStorage.setItem('kin_token', data.token);
      await AsyncStorage.setItem('kin_user', JSON.stringify(data.user));
      navigation.reset({ index: 0, routes: [{ name: 'Discover' }] });
    } catch (err) {
      Alert.alert('Login failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Welcome back</Text>

      <TextInput
        style={styles.input}
        placeholder="School email"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={colors.textMuted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} disabled={loading}>
        <Text style={styles.primaryButtonText}>{loading ? 'Logging in...' : 'Log in'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navyDeep, padding: spacing.lg, paddingTop: 100 },
  heading: { color: colors.white, fontSize: 24, fontWeight: '700', marginBottom: spacing.lg },
  input: {
    backgroundColor: colors.card,
    color: colors.white,
    padding: 14,
    marginBottom: spacing.sm,
    ...shapes.asymmetricSmall,
  },
  primaryButton: {
    backgroundColor: colors.lime,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.md,
    ...shapes.asymmetric,
  },
  primaryButtonText: { color: colors.navyDeep, fontWeight: '700', fontSize: 16 },
});
