// Native Android bridge powered by Capacitor (gracefully no-ops in web browsers)
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export const isNativeAndroid = () =>
  Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

export async function syncStatusBar(theme = 'light') {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const isDark = theme === 'dark';
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
    await StatusBar.setBackgroundColor({ color: isDark ? '#111110' : '#FAF8F4' });
  } catch {
    // ignore on unsupported WebViews
  }
}

export async function hapticTap() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // noop
  }
}

export async function hapticHeavy() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Heavy });
  } catch {
    // noop
  }
}

export async function hapticSuccess() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch {
    // noop
  }
}

export function registerAndroidBackHandler(onBack) {
  if (!isNativeAndroid()) return () => {};
  let handle = null;
  let cancelled = false;
  CapApp.addListener('backButton', ({ canGoBack }) => {
    const handled = onBack();
    if (!handled && !canGoBack) {
      CapApp.exitApp();
    }
  }).then((h) => {
    if (cancelled) h.remove();
    else handle = h;
  });
  return () => {
    cancelled = true;
    if (handle) handle.remove();
  };
}
