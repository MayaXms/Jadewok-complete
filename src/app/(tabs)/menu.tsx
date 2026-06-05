import { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Brand } from '@/constants/theme';
import { CATEGORIES, DISHES } from '@/data/dishes';
import { JadeAlert, useJadeAlert } from '@/components/JadeAlert';
import { logout } from '@/services/auth';

export default function MenuScreen() {
  const { welcome } = useLocalSearchParams<{ welcome?: string }>();
  const { alertProps, showAlert } = useJadeAlert();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!welcome) return;
    const t = setTimeout(() => {
      showAlert({
        type: 'success',
        title: `Hola, ${welcome}`,
        message: 'Bienvenida a JadeWok. Tu mesa está lista para ordenar.',
        confirmText: '¡Vamos a pedir!',
        hideCancel: true,
        autoDismiss: 3000,
      });
    }, 600);
    return () => clearTimeout(t);
  }, []);

  const filtered = DISHES.filter((dish) => {
    const matchCat = selectedCategory === 'all' || dish.category === selectedCategory;
    const matchSearch = dish.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Brand.bg} />
      <JadeAlert {...alertProps} />

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>¡Hola!</Text>
          <Text style={styles.headerTitle}>¿Qué vas a pedir hoy?</Text>
        </View>
        <Pressable
          style={styles.cartBtn}
          onPress={() => showAlert({
            type: 'warning',
            title: 'Cerrar sesión',
            message: '¿Segura que quieres cerrar sesión?',
            confirmText: 'Sí, salir',
            onConfirm: async () => { await logout(); router.replace('/'); },
          })}>
          <Ionicons name="log-out-outline" size={22} color={Brand.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color={Brand.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar platillos..."
          placeholderTextColor={Brand.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesScroll}
        contentContainerStyle={styles.categories}>
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.id}
            style={[styles.catChip, selectedCategory === cat.id && styles.catChipActive]}
            onPress={() => setSelectedCategory(cat.id)}>
            <Text style={[styles.catLabel, selectedCategory === cat.id && styles.catLabelActive]}>
              {cat.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
            onPress={() => router.push(`/dish/${item.id}`)}>
            <Image
              source={{ uri: item.image }}
              style={[styles.cardImage, { backgroundColor: Brand.bgCard }]}
              contentFit="cover"
            />
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{item.name}</Text>
              <Text style={styles.cardDesc} numberOfLines={1}>{item.desc}</Text>
              <Text style={styles.cardPrice}>${item.price.toFixed(2)}</Text>
            </View>
            <Pressable
              style={styles.addBtn}
              onPress={() => router.push(`/dish/${item.id}`)}>
              <Ionicons name="add" size={20} color="#FFFFFF" />
            </Pressable>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 14,
    color: Brand.jadeLight,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Brand.textPrimary,
    marginTop: 2,
  },
  cartBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Brand.bgCard,
    borderWidth: 1,
    borderColor: Brand.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Brand.bgCard,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: 12,
    marginHorizontal: 20,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: Brand.textPrimary,
  },
  categoriesScroll: {
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: 12,
  },
  categories: {
    paddingLeft: 20,
    paddingRight: 20,
    paddingTop: 4,
    paddingBottom: 4,
    alignItems: 'center',
  },
  catChip: {
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 24,
    backgroundColor: Brand.bgCard,
    borderWidth: 1,
    borderColor: Brand.border,
    flexShrink: 0,
    marginRight: 24,
  },
  catChipActive: {
    backgroundColor: Brand.jade,
    borderColor: Brand.jade,
  },
  catLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: Brand.textSecondary,
    letterSpacing: 0.2,
  },
  catLabelActive: {
    color: '#fff',
    fontWeight: '700',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Brand.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    overflow: 'hidden',
    gap: 12,
  },
  cardImage: {
    width: 80,
    height: 80,
  },
  cardInfo: {
    flex: 1,
    gap: 3,
    paddingVertical: 12,
  },
  cardName: {
    fontSize: 15,
    fontWeight: '600',
    color: Brand.textPrimary,
  },
  cardDesc: {
    fontSize: 12,
    color: Brand.textSecondary,
  },
  cardPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: Brand.gold,
    marginTop: 2,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Brand.jade,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
});