import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Alert } from 'react-native';
import { colors, shapes, spacing } from '../constants/theme';
import { api } from '../constants/api';

export default function DiscoverScreen() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api.discover();
      setResults(data.results);
    } catch (err) {
      Alert.alert('Could not load discover', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSayHi(userId) {
    try {
      await api.createConnection(userId);
      Alert.alert('Said hi!', "You're now connected — head to Messages to start chatting.");
    } catch (err) {
      Alert.alert('Something went wrong', err.message);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heroLine}>
        {results.length > 0
          ? `${results.length} people from home are nearby.`
          : loading
          ? 'Finding your people...'
          : "No matches yet — that's okay, check back soon."}
      </Text>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.lime} />}
        contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.xl }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.name}>{item.name}</Text>
              <View style={styles.holePunch} />
            </View>
            <Text style={styles.meta}>
              {item.university || item.hometown} · {item.distance_miles} mi away
            </Text>
            <TouchableOpacity style={styles.sayHiButton} onPress={() => handleSayHi(item.id)}>
              <Text style={styles.sayHiText}>say hi</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navyDeep, padding: spacing.lg, paddingTop: 60 },
  heroLine: { color: colors.white, fontSize: 22, fontWeight: '700', marginBottom: spacing.lg, lineHeight: 28 },
  card: {
    backgroundColor: colors.card,
    padding: spacing.md,
    ...shapes.asymmetric,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { color: colors.white, fontSize: 17, fontWeight: '600' },
  holePunch: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.navyDeep },
  meta: { color: colors.textMuted, fontSize: 13, marginTop: spacing.xs, marginBottom: spacing.sm },
  sayHiButton: {
    backgroundColor: colors.lime,
    paddingVertical: 8,
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    ...shapes.asymmetricSmall,
  },
  sayHiText: { color: colors.navyDeep, fontWeight: '700', fontSize: 13 },
});
