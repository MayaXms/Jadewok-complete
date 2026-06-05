import { StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Brand } from '@/constants/theme';

export default function OrdersScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Brand.bg} />

      <View style={styles.header}>
        <Text style={styles.title}>Mis Pedidos</Text>
      </View>

      <View style={styles.empty}>
        <Ionicons name="receipt-outline" size={72} color={Brand.border} />
        <Text style={styles.emptyTitle}>Sin pedidos aún</Text>
        <Text style={styles.emptyDesc}>Aquí verás el historial de todos tus pedidos</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.bg,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Brand.textPrimary,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Brand.textPrimary,
    marginTop: 8,
  },
  emptyDesc: {
    fontSize: 14,
    color: Brand.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});