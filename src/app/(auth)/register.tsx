import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Brand } from '@/constants/theme';
import { register, sendVerificationEmail, validateEmail, getAuthErrorMessage } from '@/services/auth';
import { JadeAlert, useJadeAlert } from '@/components/JadeAlert';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const { alertProps, showAlert } = useJadeAlert();

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password) {
      showAlert({ type: 'warning', title: 'Campos requeridos', message: 'Nombre, correo y contraseña son obligatorios.' });
      return;
    }
    if (password !== confirm) {
      showAlert({ type: 'error', title: 'Contraseñas distintas', message: 'Las contraseñas que ingresaste no coinciden. Inténtalo de nuevo.' });
      return;
    }
    if (password.length < 6) {
      showAlert({ type: 'warning', title: 'Contraseña muy corta', message: 'La contraseña debe tener al menos 6 caracteres.' });
      return;
    }
    const emailError = validateEmail(email);
    if (emailError) {
      showAlert({ type: 'error', title: 'Correo inválido', message: emailError });
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, phone.trim());
      await sendVerificationEmail();
      router.replace({ pathname: '/(auth)/verify-email', params: { email: email.trim() } });
    } catch (e: any) {
      showAlert({ type: 'error', title: 'Error al registrar', message: getAuthErrorMessage(e.code) });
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
          <Text style={styles.title}>Crear cuenta</Text>
          <Text style={styles.subtitle}>Regístrate y comienza a pedir</Text>
        </View>

        <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
          <View style={styles.formInner}>
            <View style={styles.field}>
              <Text style={styles.label}>Nombre completo</Text>
              <TextInput
                style={styles.input}
                placeholder="Tu nombre"
                placeholderTextColor={Brand.textMuted}
                autoCapitalize="words"
                autoComplete="name"
                value={name}
                onChangeText={setName}
                editable={!loading}
              />
            </View>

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
              <Text style={styles.label}>Teléfono <Text style={styles.optional}>(opcional)</Text></Text>
              <TextInput
                style={styles.input}
                placeholder="+502 0000-0000"
                placeholderTextColor={Brand.textMuted}
                keyboardType="phone-pad"
                autoComplete="tel"
                value={phone}
                onChangeText={setPhone}
                editable={!loading}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Contraseña</Text>
              <TextInput
                style={styles.input}
                placeholder="Mínimo 6 caracteres"
                placeholderTextColor={Brand.textMuted}
                secureTextEntry
                autoComplete="new-password"
                value={password}
                onChangeText={setPassword}
                editable={!loading}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Confirmar contraseña</Text>
              <TextInput
                style={styles.input}
                placeholder="Repite tu contraseña"
                placeholderTextColor={Brand.textMuted}
                secureTextEntry
                value={confirm}
                onChangeText={setConfirm}
                editable={!loading}
              />
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.btnPrimary, (pressed || loading) && { opacity: 0.75 }]}
            onPress={handleRegister}
            disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnPrimaryText}>Crear cuenta</Text>}
          </Pressable>

          <Pressable onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.loginText}>
              ¿Ya tienes cuenta?{' '}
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
  inner: { flex: 1, paddingHorizontal: 28, paddingVertical: 16 },
  header: { gap: 8, paddingTop: 8, marginBottom: 24 },
  back: { marginBottom: 8 },
  backText: { color: Brand.jadeLight, fontSize: 15, fontWeight: '500' },
  title: { fontSize: 32, fontWeight: '700', color: Brand.textPrimary },
  subtitle: { fontSize: 15, color: Brand.textSecondary },
  form: { flex: 1 },
  formInner: { gap: 20, paddingBottom: 16 },
  field: { gap: 8 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  optional: { textTransform: 'none', fontWeight: '400', opacity: 0.6 },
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
  footer: { gap: 16, paddingTop: 16, paddingBottom: 8 },
  btnPrimary: {
    backgroundColor: Brand.jade,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  btnPrimaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', letterSpacing: 0.3 },
  loginText: { color: Brand.textSecondary, fontSize: 14, textAlign: 'center' },
  loginLink: { color: Brand.gold, fontWeight: '600' },
});
