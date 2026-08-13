import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { colors, shapes, spacing } from '../constants/theme';
import { api } from '../constants/api';

export default function VerifyScreen({ route, navigation }) {
  const { email } = route.params;
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    if (!code) return;
    setLoading(true);
    try {
      await api.verify({ school_email: email, code });
      Alert.alert('Verified!', 'Your account is confirmed. Log in to continue.');
      navigation.navigate('Login');
    } catch (err) {
      Alert.alert('Verification failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Check your inbox</Text>
      <Text style={styles.subheading}>
        We sent a 6-digit code to {email}. Note: while email sending isn't wired up yet, check
        your backend terminal for the code.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="6-digit code"
        placeholderTextColor={colors.textMuted}
        keyboardType="number-pad"
        maxLength={6}
        value={code}
        onChangeText={setCode}
      />

      <TouchableOpacity style={styles.primaryButton} onPress={handleVerify} disabled={loading}>
        <Text style={styles.primaryButtonText}>{loading ? 'Verifying...' : 'Verify'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navyDeep, padding: spacing.lg, paddingTop: 80 },
  heading: { color: colors.white, fontSize: 24, fontWeight: '700', marginBottom: spacing.xs },
  subheading: { color: colors.textMuted, fontSize: 14, marginBottom: spacing.lg, lineHeight: 20 },
  input: {
    backgroundColor: colors.card,
    color: colors.white,
    padding: 14,
    marginBottom: spacing.sm,
    fontSize: 20,
    letterSpacing: 4,
    textAlign: 'center',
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
