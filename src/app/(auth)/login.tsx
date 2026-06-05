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

import { Brand } from '@/constants/theme';
import { login, logout, getAuthErrorMessage } from '@/services/auth';
import { JadeAlert, useJadeAlert } from '@/components/JadeAlert';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { alertProps, showAlert } = useJadeAlert();

  async function handleLogin() {
    if (!email.trim() || !password) {
      showAlert({ type: 'warning', title: 'Campos requeridos', message: 'Ingresa tu correo y contraseña para continuar.' });
      return;
    }
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      await user.reload();
      if (!user.emailVerified) {
        await logout();
        showAlert({
          type: 'warning',
          title: 'Correo sin verificar',
          message: 'Debes verificar tu correo antes de continuar.\n\nRevisa tu bandeja de entrada o la carpeta de spam.',
        });
        return;
      }
      const firstName = user.displayName?.split(' ')[0] ?? 'Bienvenida';
      router.replace({ pathname: '/(tabs)/menu', params: { welcome: firstName } });
    } catch (e: any) {
      showAlert({ type: 'error', title: 'Error al iniciar sesión', message: getAuthErrorMessage(e.code) });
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
          <Text style={styles.title}>Iniciar sesión</Text>
          <Text style={styles.subtitle}>Ingresa a tu cuenta JadeWok</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Correo electrónico</Text>
            <TextInput
              style={styles.input}
              placeholder="tu@correo.com"
              placeholderTextColor={Brand.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={setEmail}
              editable={!loading}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={Brand.textMuted}
              secureTextEntry
              autoComplete="password"
              value={password}
              onChangeText={setPassword}
              editable={!loading}
              onSubmitEditing={handleLogin}
            />
          </View>

          <Pressable onPress={() => router.push('/(auth)/forgot-password')}>
            <Text style={styles.forgot}>¿Olvidaste tu contraseña?</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.btnPrimary, (pressed || loading) && { opacity: 0.75 }]}
            onPress={handleLogin}
            disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnPrimaryText}>Entrar</Text>}
          </Pressable>

          <Pressable onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.registerText}>
              ¿No tienes cuenta?{' '}
              <Text style={styles.registerLink}>Regístrate</Text>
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
  header: { gap: 8, paddingTop: 8 },
  back: { marginBottom: 8 },
  backText: { color: Brand.jadeLight, fontSize: 15, fontWeight: '500' },
  title: { fontSize: 32, fontWeight: '700', color: Brand.textPrimary },
  subtitle: { fontSize: 15, color: Brand.textSecondary },
  form: { gap: 20 },
  field: { gap: 8 },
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
  forgot: { color: Brand.jadeLight, fontSize: 14, textAlign: 'right' },
  footer: { gap: 16, paddingBottom: 8 },
  btnPrimary: {
    backgroundColor: Brand.jade,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  btnPrimaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', letterSpacing: 0.3 },
  registerText: { color: Brand.textSecondary, fontSize: 14, textAlign: 'center' },
  registerLink: { color: Brand.gold, fontWeight: '600' },
});
