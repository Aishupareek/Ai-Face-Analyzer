import { describe, it, expect, beforeEach } from 'vitest';
import {
  getPrivacySettings,
  savePrivacySettings,
  getHistory,
  saveHistoryItem,
  deleteHistoryItem,
  clearAllHistory,
} from './storage';
import { HistoryItem } from '../types/history';

// In-memory localStorage mock for node test environment
class LocalStorageMock {
  private store: Record<string, string> = {};

  clear() {
    this.store = {};
  }
  getItem(key: string) {
    return this.store[key] || null;
  }
  setItem(key: string, value: string) {
    this.store[key] = String(value);
  }
  removeItem(key: string) {
    delete this.store[key];
  }
}

globalThis.localStorage = new LocalStorageMock() as unknown as Storage;

describe('Local Storage & Privacy Manager', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns default privacy settings when storage is empty', () => {
    const settings = getPrivacySettings();
    expect(settings.allowLocalHistory).toBe(true);
    expect(settings.anonymizeExportReports).toBe(true);
  });

  it('saves and updates privacy settings', () => {
    savePrivacySettings({ allowLocalHistory: false });
    const updated = getPrivacySettings();
    expect(updated.allowLocalHistory).toBe(false);
    expect(updated.anonymizeExportReports).toBe(true);
  });

  it('saves history items when allowLocalHistory is true', () => {
    const item: HistoryItem = {
      id: 'test_123',
      timestamp: new Date().toISOString(),
      dateFormatted: 'Oct 28, 2026',
      faceShape: 'Oval',
      confidenceScore: 0.82,
      lengthToWidthRatio: 1.34,
      jawToCheekRatio: 0.81,
      foreheadToJawRatio: 1.15,
      detectedFeaturesCount: 2,
    };

    const saved = saveHistoryItem(item);
    expect(saved).toBe(true);

    const history = getHistory();
    expect(history.length).toBe(1);
    expect(history[0].id).toBe('test_123');
    expect(history[0].faceShape).toBe('Oval');
  });

  it('does NOT save history when user has opted out of local history', () => {
    savePrivacySettings({ allowLocalHistory: false });

    const item: HistoryItem = {
      id: 'optout_test',
      timestamp: new Date().toISOString(),
      dateFormatted: 'Oct 28, 2026',
      faceShape: 'Round',
      confidenceScore: 0.79,
      lengthToWidthRatio: 1.12,
      jawToCheekRatio: 0.78,
      foreheadToJawRatio: 1.10,
      detectedFeaturesCount: 0,
    };

    const saved = saveHistoryItem(item);
    expect(saved).toBe(false);

    const history = getHistory();
    expect(history.length).toBe(0);
  });

  it('deletes an individual history item by ID', () => {
    const item1: HistoryItem = {
      id: 'item_1',
      timestamp: new Date().toISOString(),
      dateFormatted: 'Oct 28, 2026',
      faceShape: 'Oval',
      confidenceScore: 0.8,
      lengthToWidthRatio: 1.3,
      jawToCheekRatio: 0.8,
      foreheadToJawRatio: 1.1,
      detectedFeaturesCount: 1,
    };
    const item2: HistoryItem = {
      id: 'item_2',
      timestamp: new Date().toISOString(),
      dateFormatted: 'Oct 28, 2026',
      faceShape: 'Square',
      confidenceScore: 0.85,
      lengthToWidthRatio: 1.05,
      jawToCheekRatio: 0.9,
      foreheadToJawRatio: 1.05,
      detectedFeaturesCount: 0,
    };

    saveHistoryItem(item1);
    saveHistoryItem(item2);
    expect(getHistory().length).toBe(2);

    deleteHistoryItem('item_1');
    const remaining = getHistory();
    expect(remaining.length).toBe(1);
    expect(remaining[0].id).toBe('item_2');
  });

  it('clears all history upon request', () => {
    saveHistoryItem({
      id: 'clear_me',
      timestamp: new Date().toISOString(),
      dateFormatted: 'Oct 28, 2026',
      faceShape: 'Heart',
      confidenceScore: 0.85,
      lengthToWidthRatio: 1.25,
      jawToCheekRatio: 0.75,
      foreheadToJawRatio: 1.35,
      detectedFeaturesCount: 3,
    });
    expect(getHistory().length).toBe(1);

    clearAllHistory();
    expect(getHistory().length).toBe(0);
  });
});
