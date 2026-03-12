// Minimal IndexedDB promises wrapper
const idb = {
  async open(name, version, upgradeCallback) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(name, version);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      request.onupgradeneeded = (event) => {
        if (upgradeCallback) upgradeCallback(request.result, event);
      };
    });
  }
};

export default idb;