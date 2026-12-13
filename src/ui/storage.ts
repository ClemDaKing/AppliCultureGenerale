// Adaptateur de stockage du navigateur, injecté dans core/records.
// Les erreurs (stockage interdit, quota) sont absorbées par core/records.
import type { StorageAdapter } from '../core/records';

export const browserStorage: StorageAdapter = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
};
