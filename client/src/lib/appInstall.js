import { Capacitor } from '@capacitor/core';
import api from './api';
import { APP_VERSION_NAME } from './appVersion';

const INSTALL_KEY = 'geminitrades_install_id';

function getInstallId() {
  try {
    const existing = localStorage.getItem(INSTALL_KEY);
    if (existing) return existing;

    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `inst-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    localStorage.setItem(INSTALL_KEY, id);
    return id;
  } catch {
    return `temp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

/*
 * Registers this app install with the server on every app launch.
 * Only runs inside the native app (not on the website), so the admin
 * install count reflects actual app installs.
 */
export async function trackAppInstall() {
  if (!Capacitor.isNativePlatform()) return;

  try {
    await api.post('/app/install', {
      install_id: getInstallId(),
      platform: Capacitor.getPlatform(),
      app_version: APP_VERSION_NAME,
    });
  } catch {
    /* analytics must never break the app */
  }
}
