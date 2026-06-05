import {
  Alert,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useState } from 'react';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Brand } from '@/constants/theme';
import { useCart, CartItem } from '@/context/CartContext';
import { startPayPalCheckout } from '@/services/paypal';

function CartItemRow({ item }: { item: CartItem }) {
  const { updateQty, removeItem } = useCart();
  const itemTotal = (item.dish.price + item.drink.price) * item.quantity;

  const customizations = [
    ...item.removedIngredients.map((id) => {
      const ing = item.dish.ingredients.find((i) => i.id === id);
      return ing ? `Sin ${ing.name}` : null;
    }),
    item.drink.id !== 'none' ? item.drink.name : null,
  ].filter(Boolean);

  return (
    <View style={styles.itemCard}>
      <Image
        source={{ uri: item.dish.image }}
        style={[styles.itemImage, { backgroundColor: Brand.bgCard }]}
        contentFit="cover"
      />
      <View style={styles.itemInfo}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName} numberOfLines={1}>{item.dish.name}</Text>
          <Pressable onPress={() => removeItem(item.dish.id)} hitSlop={8}>
            <Ionicons name="trash-outline" size={16} color="#E05252" />
          </Pressable>
        </View>

        {customizations.length > 0 && (
          <Text style={styles.itemCustom} numberOfLines={1}>
            {customizations.join(' · ')}
          </Text>
        )}

        <View style={styles.itemFooter}>
          <Text style={styles.itemPrice}>${itemTotal.toFixed(2)}</Text>
          <View style={styles.qtyRow}>
            <Pressable
              style={[styles.qtyBtn, item.quantity <= 1 && styles.qtyBtnDisabled]}
              onPress={() => updateQty(item.dish.id, item.quantity - 1)}>
              <Ionicons name="remove" size={14} color={item.quantity <= 1 ? Brand.textMuted : Brand.textPrimary} />
            </Pressable>
            <Text style={styles.qtyNum}>{item.quantity}</Text>
            <Pressable
              style={styles.qtyBtn}
              onPress={() => updateQty(item.dish.id, item.quantity + 1)}>
              <Ionicons name="add" size={14} color={Brand.textPrimary} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const { items, itemCount, total, clearCart } = useCart();
  const [isPaying, setIsPaying] = useState(false);

  async function handlePayPalCheckout() {
    if (isPaying) {
      return;
    }

    setIsPaying(true);

    try {
      const paypalItems = items.map((item) => ({
        name: item.dish.name,
        quantity: item.quantity,
        unitAmount: item.dish.price + item.drink.price,
        description: item.drink.id !== 'none' ? `Incluye ${item.drink.name}` : undefined,
      }));

      const payment = await startPayPalCheckout({
        total,
        currencyCode: 'USD',
        items: paypalItems,
      });

      clearCart();
      Alert.alert('Pago confirmado', `Tu pago de PayPal fue aprobado (${payment.status}).`);
      router.push('/(tabs)/orders');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo procesar el pago.';
      Alert.alert('PayPal', message);
    } finally {
      setIsPaying(false);
    }
  }

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={Brand.bg} />
        <View style={styles.header}>
          <Text style={styles.title}>Mi Carrito</Text>
        </View>
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={64} color={Brand.border} />
          <Text style={styles.emptyTitle}>Tu carrito está vacío</Text>
          <Text style={styles.emptyDesc}>Agrega platillos desde el menú para comenzar</Text>
          <Pressable style={styles.emptyBtn} onPress={() => router.push('/(tabs)/menu')}>
            <Text style={styles.emptyBtnText}>Ver Menú</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Brand.bg} />

      <View style={styles.header}>
        <Text style={styles.title}>Mi Carrito</Text>
        <Pressable onPress={clearCart}>
          <Text style={styles.clearText}>Vaciar</Text>
        </Pressable>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.dish.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <CartItemRow item={item} />}
      />

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>{itemCount} {itemCount === 1 ? 'platillo' : 'platillos'}</Text>
          <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
        </View>
        <Pressable
          disabled={isPaying}
          onPress={handlePayPalCheckout}
          style={({ pressed }) => [
            styles.checkoutBtn,
            (pressed || isPaying) && { opacity: 0.8 },
          ]}>
          <Ionicons name={isPaying ? 'hourglass-outline' : 'logo-paypal'} size={20} color="#fff" />
          <Text style={styles.checkoutText}>{isPaying ? 'Procesando pago...' : 'Pagar con PayPal'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: { fontSize: 22, fontWeight: '700', color: Brand.textPrimary },
  clearText: { fontSize: 14, color: '#E05252', fontWeight: '500' },
  list: { paddingHorizontal: 20, paddingBottom: 12, gap: 12 },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: Brand.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    overflow: 'hidden',
  },
  itemImage: { width: 88, height: 88 },
  itemInfo: { flex: 1, padding: 12, gap: 4 },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemName: { flex: 1, fontSize: 14, fontWeight: '600', color: Brand.textPrimary, marginRight: 8 },
  itemCustom: { fontSize: 11, color: Brand.textMuted },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  itemPrice: { fontSize: 15, fontWeight: '700', color: Brand.gold },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Brand.bgSurface,
    borderWidth: 1,
    borderColor: Brand.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnDisabled: { opacity: 0.4 },
  qtyNum: { fontSize: 15, fontWeight: '700', color: Brand.textPrimary, minWidth: 16, textAlign: 'center' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: Brand.textPrimary, marginTop: 8 },
  emptyDesc: { fontSize: 14, color: Brand.textSecondary, textAlign: 'center' },
  emptyBtn: { marginTop: 8, backgroundColor: Brand.jade, paddingVertical: 12, paddingHorizontal: 32, borderRadius: 12 },
  emptyBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  summary: {
    padding: 20,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: Brand.border,
    gap: 10,
    backgroundColor: Brand.bg,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 14, color: Brand.textSecondary },
  summaryValue: { fontSize: 14, color: Brand.textSecondary },
  divider: { height: 1, backgroundColor: Brand.border },
  totalLabel: { fontSize: 16, fontWeight: '700', color: Brand.textPrimary },
  totalValue: { fontSize: 22, fontWeight: '700', color: Brand.gold },
  checkoutBtn: {
    backgroundColor: Brand.jade,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 4,
  },
  checkoutText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
