import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  BounceIn,
  FadeIn,
  FadeInDown,
  FadeInUp,
  FlipInEasyX,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
  ZoomInRotate,
} from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Brand } from '@/constants/theme';

type AlertType = 'error' | 'success' | 'warning' | 'info';

type AlertConfig = {
  type: AlertType;
  title: string;
  message: string;
  confirmText?: string;
  hideCancel?: boolean;
  autoDismiss?: number;
  onConfirm?: () => void;
};

type JadeAlertProps = AlertConfig & {
  visible: boolean;
  onClose: () => void;
};

const TYPE_CONFIG: Record<AlertType, { icon: string; color: string; bg: string }> = {
  error:   { icon: 'close-circle',        color: '#E05252',       bg: '#E0525220' },
  success: { icon: 'checkmark-circle',    color: Brand.jadeLight, bg: '#52B78820' },
  warning: { icon: 'warning',             color: Brand.gold,      bg: '#D4AF3720' },
  info:    { icon: 'information-circle',  color: '#60A5FA',       bg: '#60A5FA20' },
};

function iconEntering(type: AlertType) {
  switch (type) {
    case 'success': return BounceIn.delay(200).duration(700);
    case 'error':   return ZoomInRotate.delay(150).duration(400);
    case 'warning': return FlipInEasyX.delay(150).duration(450);
    case 'info':    return FadeInDown.delay(150).duration(400);
  }
}

export function JadeAlert({
  visible, type, title, message,
  confirmText, hideCancel, autoDismiss, onConfirm, onClose,
}: JadeAlertProps) {
  const cfg = TYPE_CONFIG[type];

  // Typewriter effect for title
  const [displayTitle, setDisplayTitle] = useState('');

  // Per-type post-entry animations
  const shakeX  = useSharedValue(0);
  const pulse    = useSharedValue(1);
  const wiggle   = useSharedValue(0);

  useEffect(() => {
    if (!visible) {
      setDisplayTitle('');
      shakeX.value = 0;
      pulse.value  = 1;
      wiggle.value = 0;
      return;
    }

    // Typewriter
    let i = 0;
    setDisplayTitle('');
    const interval = setInterval(() => {
      i++;
      setDisplayTitle(title.slice(0, i));
      if (i >= title.length) clearInterval(interval);
    }, 38);

    // Post-entry motion per type
    if (type === 'error') {
      shakeX.value = withDelay(500, withSequence(
        withTiming(-14, { duration: 55 }),
        withTiming(14,  { duration: 55 }),
        withTiming(-10, { duration: 55 }),
        withTiming(10,  { duration: 55 }),
        withTiming(-5,  { duration: 55 }),
        withTiming(0,   { duration: 55 }),
      ));
    } else if (type === 'success') {
      pulse.value = withDelay(600, withRepeat(
        withSequence(
          withTiming(1.18, { duration: 320 }),
          withTiming(1,    { duration: 320 }),
        ),
        3,
        false,
      ));
    } else if (type === 'warning') {
      wiggle.value = withDelay(500, withRepeat(
        withSequence(
          withTiming(-0.12, { duration: 75 }),
          withTiming(0.12,  { duration: 75 }),
          withTiming(-0.07, { duration: 75 }),
          withTiming(0.07,  { duration: 75 }),
          withTiming(0,     { duration: 75 }),
        ),
        2,
        false,
      ));
    }

    return () => clearInterval(interval);
  }, [visible, type, title]);

  useEffect(() => {
    if (!visible || !autoDismiss) return;
    const t = setTimeout(onClose, autoDismiss);
    return () => clearTimeout(t);
  }, [visible, autoDismiss]);

  const iconAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shakeX.value },
      { scale: pulse.value },
      { rotate: `${wiggle.value}rad` },
    ],
  }));

  function handleConfirm() {
    onConfirm?.();
    onClose();
  }

  return (
    <Modal transparent visible={visible} animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <Animated.View entering={FadeIn.duration(220)} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={hideCancel ? undefined : onClose} />
      </Animated.View>

      <View style={styles.centeredView} pointerEvents="box-none">
        <Animated.View entering={ZoomIn.duration(280).springify()} style={styles.card}>

          {/* Animated icon */}
          <Animated.View
            entering={iconEntering(type)}
            style={[styles.iconCircle, { backgroundColor: cfg.bg, borderColor: cfg.color + '55' }]}>
            <Animated.View style={iconAnimStyle}>
              <Ionicons name={cfg.icon as any} size={50} color={cfg.color} />
            </Animated.View>
          </Animated.View>

          {/* Typewriter title */}
          <Animated.View entering={FadeInDown.delay(250).duration(300)}>
            <Text style={styles.title}>{displayTitle}</Text>
          </Animated.View>

          {/* Message with fade stagger */}
          <Animated.View entering={FadeInDown.delay(350).duration(350)}>
            <Text style={styles.message}>{message}</Text>
          </Animated.View>

          {/* Buttons slide up */}
          <Animated.View entering={FadeInUp.delay(450).duration(350)} style={styles.buttons}>
            {onConfirm && (
              <Pressable
                style={({ pressed }) => [
                  styles.btnConfirm,
                  { backgroundColor: cfg.color },
                  pressed && { opacity: 0.8 },
                ]}
                onPress={handleConfirm}>
                <Text style={styles.btnConfirmText}>{confirmText ?? 'Aceptar'}</Text>
              </Pressable>
            )}
            {!hideCancel && (
              <Pressable
                style={({ pressed }) => [
                  styles.btnClose,
                  !onConfirm && styles.btnCloseSingle,
                  pressed && { opacity: 0.8 },
                ]}
                onPress={onClose}>
                <Text style={[styles.btnCloseText, !onConfirm && { color: '#fff' }]}>
                  {onConfirm ? 'Cancelar' : 'Entendido'}
                </Text>
              </Pressable>
            )}
          </Animated.View>

        </Animated.View>
      </View>
    </Modal>
  );
}

export function useJadeAlert() {
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState<AlertConfig>({
    type: 'info',
    title: '',
    message: '',
  });

  const showAlert = useCallback((cfg: AlertConfig) => {
    setConfig(cfg);
    setVisible(true);
  }, []);

  const hideAlert = useCallback(() => {
    setVisible(false);
  }, []);

  const alertProps: JadeAlertProps = {
    ...config,
    visible,
    onClose: hideAlert,
  };

  return { alertProps, showAlert, hideAlert };
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredView: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  card: {
    backgroundColor: Brand.bgSurface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Brand.border,
    padding: 28,
    alignItems: 'center',
    gap: 12,
    width: '100%',
    elevation: 20,
    boxShadow: '0px 8px 32px rgba(0,0,0,0.55)',
  },
  iconCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Brand.textPrimary,
    textAlign: 'center',
    minHeight: 28,
  },
  message: {
    fontSize: 14,
    color: Brand.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  buttons: {
    flexDirection: 'column',
    gap: 10,
    alignSelf: 'stretch',
    marginTop: 8,
  },
  btnConfirm: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnConfirmText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  btnClose: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: Brand.bgCard,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  btnCloseSingle: {
    backgroundColor: Brand.jade,
    borderColor: Brand.jade,
  },
  btnCloseText: {
    color: Brand.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
});
