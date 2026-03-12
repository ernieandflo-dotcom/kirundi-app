import { lessons } from './data.js';
import { storage } from './storage.js';

export const UI = {
  async renderLessons() {
    const progress = await storage.getAllProgress();
    const completedMap = progress.reduce((acc, p) => {
      if (p.completed) acc[p.lessonId] = true;
      return acc;
    }, {});

    let html = `
      <div class="lessons-header">
        <h2>📚 All Lessons (1-125)</h2>
        <input type="text" class="lesson-search" placeholder="🔍 Search lessons..." id="lessonSearch">
      </div>
      <div class="lessons-grid" id="lessonsGrid">
    `;

    lessons.forEach(lesson => {
      const isCompleted = completedMap[lesson.id];
      html += `
        <div class="lesson-card ${isCompleted ? 'completed' : ''}" data-lesson-id="${lesson.id}">
          <div class="lesson-number">Lesson ${lesson.id}</div>
          <div class="lesson-title">${lesson.title}</div>
          ${isCompleted ? '✓' : ''}
        </div>
      `;
    });

    html += `</div>`;
    return html;
  },

  async renderLessonDetail(lessonId) {
    const lesson = lessons.find(l => l.id === parseInt(lessonId));
    if (!lesson) return '<div>Lesson not found</div>';

    const progress = await storage.getLessonProgress(lessonId);
    const isCompleted = progress?.completed;

    let html = `
      <button class="back-btn" data-link href="/lessons">← Back to Lessons</button>
      <div class="lesson-detail">
        <h2>Lesson ${lesson.id}: ${lesson.title}</h2>
        <div class="lesson-content">${lesson.content}</div>
        
        <h3>Exercises</h3>
        <div id="exercises">
    `;

    lesson.exercises.forEach((ex, index) => {
      html += `
        <div class="exercise-item" id="exercise-${index}">
          <div class="exercise-question">${index + 1}. ${ex.question}</div>
          <button class="reveal-btn" data-exercise="${index}">Show Answer</button>
          <div class="exercise-answer" id="answer-${index}" style="display: none;">${ex.answer}</div>
        </div>
      `;
    });

    html += `
        </div>
        
        <h3>Vocabulary in this lesson</h3>
        <div class="vocab-mini-grid">
    `;

    lesson.vocabulary.forEach(word => {
      html += `<span class="class-badge">${word}</span>`;
    });

    html += `
        </div>
        
        <button class="complete-btn" id="markComplete" data-lesson="${lesson.id}">
          ${isCompleted ? '✓ Completed' : 'Mark as Complete'}
        </button>
      </div>
    `;

    return html;
  },

  async renderVocabulary(category = 'all') {
    const vocabData = {
      all: Object.values(kirundiData.vocabulary).flat(),
      people: kirundiData.vocabulary.people,
      animals: kirundiData.vocabulary.animals,
      body: kirundiData.vocabulary.body,
      home: kirundiData.vocabulary.home,
      food: kirundiData.vocabulary.food
    };

    const items = vocabData[category] || vocabData.all;

    let html = `
      <div class="vocab-header">
        <h2>📖 Vocabulary</h2>
        <input type="text" class="vocab-search" placeholder="🔍 Search words..." id="vocabSearch">
      </div>
      <div class="vocab-categories">
        <button class="category-btn ${category === 'all' ? 'active' : ''}" data-category="all">All</button>
        <button class="category-btn ${category === 'people' ? 'active' : ''}" data-category="people">People</button>
        <button class="category-btn ${category === 'animals' ? 'active' : ''}" data-category="animals">Animals</button>
        <button class="category-btn ${category === 'body' ? 'active' : ''}" data-category="body">Body</button>
        <button class="category-btn ${category === 'home' ? 'active' : ''}" data-category="home">Home</button>
        <button class="category-btn ${category === 'food' ? 'active' : ''}" data-category="food">Food</button>
      </div>
      <div class="vocab-grid" id="vocabGrid">
    `;

    items.forEach(item => {
      html += `
        <div class="vocab-card">
          <div class="vocab-word">
            ${item.kirundi}
            <span class="vocab-class">Class ${item.class || ''}</span>
          </div>
          ${item.plural ? `<div class="vocab-plural">pl. ${item.plural}</div>` : ''}
          <div class="vocab-meaning">${item.english}</div>
        </div>
      `;
    });

    html += `</div>`;
    return html;
  },

  renderPhrases() {
    let html = `
      <div class="phrases-container">
        <h2>💬 Common Kirundi Phrases</h2>
    `;

    kirundiData.commonPhrases.forEach(category => {
      html += `
        <div class="phrase-category">
          <h3>${category.category}</h3>
          <div class="phrase-list">
      `;
      
      category.phrases.forEach(phrase => {
        html += `
          <div class="phrase-item">
            <span class="kirundi-phrase">${phrase.kirundi}</span>
            <span class="english-phrase">${phrase.english}</span>
          </div>
        `;
      });
      
      html += `</div></div>`;
    });

    html += `</div>`;
    return html;
  },

  renderGrammar() {
    return `
      <div class="grammar-container">
        <h2>🔤 Grammar Reference</h2>
        
        <div class="grammar-section">
          <h3>Noun Class System</h3>
          <p>Kirundi has 10 noun classes. Each class has its own set of prefixes that determine agreements with verbs, adjectives, and possessives.</p>
          <table class="grammar-table">
            <tr>
              <th>Class</th>
              <th>Singular</th>
              <th>Plural</th>
              <th>Description</th>
            </tr>
            ${kirundiData.nounClasses.map(c => `
              <tr>
                <td>${c.number}</td>
                <td>${c.singular}</td>
                <td>${c.plural}</td>
                <td>${c.desc}</td>
              </tr>
            `).join('')}
          </table>
        </div>
        
        <div class="grammar-section">
          <h3>Verb Tenses</h3>
          <table class="grammar-table">
            <tr>
              <th>Tense</th>
              <th>Form</th>
              <th>Example (gukora)</th>
            </tr>
            <tr><td>-ra- Present</td><td>a-ra-kora</td><td>arakora (he works)</td></tr>
            <tr><td>Prefixless Present</td><td>a-kora</td><td>akora (he works - with object)</td></tr>
            <tr><td>Far Future</td><td>a-zo-kora</td><td>azokora (he will work)</td></tr>
            <tr><td>Ordinary Past</td><td>y-a-koze</td><td>yakoze (he worked - today)</td></tr>
            <tr><td>Far Past</td><td>y-ara-koze</td><td>yarakoze (he worked - before)</td></tr>
          </table>
        </div>
        
        <div class="grammar-section">
          <h3>Change-Down Rule (Dahl's Law)</h3>
          <div class="rule-box">
            <p>When the root of a word begins with c, f, h, k, p, s, t, the prefix <strong>k</strong> changes to <strong>g</strong> and <strong>t</strong> changes to <strong>d</strong>.</p>
            <p>Example: iki- + tabo = igitabo (book)</p>
            <p>This rule does NOT apply when k or t is preceded by a consonant.</p>
          </div>
        </div>
      </div>
    `;
  },

  renderPractice() {
    return `
      <div class="practice-container">
        <div class="practice-header">
          <h2>✍️ Practice</h2>
          <div class="practice-stats" id="practiceStats">Score: 0/0</div>
        </div>
        <div class="practice-card" id="practiceCard">
          <!-- Practice content loaded dynamically -->
          <div class="loading">Loading practice question...</div>
        </div>
      </div>
    `;
  },

  renderClasses() {
    return `
      <div class="classes-container">
        <h2>🏷️ Noun Classes Reference</h2>
        <div class="classes-grid">
          ${kirundiData.nounClasses.map(c => `
            <div class="class-card">
              <div class="class-header">
                <span class="class-number">${c.number}</span>
                <span class="class-name">${c.name}</span>
                <span class="class-prefixes">${c.singular} → ${c.plural}</span>
              </div>
              <div class="class-desc">${c.desc}</div>
              <div class="class-examples">
                ${c.examples.map(ex => `
                  <div class="class-example">
                    <strong>${ex.word}</strong>${ex.plural ? ` (pl. ${ex.plural})` : ''}<br>
                    <small>${ex.meaning}</small>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
};