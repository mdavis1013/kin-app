import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { colors, shapes, spacing } from '../constants/theme';
import { api } from '../constants/api';

export default function SignupScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [hometown, setHometown] = useState('');
  const [university, setUniversity] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    if (!email || !password || !name) {
      Alert.alert('Missing info', 'Name, school email, and password are required.');
      return;
    }
    setLoading(true);
    try {
      await api.signup({ school_email: email, password, name, hometown, university });
      navigation.navigate('Verify', { email });
    } catch (err) {
      Alert.alert('Signup failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Where are you really from?</Text>
      <Text style={styles.subheading}>This is how we find your people — hometown, university, or both.</Text>

      <TextInput
        style={styles.input}
        placeholder="Full name"
        placeholderTextColor={colors.textMuted}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="School email (.edu)"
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
      <TextInput
        style={styles.input}
        placeholder="Hometown"
        placeholderTextColor={colors.textMuted}
        value={hometown}
        onChangeText={setHometown}
      />
      <TextInput
        style={styles.input}
        placeholder="University"
        placeholderTextColor={colors.textMuted}
        value={university}
        onChangeText={setUniversity}
      />

      <TouchableOpacity style={styles.primaryButton} onPress={handleSignup} disabled={loading}>
        <Text style={styles.primaryButtonText}>{loading ? 'Creating account...' : 'Continue'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navyDeep, padding: spacing.lg, paddingTop: 80 },
  heading: { color: colors.white, fontSize: 24, fontWeight: '700', marginBottom: spacing.xs },
  subheading: { color: colors.textMuted, fontSize: 14, marginBottom: spacing.lg },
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
