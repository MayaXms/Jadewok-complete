import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';

import { Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { logout } from '@/services/auth';
import { db } from '@/services/firebase';
import { JadeAlert, useJadeAlert } from '@/components/JadeAlert';

type UserData = {
  name: string;
  email: string;
  phone?: string;
  createdAt?: { seconds: number };
};

const MENU_ITEMS = [
  { icon: 'location-outline' as const, label: 'Mis direcciones' },
  { icon: 'card-outline' as const, label: 'Métodos de pago' },
  { icon: 'notifications-outline' as const, label: 'Notificaciones' },
  { icon: 'help-circle-outline' as const, label: 'Ayuda y soporte' },
  { icon: 'shield-checkmark-outline' as const, label: 'Privacidad' },
];

export default function ProfileScreen() {
  const { user } = useAuth();
  const { alertProps, showAlert } = useJadeAlert();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    getDoc(doc(db, 'users', user.uid))
      .then((snap) => { if (snap.exists()) setUserData(snap.data() as UserData); })
      .finally(() => setLoading(false));
  }, [user?.uid]);

  const displayName = userData?.name ?? user?.displayName ?? 'Usuario';
  const email = userData?.email ?? user?.email ?? '';
  const phone = userData?.phone;
  const initials = displayName.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);

  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('es', { year: 'numeric', month: 'long' })
    : null;

  function handleLogout() {
    showAlert({
      type: 'warning',
      title: 'Cerrar sesión',
      message: '¿Segura que quieres salir de tu cuenta?',
      confirmText: 'Sí, salir',
      onConfirm: async () => { await logout(); router.replace('/'); },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Brand.bg} />
      <JadeAlert {...alertProps} />

      <View style={styles.header}>
        <Text style={styles.title}>Mi Perfil</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={Brand.jadeLight} size="large" />
        </View>
      ) : (
        <>
          <View style={styles.avatar}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarChar}>{initials}</Text>
            </View>
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.email}>{email}</Text>
            {phone ? <Text style={styles.phone}>{phone}</Text> : null}
            {memberSince ? (
              <Text style={styles.member}>Miembro desde {memberSince}</Text>
            ) : null}
          </View>

          <View style={styles.menu}>
            {MENU_ITEMS.map((item, index) => (
              <Pressable
                key={item.label}
                style={({ pressed }) => [
                  styles.menuItem,
                  index === MENU_ITEMS.length - 1 && styles.menuItemLast,
                  pressed && { opacity: 0.7 },
                ]}>
                <Ionicons name={item.icon} size={20} color={Brand.jadeLight} />
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={Brand.textMuted} />
              </Pressable>
            ))}
          </View>

          <Pressable
            style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.75 }]}
            onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color="#E05252" />
            <Text style={styles.logoutText}>Cerrar sesión</Text>
          </Pressable>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.bg },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 22, fontWeight: '700', color: Brand.textPrimary },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  avatar: { alignItems: 'center', paddingVertical: 20, gap: 6 },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Brand.jadeDark,
    borderWidth: 2,
    borderColor: Brand.jade,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  avatarChar: { fontSize: 32, fontWeight: '700', color: Brand.jadeLight },
  name: { fontSize: 18, fontWeight: '700', color: Brand.textPrimary },
  email: { fontSize: 13, color: Brand.textSecondary },
  phone: { fontSize: 13, color: Brand.textMuted },
  member: { fontSize: 11, color: Brand.textMuted, marginTop: 2 },
  menu: {
    marginHorizontal: 20,
    backgroundColor: Brand.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Brand.border,
  },
  menuItemLast: { borderBottomWidth: 0 },
  menuLabel: { flex: 1, fontSize: 15, color: Brand.textPrimary, fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E05252',
  },
  logoutText: { color: '#E05252', fontSize: 15, fontWeight: '600' },
});
