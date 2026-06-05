import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Brand } from '@/constants/theme';

export default function LandingScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Brand.bg} />

      <View style={styles.hero}>
        <Text style={styles.heroChar}>玉</Text>
        <Text style={styles.brand}>JADEWOK</Text>
        <Text style={styles.tagline}>Auténtica cocina china a tu puerta</Text>
      </View>

      <View style={styles.cta}>
        <Text style={styles.ctaTitle}>¿Listo para ordenar?</Text>

        <Pressable
          style={({ pressed }) => [styles.btnPrimary, pressed && styles.btnPressed]}
          onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.btnPrimaryText}>Iniciar sesión</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.btnSecondary, pressed && styles.btnPressed]}
          onPress={() => router.push('/(auth)/register')}>
          <Text style={styles.btnSecondaryText}>Crear cuenta</Text>
        </Pressable>

        <Text style={styles.legal}>
          Al continuar aceptas nuestros{' '}
          <Text style={styles.legalLink}>Términos y Condiciones</Text>
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.bg,
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  heroChar: {
    fontSize: 88,
    color: Brand.jadeLight,
    lineHeight: 100,
  },
  brand: {
    fontSize: 42,
    fontWeight: '700',
    color: Brand.gold,
    letterSpacing: 10,
  },
  tagline: {
    fontSize: 15,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  cta: {
    gap: 12,
    paddingBottom: 8,
  },
  ctaTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Brand.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  btnPrimary: {
    backgroundColor: Brand.jade,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  btnSecondary: {
    borderWidth: 1.5,
    borderColor: Brand.gold,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  btnSecondaryText: {
    color: Brand.gold,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  btnPressed: {
    opacity: 0.75,
  },
  legal: {
    fontSize: 12,
    color: Brand.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  legalLink: {
    color: Brand.jadeLight,
  },
});
