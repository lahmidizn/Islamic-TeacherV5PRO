// اختبار التكامل بين المكونات
const CurriculumExtractor = require('../generators/CurriculumExtractor');
const QuestionValidator = require('../validators/QuestionValidator');

async function runIntegrationTests() {
  console.log('🧪 بدء الاختبارات المتكاملة...\n');

  try {
    // الاختبار 1: تحميل المنهج
    console.log('📚 الاختبار 1: تحميل المنهج');
    const extractor = new CurriculumExtractor(7);
    await extractor.loadCurriculum();
    console.log('✅ تم التحميل بنجاح\n');

    // الاختبار 2: استخراج المحتوى
    console.log('🔍 الاختبار 2: استخراج محتوى "التوحيد"');
    const content = extractor.extractByTopic('التوحيد');
    console.log(`✅ تم استخراج ${content.concepts.length} مفهوم\n`);

    // الاختبار 3: التحقق من عدم التكرار
    console.log('🔎 الاختبار 3: فحص عدم التكرار');
    const validator = new QuestionValidator(7);
    
    const q1 = { text: 'ما معنى التوحيد؟' };
    const v1 = validator.validateQuestion(q1, content);
    console.log(`✅ السؤال الأول: ${v1.overallValid ? 'صحيح' : 'خطأ'}`);

    const q2 = { text: 'ما معنى التوحيد؟' };
    const v2 = validator.validateQuestion(q2, content);
    console.log(`${v2.duplication.isDuplicate ? '⚠️' : '✅'} السؤال الثاني: ${v2.duplication.message}\n`);

    // الاختبار 4: جودة اللغة
    console.log('📝 الاختبار 4: فحص جودة اللغة');
    const qualityTests = [
      'ما معنى التوحيد في الإسلام؟',
      'س',
      'هل تعرف ما معنى التوحيد في الإسلام وما هي أنواعه وما هي أهميته في حياة المسلم؟'
    ];

    qualityTests.forEach((q, idx) => {
      const quality = validator.checkLanguageQuality(q);
      console.log(`  ${idx + 1}. "${q.substring(0, 30)}..." → ${quality.isQuality ? '✅' : '❌'}`);
    });

    console.log('\n✅ اكتملت جميع الاختبارات بنجاح!');

  } catch (error) {
    console.error('❌ خطأ في الاختبارات:', error.message);
  }
}

// تشغيل الاختبارات إذا تم استدعاء هذا الملف مباشرة
if (typeof require !== 'undefined') {
  runIntegrationTests();
}
