// IndexedDB wrapper for lesson progress
class KirundiStorage {
  constructor() {
    this.dbName = 'KirundiDB';
    this.dbVersion = 1;
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Store for lesson progress
        if (!db.objectStoreNames.contains('lessons')) {
          const lessonStore = db.createObjectStore('lessons', { keyPath: 'lessonId' });
          lessonStore.createIndex('completed', 'completed', { unique: false });
        }
        
        // Store for vocabulary mastery
        if (!db.objectStoreNames.contains('vocabulary')) {
          const vocabStore = db.createObjectStore('vocabulary', { keyPath: 'wordId' });
          vocabStore.createIndex('mastery', 'mastery', { unique: false });
        }
        
        // Store for user settings
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
        
        // Store for practice history
        if (!db.objectStoreNames.contains('practice')) {
          db.createObjectStore('practice', { keyPath: 'id', autoIncrement: true });
        }
      };
    });
  }

  async markLessonComplete(lessonId) {
    const tx = this.db.transaction('lessons', 'readwrite');
    const store = tx.objectStore('lessons');
    await store.put({
      lessonId,
      completed: true,
      completedAt: new Date().toISOString(),
      lastAccessed: new Date().toISOString()
    });
  }

  async getLessonProgress(lessonId) {
    const tx = this.db.transaction('lessons', 'readonly');
    const store = tx.objectStore('lessons');
    return store.get(lessonId);
  }

  async getAllProgress() {
    const tx = this.db.transaction('lessons', 'readonly');
    const store = tx.objectStore('lessons');
    return store.getAll();
  }

  async updateVocabularyMastery(wordId, correct) {
    const tx = this.db.transaction('vocabulary', 'readwrite');
    const store = tx.objectStore('vocabulary');
    const existing = await store.get(wordId);
    
    await store.put({
      wordId,
      correct: (existing?.correct || 0) + (correct ? 1 : 0),
      total: (existing?.total || 0) + 1,
      lastPracticed: new Date().toISOString()
    });
  }

  async saveSetting(key, value) {
    const tx = this.db.transaction('settings', 'readwrite');
    const store = tx.objectStore('settings');
    await store.put({ key, value });
  }

  async getSetting(key) {
    const tx = this.db.transaction('settings', 'readonly');
    const store = tx.objectStore('settings');
    const result = await store.get(key);
    return result?.value;
  }
}

export const storage = new KirundiStorage();