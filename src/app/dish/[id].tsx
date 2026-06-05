import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Brand } from '@/constants/theme';
import { DISHES, DRINKS, type Ingredient, type Drink } from '@/data/dishes';
import { useCart } from '@/context/CartContext';
import { JadeAlert, useJadeAlert } from '@/components/JadeAlert';

export default function DishDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dish = DISHES.find((d) => d.id === id);
  const { addItem } = useCart();
  const { alertProps, showAlert } = useJadeAlert();

  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [selectedDrink, setSelectedDrink] = useState<Drink>(DRINKS[0]);
  const [qty, setQty] = useState(1);

  if (!dish) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ color: Brand.textPrimary, padding: 20 }}>Platillo no encontrado</Text>
      </SafeAreaView>
    );
  }

  function toggleIngredient(ing: Ingredient) {
    if (!ing.removable) return;
    setRemoved((prev) => {
      const next = new Set(prev);
      next.has(ing.id) ? next.delete(ing.id) : next.add(ing.id);
      return next;
    });
  }

  function handleAddToCart() {
    addItem(dish!, qty, Array.from(removed), selectedDrink);
    showAlert({
      type: 'success',
      title: 'Agregado al carrito',
      message: `${qty}x ${dish!.name} listo para ordenar.`,
      confirmText: 'Ver carrito',
      hideCancel: false,
      autoDismiss: 3000,
      onConfirm: () => router.push('/(tabs)/cart'),
    });
  }

  const total = (dish.price + selectedDrink.price) * qty;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <JadeAlert {...alertProps} />

      <Image
        source={{ uri: dish.image }}
        style={[styles.image, { backgroundColor: Brand.bgCard }]}
        contentFit="cover"
      />

      <Pressable style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={20} color={Brand.textPrimary} />
      </Pressable>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <View style={styles.titleInfo}>
            <Text style={styles.name}>{dish.name}</Text>
            <Text style={styles.desc}>{dish.desc}</Text>
          </View>
          <Text style={styles.price}>${dish.price.toFixed(2)}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredientes</Text>
          <Text style={styles.sectionHint}>Toca para quitar</Text>
          <View style={styles.ingredients}>
            {dish.ingredients.map((ing) => {
              const isRemoved = removed.has(ing.id);
              return (
                <Pressable
                  key={ing.id}
                  style={[
                    styles.ingChip,
                    isRemoved && styles.ingChipRemoved,
                    !ing.removable && styles.ingChipFixed,
                  ]}
                  onPress={() => toggleIngredient(ing)}>
                  {isRemoved && <Ionicons name="close" size={12} color="#E05252" />}
                  <Text style={[
                    styles.ingLabel,
                    isRemoved && styles.ingLabelRemoved,
                    !ing.removable && styles.ingLabelFixed,
                  ]}>
                    {ing.name}
                  </Text>
                  {!ing.removable && (
                    <Ionicons name="lock-closed" size={10} color={Brand.textMuted} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Agregar bebida</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.drinks}>
              {DRINKS.map((drink) => (
                <Pressable
                  key={drink.id}
                  style={[styles.drinkChip, selectedDrink.id === drink.id && styles.drinkChipActive]}
                  onPress={() => setSelectedDrink(drink)}>
                  <Text style={[styles.drinkName, selectedDrink.id === drink.id && styles.drinkNameActive]}>
                    {drink.name}
                  </Text>
                  <Text style={[styles.drinkPrice, selectedDrink.id === drink.id && styles.drinkPriceActive]}>
                    {drink.price === 0 ? 'Gratis' : `+$${drink.price.toFixed(2)}`}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.qtySection}>
          <Text style={styles.sectionTitle}>Cantidad</Text>
          <View style={styles.qtyRow}>
            <Pressable
              style={[styles.qtyBtn, qty <= 1 && styles.qtyBtnDisabled]}
              onPress={() => setQty((q) => Math.max(1, q - 1))}>
              <Ionicons name="remove" size={18} color={qty <= 1 ? Brand.textMuted : Brand.textPrimary} />
            </Pressable>
            <Text style={styles.qtyNum}>{qty}</Text>
            <Pressable style={styles.qtyBtn} onPress={() => setQty((q) => q + 1)}>
              <Ionicons name="add" size={18} color={Brand.textPrimary} />
            </Pressable>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalPrice}>${total.toFixed(2)}</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.8 }]}
          onPress={handleAddToCart}>
          <Ionicons name="cart-outline" size={20} color="#fff" />
          <Text style={styles.addBtnText}>Agregar al carrito</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.bg },
  image: { width: '100%', height: 280 },
  backBtn: {
    position: 'absolute',
    top: 52,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(13,27,19,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 24 },
  titleInfo: { flex: 1, gap: 6 },
  name: { fontSize: 24, fontWeight: '700', color: Brand.textPrimary },
  desc: { fontSize: 14, color: Brand.textSecondary, lineHeight: 20 },
  price: { fontSize: 22, fontWeight: '700', color: Brand.gold },
  section: { marginBottom: 24, gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Brand.textPrimary },
  sectionHint: { fontSize: 12, color: Brand.textMuted, marginTop: -6 },
  ingredients: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Brand.bgCard,
    borderWidth: 1,
    borderColor: Brand.jade,
  },
  ingChipRemoved: { borderColor: '#E05252', backgroundColor: '#E0525215' },
  ingChipFixed: { borderColor: Brand.border, opacity: 0.6 },
  ingLabel: { fontSize: 13, color: Brand.jadeLight, fontWeight: '500' },
  ingLabelRemoved: { color: '#E05252', textDecorationLine: 'line-through' },
  ingLabelFixed: { color: Brand.textMuted },
  drinks: { flexDirection: 'row', gap: 10, paddingBottom: 4 },
  drinkChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Brand.bgCard,
    borderWidth: 1,
    borderColor: Brand.border,
    alignItems: 'center',
    gap: 4,
    minWidth: 90,
  },
  drinkChipActive: { borderColor: Brand.gold, backgroundColor: '#D4AF3715' },
  drinkName: { fontSize: 13, fontWeight: '600', color: Brand.textSecondary },
  drinkNameActive: { color: Brand.gold },
  drinkPrice: { fontSize: 11, color: Brand.textMuted },
  drinkPriceActive: { color: Brand.goldDark },
  qtySection: { gap: 12 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  qtyBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Brand.bgCard,
    borderWidth: 1,
    borderColor: Brand.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnDisabled: { opacity: 0.4 },
  qtyNum: { fontSize: 22, fontWeight: '700', color: Brand.textPrimary, minWidth: 30, textAlign: 'center' },
  footer: {
    padding: 20,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: Brand.border,
    gap: 12,
    backgroundColor: Brand.bg,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 15, color: Brand.textSecondary, fontWeight: '500' },
  totalPrice: { fontSize: 24, fontWeight: '700', color: Brand.gold },
  addBtn: {
    backgroundColor: Brand.jade,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
  },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
