/**
 * محلل محتوى المنهج الدراسي
 * استخراج المحتوى ذي الصلة من المنهج المحدد
 */
class CurriculumExtractor {
  constructor(gradeLevel, subject = 'التربية الإسلامية') {
    this.gradeLevel = gradeLevel;
    this.subject = subject;
    this.curriculumData = null;
    this.topicCache = new Map();
  }

  // تحميل بيانات المنهج
  async loadCurriculum() {
    try {
      const response = await fetch(`/data/curriculum/curriculum-g${this.gradeLevel}.json`);
      if (!response.ok) throw new Error('Failed to load curriculum');
      this.curriculumData = await response.json();
      console.log(`✅ تم تحميل منهج الصف ${this.gradeLevel}`);
    } catch (error) {
      console.error('❌ خطأ في تحميل المنهج:', error);
      throw error;
    }
  }

  // استخراج المحتوى ذي الصلة بالموضوع
  extractByTopic(topic) {
    // التحقق من الـ Cache أولاً
    if (this.topicCache.has(topic)) {
      return this.topicCache.get(topic);
    }

    const result = {
      topic,
      concepts: [],
      chapters: [],
      keywords: [],
      relevanceScore: 0
    };

    if (!this.curriculumData) {
      console.warn('⚠️ بيانات المنهج لم تحمل بعد');
      return result;
    }

    // البحث عن الموضوع في جميع الوحدات
    const topicLower = topic.toLowerCase();
    
    this.curriculumData.units.forEach(unit => {
      unit.chapters.forEach(chapter => {
        // البحث في العناوين
        const titleMatch = chapter.title.includes(topic) || 
                          chapter.title.toLowerCase().includes(topicLower);
        
        // البحث في المفاهيم
        const conceptMatches = chapter.concepts.filter(concept => 
          concept.includes(topic) || concept.toLowerCase().includes(topicLower)
        );

        // البحث في الكلمات المفتاحية
        const keywordMatches = chapter.keywords.filter(keyword =>
          keyword.includes(topic) || keyword.toLowerCase().includes(topicLower)
        );

        if (titleMatch || conceptMatches.length > 0 || keywordMatches.length > 0) {
          result.chapters.push({
            unit: unit.title,
            chapter: chapter.title,
            ch_id: chapter.ch_id
          });
          
          result.concepts.push(...conceptMatches);
          result.keywords.push(...keywordMatches);
          result.relevanceScore += 1;
        }
      });
    });

    // إزالة التكرارات
    result.concepts = [...new Set(result.concepts)];
    result.keywords = [...new Set(result.keywords)];

    // تخزين في الـ Cache
    this.topicCache.set(topic, result);

    return result;
  }

  // التحقق من صلة السؤال بالمنهج
  validateQuestionRelevance(question, topic) {
    const extracted = this.extractByTopic(topic);
    
    // حساب التطابق
    const questionWords = question.toLowerCase().split(' ');
    const conceptWords = extracted.concepts.flatMap(c => c.toLowerCase().split(' '));
    
    const matches = questionWords.filter(word => conceptWords.includes(word));
    const relevanceScore = matches.length / Math.max(questionWords.length, 1);

    return {
      isRelevant: relevanceScore > 0.3,
      relevanceScore,
      matchedConcepts: extracted.concepts
    };
  }

  // الحصول على ملخص المحتوى
  getContentSummary(topic) {
    const extracted = this.extractByTopic(topic);
    
    return {
      topic,
      totalConcepts: extracted.concepts.length,
      chapters: extracted.chapters,
      concepts: extracted.concepts.slice(0, 5), // أول 5 مفاهيم
      keywordCloud: extracted.keywords
    };
  }
}

// تصدير الوحدة
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CurriculumExtractor;
}
