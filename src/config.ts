/**
 * إعدادات المنصة القابلة للتغيير من مكان واحد.
 *
 * CONTACT_URL: رابط التواصل مع صاحب المنصة (تيليجرام أو بريد أو أي رابط محادثة).
 * سيبه فاضي لو مش عايز أيقونة التواصل تظهر — الأيقونة بتختفي لوحدها لو القيمة فاضية.
 * مثال: 'https://t.me/username' أو 'mailto:name@example.com'
 */
export const CONTACT_URL: string = ''

/**
 * INTRO_VIDEO_PATH: اسم ملف المقدمة داخل مجلد public (بيتنسخ زي ما هو في البيلد).
 * سيبه فاضي عشان تقفل المقدمة خالص من غير ما تلمس الكود.
 * المسار النهائي بيتحسب بـ import.meta.env.BASE_URL عشان يشتغل على GitHub Pages
 * (الموقع تحت /emtehan-platform/) وعلى السيرفر المحلي وعلى نسخة الملف الواحد.
 */
export const INTRO_VIDEO_PATH: string = 'intro.mp4'

/** يفتح المقدمة على الروابط العميقة (زي فتح امتحان بلينك مباشر)؟ افتراضيًا لأ. */
export const INTRO_SKIP_ON_DEEP_LINK: boolean = true
