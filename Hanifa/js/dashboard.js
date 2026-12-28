/* Participant dashboard, course page, login submit */
/* ---------------- PARTICIPANT DASHBOARD ---------------- */
// Replace these with your own pictures (file paths or URLs). Empty = placeholder.
const DASH_IMAGES = {
  avatar:'assets/img/avatar-placeholder.svg',  // participant photo
  hero:'',      // banner behind "End of the First Level"
  live:'',      // live broadcast schedule picture
  survey:'',    // survey picture
  gift:''       // program gift book cover
};
const DASH = {"en": {"home": "Home", "sem": "First Semester", "logout": "Log out", "menuHome": "Home", "menuCur": "Curriculum", "menuSch": "Schedule", "menuSup": "Login Support", "menuStore": "Knowledge Series", "participant": "Participant", "heroTitle": "End of the First Level", "heroSub1": "Welcome", "heroSub2": "A great opportunity to learn and spread knowledge", "intro": "Welcome back, and we ask Allah to grant you success and guidance. You can now review the subjects you studied in this level in preparation for starting the new level. We remind you that the results of the interactive exams will be released in the coming weeks. Participants who achieve a pass mark of no less than 60% in the previous level will be promoted to the next level automatically, with no need to register again.", "notice": "We are pleased to tell you that the Africa Knowledge Series is now available in your account for free in electronic form through the “Africa Academy Library”. You can also order the original printed copy with all its features through our network of authorised agents, and it will be delivered directly to any place you choose. We also offer an exceptional 15% discount to all participants using the discount code (CODE15).", "store": "Go to the store", "subs": [["aqeedah", "Aqeedah", "In this semester we will study: the meaning and importance of aqeedah, the sources of reception, the principles of Ahl as-Sunnah, the causes of deviation from sound aqeedah, tawhid, its pillars and its types, etc."], ["tafsir", "Tafsir", "We study an introduction to the science of tafsir, in addition to the tafsir of Surat al-Fatihah, Ayat al-Kursi and the ending of Surat al-Baqarah."], ["hadith", "Hadith", "We study a selection of the most authentic hadiths that represent the foundations of Sharia, ethics and manners, together with their benefits and subtleties."], ["seerah", "Seerah", "The student studies the complete biography of the Prophet ﷺ in a concise manner."], ["fiqh", "Fiqh", "The student studies the Book of Purification in full, then a large part of the Book of Prayer."], ["tarbiyah", "Tarbiyah Islamiyah", "In this semester we study rights: the right of Allah Almighty, then the right of His Prophet, the Companions, scholars, parents, spouses, the employer and the employee, etc."], ["arabic", "Arabic Language", "The student studies a brief introduction to the Arabic language, then the parts of speech: the word, the noun, the verb and the particle, etc."]], "secMsg": "Messages about the program", "msgTitle": "How Africa Academy changed my life", "secCert": "Enrollment certificate", "certText": "To get your enrollment certificate correctly, please make sure your personal profile data is correct by clicking the “Edit personal profile” button below.", "btnEdit": "Edit personal profile", "btnGet": "Get enrollment certificate", "secAdmin": "Administration", "adminCat": "Category: First Semester", "adminFrame": "Competency frameworks", "secLive": "Live broadcast schedule", "secBooks": "Buy books", "booksText": "As a special initiative from the store for participants this season, you can get a 15% discount by using this code during checkout. Discount code:", "shop": "Shop from here", "secSurvey": "Survey", "surveyText": "You can now help us improve the program by answering this survey, which takes only a few minutes, God willing. Your answers will have a great impact and will be taken into account as we develop the program.", "surveyBtn": "Click to answer the survey", "secFaq": "Most frequently asked questions", "faqCat": "Completion certificate and enrollment certificate", "faqQ": "What is the enrollment certificate in the Academy program? How can it be obtained? And is there a certificate for each study level?", "faqA": "You can get your enrollment certificate by logging in to your account in the Academy program and clicking the “Get enrollment certificate” link. The enrollment certificate is given to a participant registered in the Academy program, but it never means that the participant has taken any exam or passed any subject; it is only proof that the participant is registered in the Academy program.", "faqMore": "To learn more about the program,", "faqHere": "click here", "secGift": "Program gift", "giftTitle": "31 benefits in contemplating and reciting the Quran", "giftBtn": "Download the book", "contact": "Contact us", "c1": "Student affairs:", "c2": "Support:", "c3": "Management:", "privacy": "Privacy Policy", "sats": "Satellites", "fq": "Frequency", "pol": "Polarization", "vert": "Vertical", "sym": "Symbol rate", "satN1": "Nilesat", "satN2": "Hotbird", "rights": "© 2026 Africa Academy, All rights reserved."}, "ar": {"home": "الصفحة الرئيسية", "sem": "الفصل الأول", "logout": "تسجيل الخروج", "menuHome": "الصفحة الرئيسية", "menuCur": "المنهج", "menuSch": "الجدول", "menuSup": "دعم تسجيل الدخول", "menuStore": "سلسلة المعرفة", "participant": "مشارك", "heroTitle": "نهاية المستوى الأول", "heroSub1": "نرحب بكم", "heroSub2": "فرصة عظيمة للتعلم ونشر العلم", "intro": "نرحب بكم من جديد، ونسأل الله لكم التوفيق والسداد. يُمكنكم الآن مراجعة المجالات التي درستموها في هذا المستوى استعدادًا لبدء المستوى الجديد. ونُذكِّركم بأن نتائج الاختبارات التفاعلية ستُصدر خلال الأسابيع القادمة. وسوف يتم ترقية المشاركين إلى المستوى التالي تلقائيًا بعد تحقيق نسبة نجاح لا تقل عن 60% في المستوى السابق، دون الحاجة إلى التسجيل مرة أخرى.", "notice": "ونبشركم بأن سلسلة المعرفة الأفريقية متوفرة الآن في حسابكم بشكل إلكتروني مجاني عبر \"مكتبة أكاديمية أفريقيا\". ويمكنكم طلب النسخة الورقية الأصلية مع كافة مزاياها من خلال شبكة وكلائنا المعتمدين، وسيتم توصيلها مباشرة إلى أي مكان تختارونه. ونقدم خصمًا استثنائيًا بنسبة (15٪) لجميع المشاركين باستخدام كود الخصم (CODE15).", "store": "انتقل للمتجر", "subs": [["aqeedah", "العقيدة", "سندرس في هذا الفصل: معنى العقيدة وأهميتها ومصادر التلقي وأصول أهل السنة، وأسباب الانحراف عن العقيدة الصحيحة، والتوحيد وأركانه وأقسامه .. إلخ."], ["tafsir", "التفسير", "ندرس مدخلاً لعلم التفسير، بالإضافة إلى تفسير الفاتحة، وآية الكرسي، وخواتيم البقرة."], ["hadith", "الحديث", "ندرس نخبة من أهم الأحاديث الصحيحة التي تمثل أصول الشريعة والأخلاق والآداب مع فوائدها ولطائفها."], ["seerah", "السيرة", "يدرس الطالب السيرة النبوية كاملة، بشكل مختصر."], ["fiqh", "الفقه", "يدرس الطالب كتاب الطهارة كاملاً، ثم جزءًا كبيرًا من كتاب الصلاة.."], ["tarbiyah", "التربية الإسلامية", "ندرس في هذا الفصل: الحقوق متمثلة في حق الله تعالى ثم حق نبيه ثم الصحابة والعلماء والوالدين والأزواج والعامل ورب العمل ..إلخ."], ["arabic", "اللغة العربية", "يدرس الطالب مدخلاً مختصرًا للغة العربية، ثم أقسام الكلام والكلمة، والاسم والفعل والحرف .. إلخ."]], "secMsg": "من رسائلكم حول البرنامج", "msgTitle": "كيف غيّرت أكاديمية أفريقيا حياتي", "secCert": "إفادة التسجيل", "certText": "من أجل الحصول على إفادة التسجيل الخاصة بك بشكل صحيح، يرجى التأكد من صحة بيانات ملفك الشخصي وذلك من خلال النقر على زر \"تعديل الملف الشخصي\" أدناه", "btnEdit": "تعديل الملف الشخصي", "btnGet": "الحصول على إفادة التسجيل", "secAdmin": "الإدارة", "adminCat": "التصنيف: الفصل الأول", "adminFrame": "أطر الكفاءة", "secLive": "جدول البث المباشر", "secBooks": "شراء الكتب", "booksText": "كمبادرة من المتجر خاصة للمشاركين والمشاركات في هذا الموسم باستخدام هذا الكود أثناء عملية الشراء يمكنك الحصول على خصم 15٪ كود الخصم:", "shop": "تسوق من هنا", "secSurvey": "استبيان", "surveyText": "يمكنكم الآن مشكورين المساهمة في تطوير البرنامج من خلال الإجابة على هذا الاستبيان والذي يحتاج بإذن الله بضع دقائق فقط، ردودكم على أسئلة الاستبيان سيكون لها بالغ الأثر وستكون محل اهتمامنا لتطوير البرنامج.", "surveyBtn": "اضغط للإجابة عن الاستبيان", "secFaq": "الأسئلة الأكثر تكرارًا", "faqCat": "إفادة الإتمام وإفادة التسجيل", "faqQ": "ماهي إفادة التسجيل في برنامج الأكاديمية؟ وكيف يمكن الحصول عليها؟ وهل يوجد إفادة لكل مستوى دراسي؟", "faqA": "يمكنك الحصول على إفادة التسجيل الخاصة بك من خلال الدخول إلى حسابك في برنامج الأكاديمية ثم النقر على رابط الحصول على إفادة التسجيل. إن إفادة التسجيل في برنامج الأكاديمية تمنح للمشارك المسجل في برنامج الأكاديمية ولكنها لا تعني أبداً تقدّم المشارك إلى أي اختبار أو نجاحه في مادة من المواد وإنما هي فقط إثبات بأن المشارك مسجل في برنامج الأكاديمية.", "faqMore": "لمعرفة المزيد عن البرنامج", "faqHere": "اضغط هنا", "secGift": "هدية البرنامج", "giftTitle": "31 فائدة في تدبر وتلاوة القرآن", "giftBtn": "حمل الكتاب", "contact": "اتصل بنا", "c1": "شؤون الطلاب:", "c2": "الدعم:", "c3": "إدارة:", "privacy": "سياسة الخصوصية", "sats": "الأقمار الصناعية", "fq": "التردد", "pol": "الاستقطاب", "vert": "عمودي", "sym": "معدل الترميز", "satN1": "نيل سات", "satN2": "هوت بيرد", "rights": "© 2026 أكاديمية أفريقيا، جميع الحقوق محفوظة."}};
const DASH_COLORS = {aqeedah:['#2f8fb0','blue.webp'],tafsir:['#3f7a70','teal.webp'],hadith:['#4a7a3f','green.webp'],seerah:['#b06a2f','gold.webp'],fiqh:['#a94e4e','red.webp'],tarbiyah:['#d97a5a','red.webp'],arabic:['#8a4f9b','purple.webp']};
const DASH_X = {"en": {"uProfile": "Profile", "uGrades": "Grades", "mStore": "Academy Store", "mSupport": "Academic Support", "mLibrary": "Academy Library", "mCourses": "My Courses", "mSearch": "Academic support...", "lecture": "Lecture", "dlVideo": "Download lecture video", "dlAudio": "Download lecture as audio file", "toc": "Table of contents", "instructors": "Course instructors", "pickTeacher": "You can choose one of the teaching staff members.", "courseBook": "Course book", "dlBook": "Download the course book as PDF", "lectures": {"aqeedah": {"1": {"t": "The meaning of sound aqeedah"}, "23": {"t": "Second: the evidence of reason", "d": "This lecture explains what is in the Islamic Aqeedah course book, from “Second: the evidence of reason” on page 78 up to “Third: the evidence of the senses” on page 81."}, "24": {"t": "Third: the evidence of the senses", "d": "This lecture explains what is in the Islamic Aqeedah course book, from “Third: the evidence of the senses” on page 81 to the end of the book."}}}}, "ar": {"uProfile": "الملف الشخصي", "uGrades": "الدرجات", "mStore": "متجر الأكاديمية", "mSupport": "الدعم الأكاديمي", "mLibrary": "مكتبة الأكاديمية", "mCourses": "مقرراتي الدراسية", "mSearch": "الدعم الأكاديمي...", "lecture": "المحاضرة", "dlVideo": "تحميل فيديو المحاضرة", "dlAudio": "تحميل المحاضرة كملف صوت", "toc": "جدول المحتويات", "instructors": "مدرسو المقرر", "pickTeacher": "يمكنك اختيار أحد أعضاء هيئة التدريس.", "courseBook": "كتاب المقرر", "dlBook": "تحميل كتاب المقرر بصيغة PDF", "lectures": {"aqeedah": {"1": {"t": "معنى العقيدة الصحيحة"}, "23": {"t": "ثانيا دليل العقل", "d": "تغطي هذه المحاضرة شرحاً لما جاء في كتاب مقرر العقيدة الإسلامية من قوله (ثانيا دليل العقل) في الصفحة رقم 78 وحتى قوله (ثالثا: دليل الحس) في الصفحة رقم 81"}, "24": {"t": "ثالثا دليل الحس", "d": "تغطي هذه المحاضرة شرحاً لما جاء في كتاب مقرر العقيدة الإسلامية من قوله (ثالثا: دليل الحس) في الصفحة رقم 81 وحتى نهاية الكتاب"}}}}};
Object.assign(DASH.en, DASH_X.en); Object.assign(DASH.ar, DASH_X.ar);
DASH.am = Object.assign({}, DASH.en, {"home": "መነሻ", "sem": "የመጀመሪያ ሴሚስተር", "logout": "ውጣ", "menuHome": "መነሻ", "menuCur": "ስርዓተ ትምህርት", "menuSch": "መርሃ ግብር", "menuSup": "የመግቢያ ድጋፍ", "menuStore": "የዕውቀት ተከታታይ", "participant": "ተሳታፊ", "heroTitle": "የመጀመሪያው ደረጃ ማጠናቀቂያ", "heroSub1": "እንኳን ደህና መጡ", "heroSub2": "ዕውቀትን ለመማርና ለማሰራጨት ትልቅ ዕድል", "intro": "እንኳን በደህና ተመለሱ፤ አላህ ስኬትና ቀጥተኛ መንገድን እንዲለግሳችሁ እንለምናለን። አሁን በዚህ ደረጃ የተማራችኋቸውን ትምህርቶች ለአዲሱ ደረጃ ዝግጅት መከለስ ትችላላችሁ። የይነተገናኝ ፈተናዎች ውጤት በሚቀጥሉት ሳምንታት እንደሚወጣ እናስታውሳችኋለን። በቀደመው ደረጃ ቢያንስ 60% የማለፊያ ውጤት ያገኙ ተሳታፊዎች እንደገና መመዝገብ ሳያስፈልጋቸው በራስ-ሰር ወደ ቀጣዩ ደረጃ ይሸጋገራሉ።", "notice": "የአፍሪካ የዕውቀት ተከታታይ አሁን በመለያችሁ ውስጥ በ«የአፍሪካ አካዳሚ ቤተ መጻሕፍት» በኩል በኤሌክትሮኒክ መልክ በነጻ እንደሚገኝ ስንገልጽላችሁ ደስ ይለናል። ሁሉንም ጥቅሞች የያዘውን የታተመ ኦሪጅናል ቅጂ በተፈቀደላቸው ወኪሎቻችን መረብ በኩል ማዘዝ ትችላላችሁ፤ ወደመረጣችሁት ቦታ በቀጥታ ይደርሳል። እንዲሁም የቅናሽ ኮዱን (CODE15) ለሚጠቀሙ ተሳታፊዎች ሁሉ የ15% ልዩ ቅናሽ እናቀርባለን።", "store": "ወደ መደብር ሂድ", "subs": [["aqeedah", "አቂዳ", "በዚህ ሴሚስተር እንማራለን፦ የአቂዳ ትርጉምና አስፈላጊነት፣ የዕውቀት ምንጮች፣ የአህሉ ሱና መርሆች፣ ከትክክለኛ አቂዳ የመዘንበል ምክንያቶች፣ ተውሂድ፣ ምሰሶዎቹና አይነቶቹ፣ ወዘተ።"], ["tafsir", "ተፍሲር", "የተፍሲርን ሳይንስ መግቢያ እንዲሁም የሱረቱ አል-ፋቲሐን፣ የአያተል ኩርሲን እና የሱረቱ አል-በቀራ መጨረሻ ተፍሲር እንማራለን።"], ["hadith", "ሐዲስ", "የሸሪዓን፣ የሥነ ምግባርንና የአደብን መሰረቶች የሚወክሉ በጣም ትክክለኛ ሐዲሶች ምርጫን ከጥቅሞቻቸውና ከረቂቅ ነጥቦቻቸው ጋር እንማራለን።"], ["seerah", "ሲራ", "ተማሪው የነብዩ ﷺ ሙሉ የሕይወት ታሪክ በአጭሩ ይማራል።"], ["fiqh", "ፊቅህ", "ተማሪው የጡሃራ (የመጥራራት) መጽሐፍን ሙሉ በሙሉ፣ ከዚያም የሶላት መጽሐፍን ትልቅ ክፍል ይማራል።"], ["tarbiyah", "ተርቢያ እስላሚያ", "በዚህ ሴሚስተር መብቶችን እንማራለን፦ የአላህ ሰ.ወ. መብት፣ ከዚያም የነብዩ፣ የሰሃቦች፣ የሊቃውንት፣ የወላጆች፣ የትዳር አጋሮች፣ የአሰሪና የሰራተኛ መብቶች፣ ወዘተ።"], ["arabic", "የአረብኛ ቋንቋ", "ተማሪው የአረብኛ ቋንቋ አጭር መግቢያን፣ ከዚያም የንግግር ክፍሎችን፦ ቃል፣ ስም፣ ግስና ሀረግን (ሐርፍ)፣ ወዘተ ይማራል።"]], "secMsg": "ስለ ፕሮግራሙ የተላኩ መልእክቶች", "msgTitle": "አፍሪካ አካዳሚ ሕይወቴን እንዴት ለወጠው", "secCert": "የምዝገባ ማረጋገጫ", "certText": "የምዝገባ ማረጋገጫዎን በትክክል ለማግኘት፣ ከታች ያለውን «መገለጫዬን አርም» ቁልፍ በመጫን የመገለጫዎ መረጃ ትክክል መሆኑን ያረጋግጡ።", "btnEdit": "መገለጫዬን አርም", "btnGet": "የምዝገባ ማረጋገጫ አግኝ", "secAdmin": "አስተዳደር", "adminCat": "ምድብ፦ የመጀመሪያ ሴሚስተር", "adminFrame": "የብቃት ማዕቀፎች", "secLive": "የቀጥታ ስርጭት መርሃ ግብር", "secBooks": "መጻሕፍትን ይግዙ", "booksText": "ከመደብሩ ለዚህ ወቅት ተሳታፊዎች በተዘጋጀ ልዩ ጥረት፣ ሲገዙ ይህን ኮድ በመጠቀም 15% ቅናሽ ማግኘት ይችላሉ። የቅናሽ ኮድ፦", "shop": "ከዚህ ይሸምቱ", "secSurvey": "ጥናት", "surveyText": "ይህን ጥናት በመመለስ ፕሮግራሙን ለማሻሻል አሁን ሊያግዙን ይችላሉ፤ ኢንሻአላህ ጥቂት ደቂቃዎችን ብቻ ይወስዳል። ለጥናቱ ጥያቄዎች የሚሰጡት መልስ ትልቅ ተጽዕኖ ይኖረዋል፤ ፕሮግራሙን ስናሻሽልም ግምት ውስጥ እናስገባዋለን።", "surveyBtn": "ጥናቱን ለመመለስ ይጫኑ", "secFaq": "በብዛት የሚጠየቁ ጥያቄዎች", "faqCat": "የማጠናቀቂያ ማረጋገጫና የምዝገባ ማረጋገጫ", "faqQ": "በአካዳሚው ፕሮግራም የምዝገባ ማረጋገጫ ምንድን ነው? እንዴትስ ማግኘት ይቻላል? ለእያንዳንዱ የትምህርት ደረጃስ ማረጋገጫ አለ?", "faqA": "የምዝገባ ማረጋገጫዎን በአካዳሚው ፕሮግራም መለያዎ ውስጥ በመግባት «የምዝገባ ማረጋገጫ አግኝ» የሚለውን አገናኝ በመጫን ማግኘት ይችላሉ። የምዝገባ ማረጋገጫ በአካዳሚው ፕሮግራም ለተመዘገበ ተሳታፊ ይሰጣል፤ ነገር ግን ተሳታፊው ማንኛውንም ፈተና እንደወሰደ ወይም በማንኛውም ትምህርት እንዳለፈ ፈጽሞ አያመለክትም፤ ተሳታፊው በአካዳሚው ፕሮግራም መመዝገቡን ብቻ የሚያረጋግጥ ነው።", "faqMore": "ስለ ፕሮግራሙ የበለጠ ለማወቅ፣", "faqHere": "እዚህ ይጫኑ", "secGift": "የፕሮግራሙ ስጦታ", "giftTitle": "ቁርአንን በማስተንተንና በማንበብ 31 ጥቅሞች", "giftBtn": "መጽሐፉን አውርድ", "contact": "ያግኙን", "c1": "የተማሪዎች ጉዳይ፦", "c2": "ድጋፍ፦", "c3": "አስተዳደር፦", "privacy": "የግላዊነት ፖሊሲ", "sats": "ሳተላይቶች", "fq": "ድግግሞሽ", "pol": "ፖላራይዜሽን", "vert": "ቋሚ", "sym": "የምልክት መጠን", "satN1": "ናይልሳት", "satN2": "ሆትበርድ", "rights": "© 2026 አፍሪካ አካዳሚ፤ መብቱ በህግ የተጠበቀ ነው።", "uProfile": "መገለጫ", "uGrades": "ውጤቶች", "mStore": "የአካዳሚ መደብር", "mSupport": "የትምህርት ድጋፍ", "mLibrary": "የአካዳሚ ቤተ መጻሕፍት", "mCourses": "ትምህርቶቼ", "mSearch": "የትምህርት ድጋፍ...", "lecture": "ትምህርት", "dlVideo": "የትምህርቱን ቪዲዮ አውርድ", "dlAudio": "ትምህርቱን እንደ ድምፅ ፋይል አውርድ", "toc": "ማውጫ", "instructors": "የኮርሱ መምህራን", "pickTeacher": "ከመምህራን አንዱን መምረጥ ይችላሉ።", "courseBook": "የኮርሱ መጽሐፍ", "dlBook": "የኮርሱን መጽሐፍ በPDF አውርድ", "lectures": {"aqeedah": {"1": {"t": "የትክክለኛ አቂዳ ትርጉም"}, "23": {"t": "ሁለተኛ፦ የአእምሮ ማስረጃ", "d": "ይህ ትምህርት በእስላማዊ አቂዳ የኮርስ መጽሐፍ ውስጥ ከገጽ 78 «ሁለተኛ፦ የአእምሮ ማስረጃ» ጀምሮ እስከ ገጽ 81 «ሦስተኛ፦ የስሜት ሕዋሳት ማስረጃ» ድረስ ያለውን ያብራራል።"}, "24": {"t": "ሦስተኛ፦ የስሜት ሕዋሳት ማስረጃ", "d": "ይህ ትምህርት በእስላማዊ አቂዳ የኮርስ መጽሐፍ ውስጥ ከገጽ 81 «ሦስተኛ፦ የስሜት ሕዋሳት ማስረጃ» ጀምሮ እስከ መጽሐፉ መጨረሻ ድረስ ያለውን ያብራራል።"}}}});
let dashUser = '';
function dashLang(){ return currentLang==='ar' ? 'ar' : (currentLang==='am' ? 'am' : 'en'); }
function dashSec(icon,title){ return `<div class="d-sec-h"><span class="d-ico">${icon}</span><span>${esc(title)}</span></div>`; }
function renderDash(){
  const o = document.getElementById('dashOverlay'); if(!o) return;
  const L = dashLang(), D = DASH[L];
  o.setAttribute('dir', L==='ar' ? 'rtl' : 'ltr');
  const name = dashUser || D.participant;
  const tm = (T[currentLang].testimonials||[])[1] || {text:'',name:'',loc:''};
  const img = (src,cls,label)=> src ? `<img loading="lazy" decoding="async" class="${cls}" src="${esc(src)}" alt="">` : `<div class="${cls} d-ph" title="${esc(label)}"></div>`;
  const subs = D.subs.map(sb=>{ const c=DASH_COLORS[sb[0]]; return `
    <div class="d-sub" onclick="openCourse('${sb[0]}')" role="button" tabindex="0">
      <img loading="lazy" decoding="async" class="d-rib" src="${IMG}${c[1]}" alt="">
      <div class="d-sub-thumb" style="background:linear-gradient(135deg,${c[0]}33,${c[0]}88)"><img loading="lazy" decoding="async" src="${IMG}book.250y90gsf1f_4.svg" alt=""></div>
      <div class="d-sub-txt"><h3 style="color:${c[0]}">${esc(sb[1])}</h3><p>${esc(sb[2])}</p></div>
    </div>`; }).join('');
  o.innerHTML = `
  <div class="d-wrap">
    ${dashHeader('d')}
    <div class="d-crumb"><a href="javascript:void(0)" onclick="openDash()">${esc(D.home)}</a><i>›</i><span>${esc(D.sem)}</span></div>
    <div class="d-hero" ${DASH_IMAGES.hero?`style="background-image:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55)),url('${esc(DASH_IMAGES.hero)}')"`:''}>
      <h2>${esc(D.heroTitle)}</h2><p>${esc(D.heroSub1)}<br>${esc(D.heroSub2)}</p>
    </div>
    <p class="d-intro">${esc(D.intro)}</p>
    <div class="d-notice"><p>${esc(D.notice)}</p><button type="button" class="d-btn d-btn-gold" onclick="openKnowledgeSeries()">${esc(D.store)}</button></div>
    <div class="d-subs">${subs}</div>
    <div class="d-grid">
      <section class="d-card">${dashSec('✱',D.secMsg)}
        <div class="d-quote"><h4><span class="d-qm">”</span>${esc(D.msgTitle)}</h4><p dir="auto">${esc(tm.text)}</p><div class="d-qline"></div><b>${esc(tm.name)}${tm.loc?' — '+esc(tm.loc):''}</b></div></section>
      <section class="d-card">${dashSec('▤',D.secCert)}
        <img loading="lazy" decoding="async" class="d-cert" src="${IMG}1796986922253.webp" alt="">
        <p>${esc(D.certText)}</p>
        <button type="button" class="d-btn d-btn-blue" onclick="alert_no_backend()">✎ ${esc(D.btnEdit)}</button>
        <button type="button" class="d-btn d-btn-green" onclick="alert_no_backend()">${esc(D.btnGet)}</button></section>
      <section class="d-card">${dashSec('⚙',D.secAdmin)}<ul class="d-admin"><li>▾ ${esc(D.adminCat)}</li><li>▲ ${esc(D.adminFrame)}</li></ul></section>
      <section class="d-card">${dashSec('▶',D.secLive)}${img(DASH_IMAGES.live,'d-pic d-live','live')}</section>
      <section class="d-card">${dashSec('i',D.secBooks)}<img loading="lazy" decoding="async" class="d-pic d-books" src="${IMG}books-en.webp" alt="">
        <p>${esc(D.booksText)} <b dir="ltr">CODE15</b></p><button type="button" class="d-btn d-btn-blue" onclick="openKnowledgeSeries()">🛒 ${esc(D.shop)}</button></section>
      <section class="d-card"><div class="d-sec-h d-plain"><span>${esc(D.secSurvey)}</span></div>${img(DASH_IMAGES.survey,'d-pic d-survey','survey')}
        <p>${esc(D.surveyText)}</p><button type="button" class="d-btn d-btn-green" onclick="alert_no_backend()">${esc(D.surveyBtn)}</button></section>
      <section class="d-card">${dashSec('✱',D.secFaq)}
        <div class="d-faq"><h4>${esc(D.faqCat)} <span class="d-q">?</span></h4><h5>${esc(D.faqQ)}</h5><p>${esc(D.faqA)}</p>
        <p class="d-faq-more">${esc(D.faqMore)} <a href="javascript:void(0)" onclick="openLoginSupport('Login to my profile')">${esc(D.faqHere)}</a></p></div></section>
      <section class="d-card">${dashSec('✱',D.secGift)}
        <div class="d-gift"><h4>${esc(D.giftTitle)}</h4>${img(DASH_IMAGES.gift,'d-gift-img','gift')}<button type="button" class="d-btn d-btn-outline" onclick="alert_no_backend()">⬇ ${esc(D.giftBtn)}</button></div></section>
    </div>
    <footer class="d-foot">
      <h3>${esc(D.contact)}</h3>
      <p>${esc(D.c1)} <span dir="ltr">studentaffairs@africa-academy.com</span></p>
      <p>${esc(D.c2)} <span dir="ltr">support@africa-academy.com</span></p>
      <p>${esc(D.c3)} <span dir="ltr">management@africa-academy.com</span></p>
      <p class="d-priv"><a href="javascript:void(0)" onclick="openPrivacy()">${esc(D.privacy)}</a></p>
      <h3>${esc(D.sats)}</h3>
      <table class="d-sat"><tr><td>${esc(D.satN2)}</td><td dir="ltr">11747</td></tr><tr><td>${esc(D.pol)}</td><td>${esc(D.vert)}</td></tr><tr><td>${esc(D.sym)}</td><td dir="ltr">27,500</td></tr>
      <tr class="d-sep"><td>${esc(D.satN1)}</td><td dir="ltr">11277</td></tr><tr><td>${esc(D.pol)}</td><td>${esc(D.vert)}</td></tr><tr><td>${esc(D.sym)}</td><td dir="ltr">27,500</td></tr></table>
      <div class="d-copy">${esc(D.rights)}</div>
    </footer>
  </div>`;
}
function alert_no_backend(){ /* TODO: connect to your back-end */ }
function dashToggle(pfx,which){
  const ids={User:pfx+'User',Menu:pfx+'Menu',Courses:pfx+'Courses'};
  const el=document.getElementById(ids[which]); if(!el) return;
  const willOpen=!el.classList.contains('open');
  if(which==='User'){ const m=document.getElementById(ids.Menu); if(m) m.classList.remove('open'); }
  if(which==='Menu'){ const u=document.getElementById(ids.User); if(u) u.classList.remove('open'); }
  el.classList.toggle('open',willOpen);
}
function dashLogout(){
  apiFetch('/auth/logout',{method:'POST'}); API.user=null;
  closeAllDetails(); dashUser=''; window.scrollTo(0,0);
}
function openDash(){
  closeAllDetails(); renderDash();
  const d=document.getElementById('dashOverlay'); d.classList.add('open'); d.scrollTop=0; window.scrollTo(0,0);
}
function dashSearch(pfx){
  const q=document.getElementById(pfx+'Search').value.trim();
  openLoginSupport(q||'Login to my profile');
}
function dashHeader(pfx){
  const L=dashLang(), D=DASH[L], name=dashUser||D.participant;
  const courses=D.subs.map(sb=>`<a href="javascript:void(0)" onclick="openCourse('${sb[0]}')">${esc(sb[1])}</a>`).join('');
  return `
    <div class="d-head">
      <div class="brand"><svg viewBox="0 0 100 100"><use href="#logoIcon"/></svg><div class="names"><span class="ar-name">برنامج أكاديمية افريقيا</span><span class="en-name">AFRICA ACADEMY</span></div></div>
      <div class="d-user">
        <img loading="lazy" decoding="async" class="d-avatar" src="${esc(DASH_IMAGES.avatar)}" alt="">
        <div class="d-user-info"><div class="d-user-name" onclick="dashToggle('${pfx}','User')">${esc(name)}</div><button type="button" class="d-caret" onclick="dashToggle('${pfx}','User')" aria-label="User menu">▾</button>
          <div class="d-pop d-userpop" id="${pfx}User">
            <a href="javascript:void(0)" onclick="alert_no_backend()"><span class="d-pi">👤</span>${esc(D.uProfile)}</a>
            <a href="javascript:void(0)" onclick="openGrades()"><span class="d-pi">▦</span>${esc(D.uGrades)}</a>
            <a href="javascript:void(0)" class="d-out" onclick="dashLogout()"><span class="d-pi">⎋</span>${esc(D.logout)}</a>
          </div></div>
      </div>
    </div>
    <div class="d-nav">
      <button type="button" class="d-yel" onclick="openDash()" aria-label="${esc(D.home)}"><svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z"/></svg></button>
      <button type="button" class="d-yel d-burger" onclick="dashToggle('${pfx}','Menu')" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
    <div class="d-menu" id="${pfx}Menu">
      <a href="javascript:void(0)" onclick="openKnowledgeSeries()">${esc(D.mStore)}</a>
      <a href="javascript:void(0)" onclick="openLoginSupport('Login to my profile')">${esc(D.mSupport)}</a>
      <a href="javascript:void(0)" onclick="openKnowledgeSeries()">${esc(D.mLibrary)}</a>
      <a href="javascript:void(0)" class="d-has-sub" onclick="dashToggle('${pfx}','Courses')"><span>▾</span> ${esc(D.mCourses)}</a>
      <div class="d-sublist" id="${pfx}Courses">${courses}</div>
      <div class="d-search"><button type="button" onclick="dashSearch('${pfx}')" aria-label="Search">🔍</button><input type="text" id="${pfx}Search" placeholder="${esc(D.mSearch)}" onkeydown="if(event.key==='Enter')dashSearch('${pfx}')"></div>
    </div>`;
}
/* ---------------- COURSE PAGE ---------------- */
// Put your lecture videos here, e.g. COURSE_VIDEOS['aqeedah-1']='videos/aqeedah-1.mp4'
const COURSE_VIDEOS = {};
const COURSE_AUDIO = {};
const COURSE_BOOK_PDF = {};
const COURSE_TEACHERS = {aqeedah:[1,6], seerah:[2,4,9], tarbiyah:[3], arabic:[5], hadith:[7], tafsir:[8], fiqh:[]};
const COURSE_BOOKS = {aqeedah:'book1.webp', fiqh:'book2.webp', hadith:'book3.webp', seerah:'book4.webp', tarbiyah:'book5.webp', tafsir:'book6.webp'};
let courseKey='aqeedah', courseTeacher=0;
function openCourse(key){
  courseKey=key; courseTeacher=0;
  closeAllDetails(); renderCourse();
  const o=document.getElementById('courseOverlay'); o.classList.add('open'); o.scrollTop=0; window.scrollTo(0,0);
}
function selectTeacher(i){ courseTeacher=i; renderCourse(true); }
function renderCourse(keepScroll){
  const o=document.getElementById('courseOverlay'); if(!o) return;
  const L=dashLang(), D=DASH[L];
  o.setAttribute('dir', L==='ar'?'rtl':'ltr');
  const keep=o.scrollTop;
  const sb=D.subs.find(x=>x[0]===courseKey)||D.subs[0];
  const col=DASH_COLORS[courseKey][0];
  const lec=(D.lectures&&D.lectures[courseKey])||{};
  const ids=COURSE_TEACHERS[courseKey]||[];
  const fac=T[currentLang].facultyData||[];
  const teachers=ids.map(id=>fac.find(f=>f.id===id)).filter(Boolean);
  const player=(key,label)=> COURSE_VIDEOS[key]
    ? `<video class="c-video" controls preload="none" src="${esc(COURSE_VIDEOS[key])}"></video>`
    : `<div class="c-video c-ph"><span class="c-play">▶</span><em>${esc(label)}</em></div>`;
  let lectures='', toc='';
  for(let n=1;n<=24;n++){
    const k=courseKey+'-'+n, li=lec[n]||{};
    lectures+=`
    <div class="c-lec" id="lec-${n}">
      <h3 class="c-lec-h">${esc(D.lecture)} ${n}</h3>
      ${player(k, sb[1]+' — '+D.lecture+' '+n)}
      ${li.t?`<h4 class="c-lec-t">${esc(li.t)}</h4>`:''}
      ${li.d?`<p class="c-lec-d">${esc(li.d)}</p>`:''}
      <div class="c-dl">
        <a href="${COURSE_VIDEOS[k]?esc(COURSE_VIDEOS[k]):'javascript:void(0)'}" ${COURSE_VIDEOS[k]?'download':''}><span class="c-dli c-dlv">◉</span>${esc(D.dlVideo)}</a>
        <a href="${COURSE_AUDIO[k]?esc(COURSE_AUDIO[k]):'javascript:void(0)'}" ${COURSE_AUDIO[k]?'download':''}><span class="c-dli c-dla">♪</span>${esc(D.dlAudio)}</a>
      </div>
    </div>`;
    toc+=`<li><a href="javascript:void(0)" onclick="document.getElementById('lec-${n}').scrollIntoView({behavior:'smooth'})">${esc(D.lecture)} ${n}</a></li>`;
  }
  const tCards=teachers.map((t,i)=>`
    <div class="c-teacher ${i===courseTeacher?'sel':''}" >
      <button type="button" class="c-t-img" onclick="selectTeacher(${i})"><img loading="lazy" decoding="async" src="${esc(t.img)}" alt="">${i===courseTeacher?'<span class="c-chk">✓</span>':''}</button>
      <div class="c-t-name"><a href="javascript:void(0)" onclick="openBio(${t.id})"><span class="c-info">i</span></a> ${esc(t.name)}</div>
    </div>`).join('');
  const book=COURSE_BOOKS[courseKey];
  o.innerHTML=`
  <div class="d-wrap">
    ${dashHeader('c')}
    <div class="d-crumb"><a href="javascript:void(0)" onclick="openDash()">${esc(D.home)}</a><i>›</i><span>${esc(sb[1])}</span></div>
    <div class="c-body">
      <h2 class="c-title" style="color:${col}">${esc(sb[1])}</h2>
      ${player(courseKey+'-intro', sb[1])}
      <p class="c-intro">${esc(sb[2])}</p>
      ${lectures}
      <section class="d-card">${dashSec('✱',D.toc)}<ul class="c-toc"><li class="c-toc-h">${esc(sb[1])}</li>${toc}</ul></section>
      <section class="d-card">${dashSec('▤',D.secCert)}
        <img loading="lazy" decoding="async" class="d-cert" src="${IMG}1796986922253.webp" alt="">
        <p>${esc(D.certText)}</p>
        <button type="button" class="d-btn d-btn-blue" onclick="alert_no_backend()">✎ ${esc(D.btnEdit)}</button>
        <button type="button" class="d-btn d-btn-green" onclick="alert_no_backend()">${esc(D.btnGet)}</button></section>
      ${teachers.length?`<section class="d-card">${dashSec('✱',D.instructors)}<p class="c-pick">${esc(D.pickTeacher)}</p><div class="c-teachers">${tCards}</div></section>`:''}
      <section class="d-card">${dashSec('i',D.courseBook)}
        <div class="c-book">${book?`<img loading="lazy" decoding="async" src="${/^(\/|https:)/.test(book)?esc(book):IMG+book}" alt="">`:'<div class="d-ph c-book-ph"></div>'}
        <a href="${COURSE_BOOK_PDF[courseKey]?esc(COURSE_BOOK_PDF[courseKey]):'javascript:void(0)'}" ${COURSE_BOOK_PDF[courseKey]?'target="_blank" rel="noopener" download':''}><span class="c-pdf">▮</span> ${esc(D.dlBook)}</a></div></section>
      <section class="d-card">${dashSec('▶',D.secLive)}${DASH_IMAGES.live?`<img loading="lazy" decoding="async" class="d-pic d-live" src="${esc(DASH_IMAGES.live)}" alt="">`:'<div class="d-pic d-live d-ph"></div>'}</section>
    </div>
    ${dashFooter(D)}
  </div>`;
  if(keepScroll) o.scrollTop=keep;
}
function dashFooter(D){
  return `<footer class="d-foot">
      <h3>${esc(D.contact)}</h3>
      <p>${esc(D.c1)} <span dir="ltr">studentaffairs@africa-academy.com</span></p>
      <p>${esc(D.c2)} <span dir="ltr">support@africa-academy.com</span></p>
      <p>${esc(D.c3)} <span dir="ltr">management@africa-academy.com</span></p>
      <p class="d-priv"><a href="javascript:void(0)" onclick="openPrivacy()">${esc(D.privacy)}</a></p>
      <h3>${esc(D.sats)}</h3>
      <table class="d-sat"><tr><td>${esc(D.satN2)}</td><td dir="ltr">11747</td></tr><tr><td>${esc(D.pol)}</td><td>${esc(D.vert)}</td></tr><tr><td>${esc(D.sym)}</td><td dir="ltr">27,500</td></tr>
      <tr class="d-sep"><td>${esc(D.satN1)}</td><td dir="ltr">11277</td></tr><tr><td>${esc(D.pol)}</td><td>${esc(D.vert)}</td></tr><tr><td>${esc(D.sym)}</td><td dir="ltr">27,500</td></tr></table>
      <div class="d-copy">${esc(D.rights)}</div>
    </footer>`;
}
async function submitLogin(){
  const e=document.getElementById('loginEmail').value.trim();
  const pw=document.getElementById('loginPass').value;
  const msg=document.getElementById('loginMsg');
  const ok=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && pw.length>0;
  if(!ok){ msg.className='reset-msg err'; msg.textContent=T[currentLang].loginInvalid; return; }
  msg.textContent='';
  const r=await apiFetch('/auth/login',{method:'POST',body:{email:e,password:pw}});
  if(!r.ok){ msg.className='reset-msg err'; msg.textContent=apiMsg(r.data.error); return; }
  document.getElementById('loginPass').value='';
  await startDashboard(r.data.user);
}
