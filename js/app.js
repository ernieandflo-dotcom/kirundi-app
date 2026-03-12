import { storage } from './storage.js';
import { UI } from './ui.js';
import { lessons } from './data.js';

class KirundiApp {
  constructor() {
    this.currentView = 'lessons';
    this.init();
  }

  async init() {
    await storage.init();
    this.setupEventListeners();
    this.loadView('lessons');
    this.updateProgressBar();
    this.setupRandomGreeting();
  }

  setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const view = e.target.dataset.view;
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.loadView(view);
      });
    });

    // New greeting button
    document.getElementById('new-greeting')?.addEventListener('click', () => {
      this.setRandomGreeting();
    });

    // Global click handler for dynamic elements
    document.addEventListener('click', async (e) => {
      // Lesson cards
      if (e.target.closest('.lesson-card')) {
        const card = e.target.closest('.lesson-card');
        const lessonId = card.dataset.lessonId;
        await this.loadLessonDetail(lessonId);
      }

      // Back button
      if (e.target.closest('.back-btn')) {
        this.loadView('lessons');
      }

      // Mark complete
      if (e.target.closest('#markComplete')) {
        const btn = e.target.closest('#markComplete');
        const lessonId = btn.dataset.lesson;
        await storage.markLessonComplete(parseInt(lessonId));
        btn.textContent = '✓ Completed';
        this.updateProgressBar();
      }

      // Reveal answer
      if (e.target.closest('.reveal-btn')) {
        const btn = e.target.closest('.reveal-btn');
        const exerciseId = btn.dataset.exercise;
        const answerEl = document.getElementById(`answer-${exerciseId}`);
        if (answerEl) {
          answerEl.style.display = answerEl.style.display === 'none' ? 'block' : 'none';
          btn.textContent = answerEl.style.display === 'none' ? 'Show Answer' : 'Hide Answer';
        }
      }

      // Category buttons
      if (e.target.closest('.category-btn')) {
        const btn = e.target.closest('.category-btn');
        const category = btn.dataset.category;
        document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const html = await UI.renderVocabulary(category);
        document.getElementById('content-area').innerHTML = html;
        this.setupVocabularySearch();
      }

      // Practice options
      if (e.target.closest('.option-btn')) {
        this.handlePracticeAnswer(e.target);
      }

      // Next practice question
      if (e.target.closest('#nextQuestion')) {
        this.loadPracticeQuestion();
      }

      // Reset practice
      if (e.target.closest('#resetPractice')) {
        this.resetPractice();
      }
    });

    // Search functionality
    document.addEventListener('input', (e) => {
      if (e.target.id === 'lessonSearch') {
        this.filterLessons(e.target.value);
      }
      if (e.target.id === 'vocabSearch') {
        this.filterVocabulary(e.target.value);
      }
    });
  }

  async loadView(view) {
    this.currentView = view;
    const content = document.getElementById('content-area');
    
    switch(view) {
      case 'lessons':
        content.innerHTML = await UI.renderLessons();
        break;
      case 'vocabulary':
        content.innerHTML = await UI.renderVocabulary('all');
        break;
      case 'phrases':
        content.innerHTML = UI.renderPhrases();
        break;
      case 'grammar':
        content.innerHTML = UI.renderGrammar();
        break;
      case 'practice':
        content.innerHTML = UI.renderPractice();
        this.loadPracticeQuestion();
        break;
      case 'classes':
        content.innerHTML = UI.renderClasses();
        break;
    }
  }

  async loadLessonDetail(lessonId) {
    const content = document.getElementById('content-area');
    content.innerHTML = await UI.renderLessonDetail(lessonId);
  }

  filterLessons(query) {
    const cards = document.querySelectorAll('.lesson-card');
    const lowerQuery = query.toLowerCase();
    
    cards.forEach(card => {
      const title = card.querySelector('.lesson-title')?.textContent.toLowerCase() || '';
      const number = card.querySelector('.lesson-number')?.textContent.toLowerCase() || '';
      
      if (title.includes(lowerQuery) || number.includes(lowerQuery)) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  }

  filterVocabulary(query) {
    const cards = document.querySelectorAll('.vocab-card');
    const lowerQuery = query.toLowerCase();
    
    cards.forEach(card => {
      const word = card.querySelector('.vocab-word')?.textContent.toLowerCase() || '';
      const meaning = card.querySelector('.vocab-meaning')?.textContent.toLowerCase() || '';
      
      if (word.includes(lowerQuery) || meaning.includes(lowerQuery)) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  }

  setupVocabularySearch() {
    // Search is handled by global input listener
  }

  async updateProgressBar() {
    const progress = await storage.getAllProgress();
    const completedCount = progress.filter(p => p.completed).length;
    const percent = (completedCount / lessons.length) * 100;
    
    document.getElementById('progress-fill').style.width = `${percent}%`;
    document.getElementById('progress-text').textContent = `${completedCount}/${lessons.length} lessons`;
  }

  setupRandomGreeting() {
    this.setRandomGreeting();
    // Change greeting every 30 seconds
    setInterval(() => this.setRandomGreeting(), 30000);
  }

  setRandomGreeting() {
    const allPhrases = kirundiData.commonPhrases.flatMap(c => c.phrases);
    const random = allPhrases[Math.floor(Math.random() * allPhrases.length)];
    document.getElementById('random-greeting').textContent = random.kirundi;
    document.getElementById('random-greeting').title = random.english;
  }

  // Practice functionality
  practiceQuestions = [
    {
      question: "How do you say 'The man is working' in Kirundi?",
      options: ["Umugabo arakora.", "Umugabo ararima.", "Umugabo aragenda.", "Umugabo ararya."],
      correct: 0,
      explanation: "'Gukora' means 'to work'. 'Arakora' = he is working."
    },
    {
      question: "What is the plural of 'umwana' (child)?",
      options: ["abana", "abantu", "abahungu", "abakobwa"],
      correct: 0,
      explanation: "Class 1 plural prefix is 'aba-': umwana → abana"
    },
    {
      question: "How do you say 'Good morning' in Kirundi?",
      options: ["Mwirwe", "Bwakeye", "N'amahoro", "N'agasaga"],
      correct: 1,
      explanation: "'Bwakeye' is the greeting used the first time you see someone."
    },
    {
      question: "What is the singular prefix for Class 1 nouns?",
      options: ["umu-", "aba-", "iki-", "in-"],
      correct: 0,
      explanation: "Class 1 (people) singular prefix is 'umu-' (e.g., umugabo, umugore)"
    },
    {
      question: "How do you say 'my child' in Kirundi?",
      options: ["umwana wawe", "umwana wanje", "umwana wiwe", "umwana wacu"],
      correct: 1,
      explanation: "'wanje' means 'my'. umwana wanje = my child"
    },
    {
      question: "What does 'N'amahoro' mean?",
      options: ["Good morning", "It is peace / All is well", "Goodbye", "How are you?"],
      correct: 1,
      explanation: "'N'amahoro' is a response meaning 'It is peace' or 'All is well'."
    },
    {
      question: "Which class contains nouns that are names of people?",
      options: ["Class 1", "Class 2", "Class 3", "Class 4"],
      correct: 0,
      explanation: "Class 1 contains only nouns which are names of people (umu-/aba-)."
    },
    {
      question: "How do you say 'they are working'?",
      options: ["arakora", "barakora", "turakora", "urakora"],
      correct: 1,
      explanation: "'ba-' is the plural prefix for 'they'. barakora = they are working."
    }
  ];

  practiceStats = {
    total: 0,
    correct: 0,
    currentIndex: 0
  };

  async loadPracticeQuestion() {
    const q = this.practiceQuestions[this.practiceStats.currentIndex];
    const card = document.getElementById('practiceCard');
    
    if (!card) return;
    
    let html = `
      <div class="question-text">${q.question}</div>
      <div class="options-grid" id="practiceOptions">
    `;
    
    q.options.forEach((opt, i) => {
      html += `<button class="option-btn" data-opt-index="${i}">${opt}</button>`;
    });
    
    html += `</div>`;
    html += `<div id="practiceFeedback"></div>`;
    html += `
      <div style="display: flex; gap: 10px; justify-content: center; margin-top: 20px;">
        <button class="reset-btn" id="resetPractice">Reset</button>
      </div>
    `;
    
    card.innerHTML = html;
    this.updatePracticeStats();
  }

  handlePracticeAnswer(btn) {
    const selectedIndex = parseInt(btn.dataset.optIndex);
    const q = this.practiceQuestions[this.practiceStats.currentIndex];
    const isCorrect = selectedIndex === q.correct;
    
    // Disable all options
    document.querySelectorAll('.option-btn').forEach(opt => {
      opt.disabled = true;
    });
    
    // Mark selected
    btn.classList.add(isCorrect ? 'selected-correct' : 'selected-incorrect');
    
    // If incorrect, also highlight correct answer
    if (!isCorrect) {
      document.querySelectorAll('.option-btn')[q.correct].classList.add('selected-correct');
    }
    
    // Update stats
    this.practiceStats.total++;
    if (isCorrect) this.practiceStats.correct++;
    this.updatePracticeStats();
    
    // Show feedback
    const feedback = document.getElementById('practiceFeedback');
    feedback.innerHTML = `
      <div class="feedback ${isCorrect ? 'correct' : 'incorrect'}">
        <strong>${isCorrect ? '✓ Correct!' : '✗ Incorrect'}</strong><br>
        ${q.explanation || ''}
      </div>
      <button class="next-btn" id="nextQuestion">Next Question →</button>
    `;
  }

  resetPractice() {
    this.practiceStats = { total: 0, correct: 0, currentIndex: 0 };
    this.practiceStats.currentIndex = Math.floor(Math.random() * this.practiceQuestions.length);
    this.loadPracticeQuestion();
  }

  updatePracticeStats() {
    const statsEl = document.getElementById('practiceStats');
    if (statsEl) {
      statsEl.textContent = `Score: ${this.practiceStats.correct}/${this.practiceStats.total}`;
    }
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new KirundiApp();
});