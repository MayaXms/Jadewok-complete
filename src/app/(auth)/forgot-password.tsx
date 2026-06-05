import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Brand } from '@/constants/theme';
import { resetPassword, validateEmail, getAuthErrorMessage } from '@/services/auth';
import { JadeAlert, useJadeAlert } from '@/components/JadeAlert';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { alertProps, showAlert } = useJadeAlert();

  async function handleReset() {
    if (!email.trim()) {
      showAlert({ type: 'warning', title: 'Campo requerido', message: 'Ingresa tu correo electrónico para continuar.' });
      return;
    }
    const emailError = validateEmail(email);
    if (emailError) {
      showAlert({ type: 'error', title: 'Correo inválido', message: emailError });
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email.trim());
      showAlert({
        type: 'success',
        title: 'Correo enviado',
        message: `Enviamos un enlace para restablecer tu contraseña a:\n\n${email.trim()}\n\nRevisa tu bandeja de entrada o la carpeta de spam.`,
        confirmText: 'Ir al login',
        hideCancel: true,
        onConfirm: () => router.replace('/(auth)/login'),
      });
    } catch (e: any) {
      showAlert({ type: 'error', title: 'Error', message: getAuthErrorMessage(e.code) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Brand.bg} />
      <JadeAlert {...alertProps} />

      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>

        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.back}>
            <Text style={styles.backText}>← Volver</Text>
          </Pressable>

          <View style={styles.iconWrapper}>
            <Ionicons name="lock-open-outline" size={36} color={Brand.jadeLight} />
          </View>

          <Text style={styles.title}>¿Olvidaste tu{'\n'}contraseña?</Text>
          <Text style={styles.subtitle}>
            Ingresa tu correo y te enviamos un enlace para restablecerla.
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput
            style={styles.input}
            placeholder="tu@correo.com"
            placeholderTextColor={Brand.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoFocus
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            onSubmitEditing={handleReset}
          />
        </View>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.btnPrimary, (pressed || loading) && { opacity: 0.75 }]}
            onPress={handleReset}
            disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : (
                <>
                  <Ionicons name="paper-plane-outline" size={18} color="#fff" />
                  <Text style={styles.btnPrimaryText}>Enviar enlace</Text>
                </>
              )}
          </Pressable>

          <Pressable onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.loginText}>
              ¿Recordaste tu contraseña?{' '}
              <Text style={styles.loginLink}>Inicia sesión</Text>
            </Text>
          </Pressable>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.bg },
  inner: { flex: 1, paddingHorizontal: 28, paddingVertical: 16, justifyContent: 'space-between' },
  header: { gap: 12, paddingTop: 8 },
  back: { marginBottom: 4 },
  backText: { color: Brand.jadeLight, fontSize: 15, fontWeight: '500' },
  iconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Brand.bgCard,
    borderWidth: 1,
    borderColor: Brand.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: Brand.textPrimary,
    lineHeight: 40,
  },
  subtitle: { fontSize: 15, color: Brand.textSecondary, lineHeight: 22 },
  form: { gap: 8 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: Brand.bgCard,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Brand.textPrimary,
  },
  footer: { gap: 16, paddingBottom: 8 },
  btnPrimary: {
    backgroundColor: Brand.jade,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    minHeight: 52,
  },
  btnPrimaryText: { color: '#fff', fontSize: 16, fontWeight: '600', letterSpacing: 0.3 },
  loginText: { color: Brand.textSecondary, fontSize: 14, textAlign: 'center' },
  loginLink: { color: Brand.gold, fontWeight: '600' },
});
