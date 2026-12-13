'use strict';
const englishNames=[
  [
    "Ar-Raḥmān",
    "His mercy encompasses all creation."
  ],
  [
    "Ar-Raḥīm",
    "He shows mercy to His servants."
  ],
  [
    "Al-Malik",
    "All dominion belongs to Him."
  ],
  [
    "Al-Quddūs",
    "He is free from every flaw."
  ],
  [
    "As-Salām",
    "He is free from deficiency and grants peace."
  ],
  [
    "Al-Muʾmin",
    "He grants security."
  ],
  [
    "Al-Muhaymin",
    "He watches over His creation."
  ],
  [
    "Al-ʿAzīz",
    "His might cannot be overcome."
  ],
  [
    "Al-Jabbār",
    "His will prevails. He restores the broken."
  ],
  [
    "Al-Mutakabbir",
    "Supreme greatness belongs to Him."
  ],
  [
    "Al-Khāliq",
    "He creates and determines the measure of what He creates."
  ],
  [
    "Al-Bāriʾ",
    "He brings creation into existence."
  ],
  [
    "Al-Muṣawwir",
    "He gives each creature its form."
  ],
  [
    "Al-Ghaffār",
    "He forgives again and again."
  ],
  [
    "Al-Qahhār",
    "All things are subject to His power."
  ],
  [
    "Al-Wahhāb",
    "He freely bestows His gifts."
  ],
  [
    "Ar-Razzāq",
    "He provides for His creation."
  ],
  [
    "Al-Fattāḥ",
    "He judges with truth and opens the way to good."
  ],
  [
    "Al-ʿAlīm",
    "His knowledge embraces the hidden and the apparent."
  ],
  [
    "Al-Qābiḍ",
    "He withholds provision in His wisdom."
  ],
  [
    "Al-Bāsiṭ",
    "He expands provision for whom He wills."
  ],
  [
    "Al-Khāfiḍ",
    "He brings low whom He wills in justice."
  ],
  [
    "Ar-Rāfiʿ",
    "He raises whom He wills."
  ],
  [
    "Al-Muʿizz",
    "He grants honour to whom He wills."
  ],
  [
    "Al-Mudhill",
    "He humbles whom He wills."
  ],
  [
    "As-Samīʿ",
    "He hears every prayer and every whispered word."
  ],
  [
    "Al-Baṣīr",
    "He sees everything, however small or hidden."
  ],
  [
    "Al-Ḥakam",
    "He judges and His judgment is true."
  ],
  [
    "Al-ʿAdl",
    "He judges justly and wrongs no one."
  ],
  [
    "Al-Laṭīf",
    "He knows the finest details and is gentle with His servants."
  ],
  [
    "Al-Khabīr",
    "He knows the inner reality of all things."
  ],
  [
    "Al-Ḥalīm",
    "He gives people time despite His power to punish."
  ],
  [
    "Al-ʿAẓīm",
    "His greatness is perfect."
  ],
  [
    "Al-Ghafūr",
    "He covers faults and forgives sins."
  ],
  [
    "Ash-Shakūr",
    "He richly rewards even a small good deed."
  ],
  [
    "Al-ʿAliyy",
    "He is exalted above all."
  ],
  [
    "Al-Kabīr",
    "All greatness belongs to Him."
  ],
  [
    "Al-Ḥafīẓ",
    "He guards His creation and keeps account of its deeds."
  ],
  [
    "Al-Muqīt",
    "He sustains His creatures."
  ],
  [
    "Al-Ḥasīb",
    "He suffices His servants and calls them to account."
  ],
  [
    "Al-Jalīl",
    "Majesty and greatness belong to Him."
  ],
  [
    "Al-Karīm",
    "His generosity is immense."
  ],
  [
    "Ar-Raqīb",
    "He watches over what we reveal and conceal."
  ],
  [
    "Al-Mujīb",
    "He answers those who call upon Him."
  ],
  [
    "Al-Wāsiʿ",
    "His bounty and knowledge are vast."
  ],
  [
    "Al-Ḥakīm",
    "He acts with perfect wisdom."
  ],
  [
    "Al-Wadūd",
    "He loves His servants who turn to Him."
  ],
  [
    "Al-Majīd",
    "He is glorious, generous and abundant in goodness."
  ],
  [
    "Al-Bāʿith",
    "He raises the dead for judgment."
  ],
  [
    "Ash-Shahīd",
    "He witnesses all things."
  ],
  [
    "Al-Ḥaqq",
    "He is the Truth. His word and promise are true."
  ],
  [
    "Al-Wakīl",
    "He is sufficient for those who entrust their affairs to Him."
  ],
  [
    "Al-Qawiyy",
    "His strength is perfect."
  ],
  [
    "Al-Matīn",
    "His strength never fails."
  ],
  [
    "Al-Waliyy",
    "He protects and supports those who believe."
  ],
  [
    "Al-Ḥamīd",
    "He deserves all praise."
  ],
  [
    "Al-Muḥṣī",
    "He knows and numbers all things."
  ],
  [
    "Al-Mubdiʾ",
    "He originates creation."
  ],
  [
    "Al-Muʿīd",
    "He brings creation back after death."
  ],
  [
    "Al-Muḥyī",
    "He gives life to the dead."
  ],
  [
    "Al-Mumīt",
    "He causes death at the appointed time."
  ],
  [
    "Al-Ḥayy",
    "His life is perfect and never ends."
  ],
  [
    "Al-Qayyūm",
    "He sustains all existence and depends on none."
  ],
  [
    "Al-Wājid",
    "He lacks nothing and nothing He wills escapes Him."
  ],
  [
    "Al-Mājid",
    "He is great in glory and generosity."
  ],
  [
    "Al-Wāḥid",
    "He alone is God and has no partner."
  ],
  [
    "Al-Aḥad",
    "He is uniquely One, without equal."
  ],
  [
    "Aṣ-Ṣamad",
    "All depend on Him and He depends on none."
  ],
  [
    "Al-Qādir",
    "He has power over all things."
  ],
  [
    "Al-Muqtadir",
    "His power is complete."
  ],
  [
    "Al-Muqaddim",
    "He brings forward whom and what He wills."
  ],
  [
    "Al-Muʾakhkhir",
    "He puts back whom and what He wills."
  ],
  [
    "Al-Awwal",
    "Nothing is before Him."
  ],
  [
    "Al-Ākhir",
    "Nothing is after Him."
  ],
  [
    "Aẓ-Ẓāhir",
    "Nothing is above Him."
  ],
  [
    "Al-Bāṭin",
    "Nothing is nearer than Him. Nothing is hidden from Him."
  ],
  [
    "Al-Wālī",
    "He governs the affairs of creation."
  ],
  [
    "Al-Mutaʿālī",
    "He is exalted above imperfection and resemblance to creation."
  ],
  [
    "Al-Barr",
    "He is abundant in kindness."
  ],
  [
    "At-Tawwāb",
    "He enables repentance and accepts it."
  ],
  [
    "Al-Muntaqim",
    "He exacts retribution in justice."
  ],
  [
    "Al-ʿAfuww",
    "He pardons and erases sins."
  ],
  [
    "Ar-Raʾūf",
    "He is deeply compassionate toward His servants."
  ],
  [
    "Mālik al-Mulk",
    "He possesses all sovereignty and gives it to whom He wills."
  ],
  [
    "Dhū l-Jalāli wa-l-Ikrām",
    "Majesty and honour belong to Him."
  ],
  [
    "Al-Muqsiṭ",
    "He upholds justice among His creatures."
  ],
  [
    "Al-Jāmiʿ",
    "He gathers humanity for judgment."
  ],
  [
    "Al-Ghaniyy",
    "He needs nothing, and all creation needs Him."
  ],
  [
    "Al-Mughnī",
    "He enriches whom He wills from His bounty."
  ],
  [
    "Al-Māniʿ",
    "He withholds in wisdom as He gives in wisdom."
  ],
  [
    "Aḍ-Ḍārr",
    "Harm occurs only by His decree."
  ],
  [
    "An-Nāfiʿ",
    "Every benefit is in His hands."
  ],
  [
    "An-Nūr",
    "He is the Light of the heavens and the earth."
  ],
  [
    "Al-Hādī",
    "He guides whom He wills to the truth."
  ],
  [
    "Al-Badīʿ",
    "He originated the heavens and the earth without a prior model."
  ],
  [
    "Al-Bāqī",
    "He endures forever."
  ],
  [
    "Al-Wārith",
    "He remains after creation passes away."
  ],
  [
    "Ar-Rashīd",
    "He guides to what is right and governs wisely."
  ],
  [
    "Aṣ-Ṣabūr",
    "He gives His servants time and does not hasten punishment."
  ]
];
function languagePicker(){
  return '<select class="language-picker" id="language" aria-label="Language / اللغة"><option value="ar">العربية</option><option value="en" '+(S.settings.language==='en'?'selected':'')+'>English</option></select>';
}
let locationCache;
function nearestCity(lat,lon){
  if(locationCache?.lat===lat && locationCache.lon===lon && locationCache.lang===S.settings.language)return locationCache.label;
  const scale=Math.cos(lat*Math.PI/180);
  let best=Infinity,match;
  for(const city of worldCities){
    const dy=city[4]-lat, dx=((city[5]-lon+540)%360-180)*scale;
    const distance=dx*dx+dy*dy;
    if(distance<best){best=distance;match=city;}
  }
  const en=S.settings.language==='en';
  const label=best<0.05?(en?'Near ':'قرب ')+(en?match[0]:match[2]||match[0]):'';
  locationCache={lat,lon,lang:S.settings.language,label};return label;
}

const interfaceEnglish = {
  "الخرطوم": "Khartoum",
  "أم درمان": "Omdurman",
  "بورتسودان": "Port Sudan",
  "ود مدني": "Wad Madani",
  "القاهرة": "Cairo",
  "الإسكندرية": "Alexandria",
  "مكة المكرمة": "Makkah",
  "المدينة المنورة": "Madinah",
  "الرياض": "Riyadh",
  "جدة": "Jeddah",
  "الدوحة": "Doha",
  "دبي": "Dubai",
  "الكويت": "Kuwait",
  "عمّان": "Amman",
  "الدار البيضاء": "Casablanca",
  "إسطنبول": "Istanbul",
  "تعذّر الحفظ: مساحة التخزين ممتلئة": "Storage is full. Your changes could not be saved.",
  "ص": "AM",
  "م": "PM",
  "س": "h",
  "د": "min",
  "دقيقة": "minutes",
  "من": "of",
  "الأذكار اليومية": "Daily adhkar",
  "الفترة السابقة": "Previous period",
  "أمس": "Yesterday",
  "الأسبوع الماضي": "Last week",
  "الشهر الماضي": "Last month",
  "ثابت": "Steady",
  "إغلاق": "Close",
  "المصدر": "Source",
  "اليوم": "Today",
  "الأذكار": "Adhkar",
  "السجل": "History",
  "القضاء": "Make-up",
  "الإعدادات": "Settings",
  "ثبات": "Thabat",
  "إحداثيات مخصصة": "Custom coordinates",
  "رفيقك في المداومة على العبادات اليومية": "Your companion for daily worship",
  "الصلوات والسنن والأذكار، بالفضائل الثابتة في السنة الصحيحة فقط.": "Prayers, Sunnah and adhkar with references for their virtues.",
  "ابدأ": "Start",
  "سجل عباداتك يبقى على جهازك فقط. لا حساب، ولا إعلانات.": "Your worship record stays on this device. No account or ads.",
  "اختر الجنس": "Choose your gender",
  "لتُعرض لك أحكام المتابعة المناسبة؛ فمثلا صلاة الجماعة في المسجد تُتابَع للرجال": "This personalizes tracking. For example, mosque congregation is tracked for men.",
  "ذكر": "Male",
  "أنثى": "Female",
  "التالي": "Next",
  "مواقيت الصلاة": "Prayer times",
  "تُحسب المواقيت على جهازك، ولا يُرسل موقعك إلى أي مكان.": "Prayer times are calculated on your device. Your location stays private.",
  "استخدم موقعي الحالي": "Use my current location",
  "تم تحديد الموقع ✓": "Location found ✓",
  "يتطلب إذن الموقع مرة واحدة": "Requires location permission",
  "أو اختر مدينتك": "Or choose your city",
  "مدينتي غير موجودة · البحث أو إدخال الإحداثيات": "City missing? Search or enter coordinates",
  "طريقة الحساب": "Calculation method",
  "تخطَّ الآن": "Skip for now",
  "كيف تحب أن تبدأ؟": "How would you like to begin?",
  "ابدأ بما تستطيع المداومة عليه، وأضف المزيد متى شئت من الإعدادات.": "Start with what you can maintain. Add more in Settings at any time.",
  "البداية الهادئة": "Start small",
  "الصلوات المفروضة مع الأذكار اليومية": "Obligatory prayers and daily adhkar",
  "كل الأقسام": "All sections",
  "الصلوات، السنن، الأذكار، الصيام، الجمعة، القرآن، والقضاء": "Prayers, Sunnah, adhkar, fasting, Friday, Quran and make-up",
  "ابدأ رحلة الثبات": "Begin",
  "اختر —": "Choose —",
  "اليوم السابق": "Previous day",
  "اليوم التالي": "Next day",
  "الصلاة القادمة": "Next prayer",
  "بعد": "in",
  "فترة العذر الشرعي": "Menstrual period",
  "تُوقف متابعة الصلاة لهذا اليوم دون أن يُحسب عليكِ نقص.": "Prayer tracking is paused for this day.",
  "يمكنكِ الاستمرار في الأذكار وقراءة الأذكار المأثورة كالمعتاد.": "You can continue with your usual adhkar.",
  "الصلوات المفروضة": "Obligatory prayers",
  "فضل الصلاة": "Virtues of prayer",
  "الفضل": "Virtue",
  "فضل صلاة": "Virtue of",
  "السنن الرواتب والنوافل": "Sunnah and voluntary prayers",
  "ركعة": "unit",
  "ركعتان": "Two units",
  "ركعات": "units",
  "على الأقل": "minimum",
  "فضل": "Virtue",
  "أذكار اليوم": "Today’s adhkar",
  "عرض الكل": "View all",
  "حديقة التسبيح": "Tasbih Garden",
  "سنن يوم الجمعة": "Friday practices",
  "وِرد القرآن": "Quran reading",
  "فضل القرآن": "Virtue of Quran recitation",
  "صفحات": "pages",
  "إنقاص صفحة": "Subtract a page",
  "زيادة صفحة": "Add a page",
  "الصلوات الخمس مكتملة منذ": "Five prayers completed for",
  "أيام متتالية. «": "consecutive days. «",
  "الاثنين": "Monday",
  "الخميس": "Thursday",
  "من الأيام البيض": "one of the White Days",
  "غدًا": "Tomorrow",
  "تذكير بنيّة الصيام": "Reminder to intend tomorrow’s fast",
  "صيام الأيام البيض (١٣ و١٤ و١٥ هجريًا": "White Days (Hijri 13, 14 and 15",
  "صيام الاثنين": "Monday fasting",
  "صيام الخميس": "Thursday fasting",
  "الصيام": "Fasting",
  "هذا يوم عيد أو من أيام التشريق، ولا يُصام. «أيام التشريق أيام أكلٍ وشرب»": "Today is Eid or one of the days of Tashriq. These are days of eating and drinking.",
  "صحيح مسلم": "Sahih Muslim",
  "لا صيام في أيام العذر، ويُقضى ما فات من رمضان.": "Fasting is paused during menstruation. Missed Ramadan fasts are made up later.",
  "أُضيف هذا اليوم إلى قضاء الصيام.": "This day was added to your make-up fasts.",
  "صُمتُ هذا اليوم": "I fasted today",
  "صمت هذا اليوم": "I fasted today",
  "خطة صيام التطوع": "Voluntary fasting plan",
  "يأتي تذكير نية الصيام بعد العشاء بدقيقة في الليلة السابقة. فعّل التنبيهات من الإعدادات أو صدّر المواقيت إلى التقويم.": "Your reminder comes one minute after Isha the evening before. Enable alerts in Settings or export to your calendar.",
  "إنقاص واحد": "Subtract one",
  "إعادة العدّ": "Reset count",
  "عدّ": "Count",
  "أذكار": "Adhkar",
  "أسماء الله الحسنى": "99 Names of Allah",
  "أذكار المناسبات والذكر المطلق": "Occasional and general adhkar",
  "كل الأذكار": "All adhkar",
  "السجل والإحصاء": "History and statistics",
  "تقدّمك عبر الأيام والشهور": "Progress by day and month",
  "المقارنة": "Compare",
  "يومي": "Daily",
  "أسبوعي": "Weekly",
  "شهري": "Monthly",
  "الصلاة في وقتها": "Prayer on time",
  "صلاة الجماعة": "Congregational prayer",
  "السنن والنوافل": "Voluntary prayers",
  "مقارنةً مع": "Compared with",
  "لا توجد بيانات كافية للفترة السابقة بعد.": "There is not enough data for the previous period.",
  "الشهر السابق": "Previous month",
  "الشهر التالي": "Next month",
  "سبت": "Sat",
  "أحد": "Sun",
  "اثنين": "Mon",
  "ثلاثاء": "Tue",
  "أربعاء": "Wed",
  "خميس": "Thu",
  "جمعة": "Fri",
  "قليل": "Low",
  "متوسط": "Medium",
  "ممتاز": "Excellent",
  "أيام العذر": "Excused days",
  "اضغط على أي يوم لعرضه وتعديله.": "Tap a date to view or edit it.",
  "ملخّص": "Summary",
  "مقارنةً بالشهر السابق": "Compared with last month",
  "صلاة مسجّلة من": "prayers logged out of",
  "أيام العذر الشرعي": "Menstrual days",
  "أيام الصيام": "Days fasted",
  "صفحة من القرآن": "Quran pages",
  "صلاة فائتة (في القضاء": "missed prayers (to make up",
  "نظرة على عام": "Year overview",
  "صلاة متبقية": "prayers remaining",
  "لا صلوات فائتة": "No missed prayers",
  "الصلوات الفائتة": "Missed prayers",
  "قضيتَ": "Completed",
  "إضافة": "Add",
  "قضيتُ واحدة": "Made up one",
  "الصلوات التي تُسجَّل «فاتتني» تُضاف هنا تلقائيًا.": "Prayers marked as missed are added here automatically.",
  "وأيام العذر الشرعي لا تُحسب، فلا قضاء للصلاة فيها.": "Prayer is excused during menstruation.",
  "إضافة أيام كاملة فائتة (خمس صلوات لكل يوم": "Add complete missed days (five prayers per day",
  "عدد الأيام": "Number of days",
  "قضاء الصيام": "Make-up fasts",
  "أيام عليّ قضاؤها": "Days to make up",
  "قضيتُ يومًا": "Made up one day",
  "خصّص ثبات كما يناسبك": "Personalize Thabat",
  "الجنس": "Gender",
  "موقعي": "My location",
  "غير محدد": "Unset",
  "المدينة": "City",
  "وقت العصر": "Asr timing",
  "الجمهور (ظل المثل": "Standard (one shadow length",
  "الحنفية (ظل المثلين": "Hanafi (two shadow lengths",
  "تنبيه عند دخول وقت الصلاة": "Notify at prayer time",
  "يعمل أثناء فتح التطبيق على الجهاز": "Works while the app is open",
  "لتنبيهات الإغلاق يُرسل اشتراك الجهاز ومواعيد الصلاة فقط لخادم التنبيهات. على آيفون أضف ثبات إلى الشاشة الرئيسية أولًا.": "Background alerts send your subscription and prayer times to the reminder service. On iPhone, add Thabat to your Home Screen first.",
  "إيقاف تنبيهات الإغلاق": "Disable background alerts",
  "تفعيل تنبيهات الإغلاق": "Enable background alerts",
  "الأقسام": "Sections",
  "وِرد القرآن اليومي (صفحات": "Daily Quran goal (pages",
  "جزء": "juz",
  "العرض": "Display",
  "تثبيت قسم أعلى اليوم": "Pin a section to Today",
  "دون تثبيت": "None",
  "المظهر": "Appearance",
  "تلقائي": "Automatic",
  "فاتح": "Light",
  "داكن": "Dark",
  "حجم الخط": "Text size",
  "صغير": "Small",
  "عادي": "Normal",
  "كبير": "Large",
  "كبير جدًا": "Very large",
  "تعديل التاريخ الهجري": "Adjust Hijri date",
  "بدون تعديل": "No adjustment",
  "يوم": "day",
  "لم تُحفظ نسخة بعد": "No backup yet",
  "النسخ الاحتياطي": "Backup",
  "آخر تصدير": "Last export",
  "تذكير داخل التطبيق كل ٣٠ يومًا": "Remind me every 30 days",
  "بياناتك محفوظة على هذا الجهاز. احفظ نسخة احتياطية بين حين وآخر لتنقلها أو تستعيدها.": "Your records are saved on this device. Back up regularly to transfer or restore them.",
  "حفظ نسخة": "Save backup",
  "استعادة نسخة": "Restore backup",
  "عن ثبات": "About Thabat",
  "كل فضيلة معروضة مع مصدرها من الصحيحين أو السنن، ولا يُعرض إلا ما صحّ أو حسُن. المواقيت تُحسب على الجهاز، وتبقى سجلات العبادة على جهازك.": "Virtues include source references. Prayer times are calculated on this device, where your worship records are stored.",
  "حذف كل البيانات": "Delete all data",
  "اكتملت": "Completed",
  "تقبّل الله منك": "May Allah accept it",
  "تم حفظ النسخة الاحتياطية": "Backup saved",
  "تمت استعادة بياناتك": "Your data was restored",
  "الملف غير صالح": "Invalid file",
  "اختر المدينة أولًا": "Choose a city first",
  "فضل قراءة القرآن": "Virtue of Quran recitation",
  "اكتب عدد الأيام أولًا": "Enter a number of days first",
  "أُضيفت": "Added",
  "صلاة": "prayer",
  "هذا المتصفح لا يدعم الإشعارات": "Notifications are unavailable in this browser",
  "لم يُسمح بالتنبيهات": "Notification permission was declined",
  "سيتم حذف كل سجلاتك نهائيًا من هذا الجهاز. ننصح بحفظ نسخة احتياطية أولًا.": "This permanently deletes all your records on this device. Back up first.",
  "نعم، احذف كل شيء": "Yes, delete everything",
  "اختر صلاة واحدة على الأقل أو أوقف التنبيهات": "Choose at least one prayer or disable alerts",
  "أدخل عددًا صحيحًا بين ٠ و٦٠": "Enter a whole number from 0 to 60",
  "اقترب موعد صلاة": "Prayer approaching",
  "بقي": "Remaining",
  "حان وقت صلاة": "It is time for",
  "استعدّ لصلاة": "Prepare for",
  "تصدير مواقيت الصلاة إلى التقويم": "Export prayer times to calendar",
  "تقويم الصلاة": "Prayer calendar",
  "من يوم ٢٧ يشمل التصدير الشهر الميلادي القادم. بعد التصدير أضف الأحداث إلى التقويم واسمح بتنبيهاته.": "From the 27th, exports include next month. Add the events to your calendar and allow alerts.",
  "للتذكير اليومي الساعة ٩ صباحًا حتى التصدير، اشترك مرة واحدة وفعّل تنبيهات التقويم.": "Subscribe once and allow calendar alerts for a 9 AM reminder each day until you export.",
  "اشتراك تذكير التصدير": "Subscribe to export reminders",
  "حان موعد تصدير مواقيت الصلاة": "Time to export prayer times",
  "خدمة الاشتراك غير متاحة على هذا الموقع. يبقى تذكير التصدير داخل ثبات مفعّلًا.": "Subscription unavailable on this site. The in-app reminder is still active.",
  "اختر المدينة أولًا من الإعدادات": "Choose your city in Settings first",
  "لا توجد مواقيت متاحة للتصدير": "No prayer times available to export",
  "تعذّر تصدير التقويم": "Calendar export failed",
  "تم التصدير. أكمل إضافة الأحداث في تطبيق التقويم.": "Exported. Finish adding the events in your calendar.",
  "تم التصدير. افتح ثبات عند الاتصال لتحديث تذكيرات التقويم.": "Exported. Open Thabat online to refresh calendar reminders.",
  "إيقاف تنبيهات الصلاة": "Disable prayer alerts",
  "تفعيل تنبيهات الصلاة": "Enable prayer alerts",
  "السماح بإشعارات ثبات": "Allow Thabat notifications",
  "السماح بالتنبيه في الموعد الدقيق": "Allow exact alarms",
  "أزرق": "Blue",
  "وردي": "Pink",
  "أخضر": "Green",
  "لون ثبات": "Theme colour",
  "آخر موضع قراءة": "Reading bookmark",
  "حفظ آخر موضع قراءة": "Save reading bookmark",
  "تحديد فترة": "Select dates",
  "تعديل التسجيل": "Edit entry",
  "تسجيل الصلاة": "Log prayer",
  "متابعة": "Continue",
  "حان موعد النسخة الاحتياطية · حفظ نسخة": "Backup due · Save backup",
  "تحديد أيام العذر": "Set menstrual days",
  "إلى (اختياري، حتى اليوم": "Until (optional, through today",
  "معاينة": "Preview",
  "تحققي من تاريخ البداية والنهاية": "Check the start and end dates",
  "مراجعة الفترة": "Review dates",
  "أيام جديدة": "New days",
  "تضاف إلى قضاء الصيام": "Added to make-up fasts",
  "تسجيلات الصلاة الفائتة المستبعدة من القضاء": "Missed prayers excluded from make-up",
  "سيُلغى تسجيل الصيام لهذه الأيام. يمكنك تعديل كل يوم لاحقًا.": "Fasting entries for these days will be cleared. You can edit each day later.",
  "تأكيد الفترة": "Confirm dates",
  "تصفير عدّ «": "Reset the count for «",
  "تصفير هذا الذكر": "Reset this dhikr",
  "السورة والآية أو رقم الصفحة": "Surah and verse or page number",
  "مثال: البقرة، الآية ٢٥": "Example: Al-Baqarah, verse 25",
  "حفظ": "Save",
  "سبحان الله": "Subḥān Allāh",
  "الحمد لله": "Al-ḥamdu lillāh",
  "سبحان الله العظيم": "Subḥān Allāhi al-ʿAẓīm",
  "سبحان الله وبحمده": "Subḥān Allāhi wa-biḥamdih",
  "لا إله إلا الله": "Lā ilāha illā Allāh",
  "الله أكبر": "Allāhu akbar",
  "أستغفر الله وأتوب إليه": "Astaghfirullāha wa-atūbu ilayh",
  "لا حول ولا قوة إلا بالله": "Lā ḥawla wa-lā quwwata illā billāh",
  "اللهم صلّ وسلّم على نبينا محمد": "Allāhumma ṣalli wa-sallim ʿalā nabiyyinā Muḥammad",
  "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير": "Lā ilāha illā Allāhu waḥdahu lā sharīka lah, lahu al-mulku wa-lahu al-ḥamdu wa-huwa ʿalā kulli shayʾin qadīr",
  "اختر الذكر": "Choose a dhikr",
  "الصلوات التي تريد تنبيهها": "Choose prayers for alerts",
  "جميع الصلوات": "All prayers",
  "استماع / إيقاف": "Play / stop Adhan",
  "الاستعداد للصلاة": "Prayer preparation",
  "قبل الصلاة بكم دقيقة؟": "How many minutes before prayer?",
  "اختر من ١ إلى ٦٠ دقيقة، أو صفر لإيقاف التنبيه المبكر.": "Choose 1–60 minutes or zero to turn off advance reminders.",
  "تنبيه صوتي للاستعداد، والأذان عند دخول وقت الصلاة.": "A spoken reminder before prayer and the Adhan at prayer time.",
  "أعد تصدير المواقيت بعد التعديل لتحديث تنبيهات التقويم.": "Export again to update your calendar alerts.",
  "تم حفظ الموقع": "Location saved",
  "يحتاج ثبات إلى إذن الموقع.": "Thabat needs location permission.",
  "لم تصل إشارة الموقع في الوقت المحدد.": "Location request timed out.",
  "الموقع غير متاح الآن. تأكد من تشغيل الموقع على الهاتف.": "Location unavailable. Check that location services are enabled.",
  "جارٍ تحديد الموقع…": "Finding your location…",
  "تحقق من خط العرض (±٩٠) وخط الطول (±١٨٠": "Check latitude (±90) and longitude (±180",
  "اختيار الموقع": "Choose location",
  "ابحث عن المدينة بالعربية أو الإنجليزية": "Search for a city in English or Arabic",
  "إدخال الإحداثيات يدويًا": "Enter coordinates manually",
  "خط العرض": "Latitude",
  "خط الطول": "Longitude",
  "حفظ الموقع": "Save location",
  "بيانات المدن": "City data",
  "لم نعثر على المدينة. يمكنك إدخال إحداثياتها أدناه.": "City not found. Enter its coordinates below.",
  "للتحقق من إيقاف التنبيهات، راجع أذونات الإشعارات في المتصفح": "Check browser notification permissions to confirm alerts are disabled",
  "التنبيهات غير متاحة هنا. على آيفون افتح ثبات من الشاشة الرئيسية.": "Alerts unavailable here. On iPhone, open Thabat from your Home Screen.",
  "يلزم السماح بالإشعارات من إعدادات الجهاز": "Allow notifications in device settings",
  "تم تفعيل التنبيهات لمدة ٣٥ يومًا وتتجدد عند فتح التطبيق": "Alerts enabled for 35 days and renewed when you open Thabat",
  "تم إيقاف تنبيهات الإغلاق": "Background alerts disabled",
  "تعذّر الاتصال بخدمة التنبيهات. تحقق من الاتصال وتفعيل الخدمة على الخادم.": "Could not reach the reminder service. Check the connection.",
  "تعذّر تحديث جدول التنبيهات؛ سيُعاد عند فتح التطبيق": "Could not refresh reminders. Thabat will retry on launch.",
  "الهيئة المصرية العامة للمساحة": "Egyptian General Authority of Survey",
  "أم القرى (مكة المكرمة": "Umm al-Qura (Makkah",
  "رابطة العالم الإسلامي": "Muslim World League",
  "جامعة العلوم الإسلامية بكراتشي": "University of Islamic Sciences, Karachi",
  "أمريكا الشمالية": "North America"
};
Object.assign(interfaceEnglish,{
  "الفجر": "Fajr",
  "الظهر": "Dhuhr",
  "الجمعة": "Jumuʿah",
  "العصر": "Asr",
  "المغرب": "Maghrib",
  "العشاء": "Isha",
  "في جماعة وفي وقتها": "In congregation and on time",
  "جماعة": "Congregation",
  "في وقتها منفردًا / في البيت": "On time, alone or at home",
  "في وقتها": "On time",
  "متأخرة عن وقتها": "After its time",
  "متأخرة": "Late",
  "فاتتني (تُضاف للقضاء)": "Missed (add to make-up)",
  "فاتتني": "Missed",
  "سنة الفجر القبلية": "Sunnah before Fajr",
  "سنة الظهر القبلية": "Sunnah before Dhuhr",
  "سنة الظهر البعدية": "Sunnah after Dhuhr",
  "سنة الجمعة البعدية": "Sunnah after Jumuʿah",
  "سنة المغرب البعدية": "Sunnah after Maghrib",
  "سنة العشاء البعدية": "Sunnah after Isha",
  "الوتر": "Witr",
  "صلاة الضحى": "Duha prayer",
  "قيام الليل": "Night prayer",
  "صيام رمضان": "Ramadan fasting",
  "صيام الاثنين والخميس": "Monday and Thursday fasting",
  "ثلاثة أيام من كل شهر (ويُستحب أن تكون الأيام البيض 13 و14 و15)": "Three days each month (preferably the 13th, 14th and 15th)",
  "صيام يوم عرفة (لغير الحاج)": "Day of Arafah (for non-pilgrims)",
  "صيام يوم عاشوراء": "Day of Ashura",
  "ستة أيام من شوال": "Six days of Shawwal",
  "قراءة سورة الكهف": "Recite Surat al-Kahf",
  "الإكثار من الصلاة على النبي ﷺ": "Send blessings upon the Prophet ﷺ",
  "تحرّي ساعة الإجابة بالدعاء": "Seek the time when supplication is answered",
  "الاغتسال والتبكير إلى الجمعة": "Bathe and attend Friday prayer early",
  "أذكار الصباح": "Morning adhkar",
  "من الفجر إلى طلوع الشمس، ويمتد وقتها في الضحى": "From Fajr until sunrise, extending into the forenoon",
  "أذكار المساء": "Evening adhkar",
  "من العصر إلى غروب الشمس، ويمتد وقتها في أول الليل": "From Asr until sunset, extending into early evening",
  "أذكار بعد السلام من الصلاة": "After-prayer adhkar",
  "بعد كل صلاة مفروضة": "After each obligatory prayer",
  "أذكار النوم": "Bedtime adhkar",
  "عند الأخذ في المضجع": "At bedtime",
  "أذكار الاستيقاظ من النوم": "Waking adhkar",
  "عند الاستيقاظ": "On waking",
  "أذكار الدخول والخروج من المنزل": "Entering and leaving home",
  "عند الحاجة": "As needed",
  "أذكار دخول المسجد والخروج منه": "Entering and leaving the mosque",
  "أذكار الطعام والشراب": "Food and drink",
  "الاستغفار والذكر المطلق": "Forgiveness and general remembrance",
  "في كل وقت": "At any time",
  "آية الكرسي": "Ayat al-Kursi",
  "سورة الإخلاص": "Surat al-Ikhlas",
  "سورة الفلق": "Surat al-Falaq",
  "سورة الناس": "Surat an-Nas",
  "سيد الاستغفار": "The foremost prayer for forgiveness",
  "المعوّذات مع النفث": "The protective surahs at bedtime",
  "آخر آيتين من سورة البقرة": "Last two verses of Al-Baqarah",
  "إذا استيقظ من الليل": "On waking at night",
  "عند الخروج": "On leaving",
  "عند الدخول": "On entering",
  "قبل الطعام": "Before eating",
  "إذا نسي التسمية في أوله": "If you forgot at the start",
  "بعد الطعام": "After eating"
});
function readingHTML(category,item){
  if(S.settings.language!=='en') return '';
  const key=item.id.replace(/^(ap|e|m)_/,'');
  const reading=englishReadings[category.id+'.'+item.id]||englishReadings[key];
  if(!reading)return '';
  return '<div class="reading-en" lang="en" dir="ltr"><i>'+esc(reading[0])+'</i>'+esc(reading[1])+'</div>';
}
function gardenReading(key){
  if(S.settings.language!=='en')return '';
  const meanings={subhan:'How perfect Allah is.',hamd:'All praise is for Allah.',azim:'How perfect Allah is, the Supreme.',bihamd:englishReadings.subhan100[1],tahlil:'None has the right to be worshipped except Allah.',takbir:'Allah is the greatest.',istighfar:englishReadings.dailyIstighfar[1],hawqala:englishReadings.hawqala[1],salawat:englishReadings.salatNabi[1],fullTahlil:englishReadings.tahlil100[1]};
  return '<small lang="en" dir="ltr" style="display:block;font-size:.56em">'+esc(interfaceEnglish[gardenPhrases[key]])+'<br>'+esc(meanings[key])+'</small>';
}
const englishStrings={...{"البحث عن مدينة أو إدخال الإحداثيات": "Search for a city or enter coordinates", "الأذكار والدعاء": "Adhkar & Dua", "المراجعة الشرعية": "Scholarly review", "الأذان الكامل": "Full Adhan", "التكبير فقط": "Takbir only", "من قال «سُبْحَانَ اللَّهِ» مئة مرة قبل طلوع الشمس وقبل غروبها كان أفضل من مئة بدنة.": "Saying this one hundred times before sunrise and before sunset is better than one hundred sacrificial camels. (Summary)", "صحيح الترغيب (658)، حسّنه الألباني": "Ṣaḥīḥ al-Targhīb 658 · Graded ḥasan by al-Albānī", "من قال «الْحَمْدُ لِلَّهِ» مئة مرة قبل طلوع الشمس وقبل غروبها كان أفضل من مئة فرس يُحمل عليها في سبيل الله.": "Saying this one hundred times before sunrise and before sunset is better than one hundred horses provided for riders in the cause of Allah. (Summary)", "من قال «اللَّهُ أَكْبَرُ» مئة مرة قبل طلوع الشمس وقبل غروبها كان أفضل من عتق مئة رقبة.": "Saying this one hundred times before sunrise and before sunset is better than freeing one hundred people from slavery. (Summary)"},...interfaceEnglish,...englishVirtues,...englishReferences};
const dictionaryPattern = new RegExp(Object.keys(englishStrings).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu');
function englishText(value){
  if(!/[\u0600-\u06ff]/.test(value))return value;
  if(englishStrings[value])return englishStrings[value];
  return value.replace(dictionaryPattern,(key,index)=>{
    const letters=/[\u0621-\u065f]/;
    if(letters.test(value[index-1]||'')||letters.test(value[index+key.length]||''))return key;
    return englishStrings[key];
  }).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/،/g,',');
}
function localizeNode(node){
  if(node.nodeType===Node.TEXT_NODE){
    if(!node.parentElement||node.parentElement.closest('[lang="ar"]:not(html),#language,script,style,textarea'))return;
    const value=englishText(node.data);
    if(value!==node.data)node.data=value;
    return;
  }
  if(node.nodeType!==Node.ELEMENT_NODE||node.matches('script,style,#language,[lang="ar"]:not(html)'))return;
  for(const attr of ['aria-label','placeholder','title'])if(node.hasAttribute(attr)){
    const value=node.getAttribute(attr);const translated=englishText(value);
    if(value!==translated)node.setAttribute(attr,translated);
  }
  for(const child of node.childNodes)localizeNode(child);
}
new MutationObserver(records=>{
  if(document.documentElement.lang!=='en')return;
  for(const record of records){
    if(record.type==='characterData')localizeNode(record.target);
    else for(const added of record.addedNodes)localizeNode(added);
  }
}).observe(document.body,{subtree:true,childList:true,characterData:true});
