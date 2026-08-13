import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, shapes, spacing } from '../constants/theme';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.center}>
        <Text style={styles.wordmark}>kin.</Text>
        <Text style={styles.tagline}>Find the people who already get it — same hometown, same city, new here.</Text>
      </View>

      <View style={styles.actions}>
        {/* App Store requires Sign in with Apple if any other social login exists */}
        <TouchableOpacity style={styles.appleButton}>
          <Text style={styles.appleButtonText}>Sign in with Apple</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Signup')}
        >
          <Text style={styles.primaryButtonText}>Continue with school email</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.ghostText}>I already have an account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.navyDeep,
    justifyContent: 'space-between',
    padding: spacing.lg,
    paddingTop: 100,
    paddingBottom: 50,
  },
  center: { alignItems: 'center' },
  wordmark: {
    fontFamily: 'DancingScript-Regular',
    fontSize: 56,
    color: colors.coral,
    marginBottom: spacing.md,
  },
  tagline: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
    paddingHorizontal: spacing.lg,
  },
  actions: { gap: spacing.sm },
  appleButton: {
    backgroundColor: colors.white,
    paddingVertical: 14,
    alignItems: 'center',
    ...shapes.asymmetric,
  },
  appleButtonText: { color: colors.navyDeep, fontWeight: '600', fontSize: 16 },
  primaryButton: {
    backgroundColor: colors.lime,
    paddingVertical: 14,
    alignItems: 'center',
    ...shapes.asymmetric,
  },
  primaryButtonText: { color: colors.navyDeep, fontWeight: '700', fontSize: 16 },
  ghostText: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontSize: 13,
  },
});
