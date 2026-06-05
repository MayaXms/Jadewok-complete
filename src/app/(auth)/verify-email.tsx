import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Brand } from '@/constants/theme';
import { sendVerificationEmail, refreshEmailVerified, logout } from '@/services/auth';

export default function VerifyEmailScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState('');

  async function handleCheckVerified() {
    setChecking(true);
    setError('');
    try {
      const verified = await refreshEmailVerified();
      if (verified) {
        router.replace('/(tabs)/menu');
      } else {
        setError('Aún no hemos detectado la verificación. Revisa tu bandeja de entrada.');
      }
    } catch {
      setError('Error al verificar. Intenta de nuevo.');
    } finally {
      setChecking(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setError('');
    try {
      await sendVerificationEmail();
      setResent(true);
      setTimeout(() => setResent(false), 5000);
    } catch {
      setError('No se pudo reenviar. Intenta más tarde.');
    } finally {
      setResending(false);
    }
  }

  async function handleBack() {
    await logout();
    router.replace('/(auth)/login');
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Brand.bg} />

      <View style={styles.inner}>
        <View style={styles.iconWrapper}>
          <Ionicons name="mail-outline" size={64} color={Brand.jadeLight} />
        </View>

        <Text style={styles.title}>Verifica tu correo</Text>
        <Text style={styles.subtitle}>
          Enviamos un enlace de verificación a:
        </Text>
        <Text style={styles.email}>{email}</Text>

        <View style={styles.steps}>
          <View style={styles.step}>
            <Text style={styles.stepNum}>1</Text>
            <Text style={styles.stepText}>Abre el correo que te enviamos</Text>
          </View>
          <View style={styles.step}>
            <Text style={styles.stepNum}>2</Text>
            <Text style={styles.stepText}>Haz clic en el enlace de verificación</Text>
          </View>
          <View style={styles.step}>
            <Text style={styles.stepNum}>3</Text>
            <Text style={styles.stepText}>Regresa aquí y presiona el botón</Text>
          </View>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {resent && (
          <View style={styles.resentBanner}>
            <Ionicons name="checkmark-circle" size={16} color={Brand.jadeLight} />
            <Text style={styles.resentText}>Correo reenviado correctamente</Text>
          </View>
        )}

        <Pressable
          style={({ pressed }) => [styles.btnPrimary, (pressed || checking) && { opacity: 0.75 }]}
          onPress={handleCheckVerified}
          disabled={checking}>
          {checking
            ? <ActivityIndicator color="#fff" />
            : (
              <>
                <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                <Text style={styles.btnPrimaryText}>Ya verifiqué mi correo</Text>
              </>
            )}
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.btnSecondary, (pressed || resending) && { opacity: 0.75 }]}
          onPress={handleResend}
          disabled={resending}>
          {resending
            ? <ActivityIndicator color={Brand.jadeLight} />
            : (
              <>
                <Ionicons name="refresh-outline" size={18} color={Brand.jadeLight} />
                <Text style={styles.btnSecondaryText}>Reenviar correo</Text>
              </>
            )}
        </Pressable>

        <Pressable onPress={handleBack}>
          <Text style={styles.backText}>← Volver al inicio de sesión</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.bg,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 28,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  iconWrapper: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: Brand.bgCard,
    borderWidth: 1,
    borderColor: Brand.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginBottom: -8,
  },
  email: {
    fontSize: 15,
    fontWeight: '600',
    color: Brand.gold,
    textAlign: 'center',
  },
  steps: {
    alignSelf: 'stretch',
    backgroundColor: Brand.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    padding: 16,
    gap: 14,
    marginVertical: 8,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Brand.jadeDark,
    borderWidth: 1,
    borderColor: Brand.jade,
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 13,
    fontWeight: '700',
    color: Brand.jadeLight,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: Brand.textSecondary,
  },
  error: {
    color: '#E05252',
    fontSize: 13,
    textAlign: 'center',
    backgroundColor: '#E0525215',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'stretch',
  },
  resentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#52B78815',
    borderWidth: 1,
    borderColor: Brand.jade,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  resentText: {
    color: Brand.jadeLight,
    fontSize: 13,
    fontWeight: '500',
  },
  btnPrimary: {
    backgroundColor: Brand.jade,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    alignSelf: 'stretch',
    minHeight: 52,
  },
  btnPrimaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  btnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Brand.jade,
    alignSelf: 'stretch',
    minHeight: 48,
  },
  btnSecondaryText: {
    color: Brand.jadeLight,
    fontSize: 15,
    fontWeight: '600',
  },
  backText: {
    color: Brand.textMuted,
    fontSize: 14,
    marginTop: 4,
  },
});
