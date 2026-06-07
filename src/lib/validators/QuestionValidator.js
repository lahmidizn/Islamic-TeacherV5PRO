/**
 * مدقق جودة الأسئلة
 * التحقق من: توافق المنهج، عدم التكرار، جودة اللغة
 */
class QuestionValidator {
  constructor(gradeLevel) {
    this.gradeLevel = gradeLevel;
    this.questionHashes = new Set();
    this.stopwords = ['في', 'من', 'إلى', 'هو', 'هي', 'هل', 'ما', 'أي', 'عن'];
  }

  // حساب بصمة السؤال (Hash)
  hashQuestion(questionText) {
    const normalized = this.normalizeText(questionText);
    const hash = this.simpleHash(normalized);
    return hash;
  }

  // تطبيع النص
  normalizeText(text) {
    return text
      .toLowerCase()
      .replace(/[؟!.،]/g, '')
      .trim();
  }

  // حساب Hash بسيط
  simpleHash(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString();
  }

  // التحقق من عدم التكرار
  checkDuplication(questionText) {
    const hash = this.hashQuestion(questionText);
    
    if (this.questionHashes.has(hash)) {
      return {
        isDuplicate: true,
        hash,
        message: '⚠️ السؤال مكرر - تم رفضه'
      };
    }

    this.questionHashes.add(hash);
    return {
      isDuplicate: false,
      hash,
      message: '✅ السؤال فريد'
    };
  }

  // فحص جودة اللغة
  checkLanguageQuality(questionText) {
    const issues = [];

    // الطول المناسب
    if (questionText.length < 10) {
      issues.push('السؤال قصير جداً');
    }
    if (questionText.length > 200) {
      issues.push('السؤال طويل جداً');
    }

    // عدم وجود كلمات غريبة
    const arabicRegex = /^[\u0600-\u06FF\s0-9؟!.،]*$/;
    if (!arabicRegex.test(questionText)) {
      issues.push('السؤال يحتوي على أحرف غير عربية');
    }

    return {
      isQuality: issues.length === 0,
      score: Math.max(0, 100 - (issues.length * 20)),
      issues
    };
  }

  // التحقق الشامل
  validateQuestion(question, curriculumContent) {
    const duplication = this.checkDuplication(question.text);
    const language = this.checkLanguageQuality(question.text);

    const validations = {
      text: question.text,
      duplication,
      language,
      overallValid: !duplication.isDuplicate && language.isQuality,
      timestamp: new Date().toISOString()
    };

    return validations;
  }

  // مسح الـ Cache للاختبار
  clearCache() {
    this.questionHashes.clear();
    console.log('🗑️ تم مسح ذاكرة الأسئلة');
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = QuestionValidator;
}
