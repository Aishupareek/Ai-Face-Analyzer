import { HistoryItem, UserPrivacySettings } from '../types/history';

const STORAGE_KEYS = {
  HISTORY: 'ai_face_analyzer_history',
  SETTINGS: 'ai_face_analyzer_privacy_settings',
};

const DEFAULT_SETTINGS: UserPrivacySettings = {
  allowLocalHistory: true,
  allowBackendSkinInference: true,
  saveCaptureConditionNotes: true,
  anonymizeExportReports: true,
};

export function getPrivacySettings(): UserPrivacySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function savePrivacySettings(settings: Partial<UserPrivacySettings>): UserPrivacySettings {
  const current = getPrivacySettings();
  const updated = { ...current, ...settings };
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save privacy settings to localStorage:', e);
  }
  return updated;
}

export function getHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveHistoryItem(item: HistoryItem): boolean {
  const settings = getPrivacySettings();
  if (!settings.allowLocalHistory) {
    return false;
  }

  try {
    const current = getHistory();
    // Prepend new item
    const updated = [item, ...current].slice(0, 50); // Keep max 50 items
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    return true;
  } catch (e) {
    console.error('Failed to save analysis history item:', e);
    return false;
  }
}

export function deleteHistoryItem(id: string): void {
  try {
    const current = getHistory();
    const filtered = current.filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to delete history item:', e);
  }
}

export function clearAllHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
  } catch (e) {
    console.error('Failed to clear history:', e);
  }
}
