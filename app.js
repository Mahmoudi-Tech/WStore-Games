/* =========================================================================
   Witcher Store Games — Official Website Logic
   - Zero visible download URLs in DOM (button-triggered direct downloads)
   - Latest release only, live automatic sync (no fake/mock versions)
   - Safe storage & CORS-friendly fetch with fallback chain
   - Interactive 3D emblem tilt, spotlight hover glow, lightbox & toasts
   - Full AR/EN i18n
   ========================================================================= */

(function () {
  "use strict";

  const REPO_OWNER = "Mahmoudi-Tech";
  const REPO_NAME = "WStore-Games";
  const LATEST_RELEASE_API_URL = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`;
  const RELEASES_LIST_API_URL = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases?per_page=5`;
  const APP_CONFIG_BLOB_ID = "f6913522f36f73aae684";
  const NPOINT_BASE_URL = "https://api.npoint.io/";
  const CACHE_KEY = "witcher_store_latest_release_v4";
  const CACHE_TTL_MS = 5 * 60 * 1000;
  const FETCH_TIMEOUT_MS = 10000;

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors in sandboxed / private / file:// contexts
    }
  }

  const I18N = {
    ar: {
      "brand.tagline": "المتجر الرسمي لشحن الألعاب",
      "nav.showcase": "الألعاب والبطاقات",
      "nav.discounts": "أكواد الخصم",
      "nav.track": "تتبع الطلب",
      "nav.features": "المميزات",
      "nav.download": "مركز التحميل",
      "nav.updates": "آخر تحديث",
      "nav.community": "الدعم",
      "nav.getApp": "تحميل APK",
      "hero.badge": "الموقع الرسمي لتطبيق Witcher Store Games",
      "hero.titlePrefix": "عالمك الأسرع والأقوى لـ",
      "hero.description":
        "تطبيق متكامل لشحن الألعاب والبطاقات الرقمية بتجربة فائقة السرعة والأمان: محفظة إلكترونية ذكية، أكواد خصم وقسائم، تتبع لحظي لحالة كل طلب، ودردشة فورية مع الدعم الفني — مع تحديثات رسمية تلقائية فور إطلاقها.",
      "hero.downloadCta": "تحميل التطبيق مباشرة (APK)",
      "hero.updatesCta": "استعراض آخر تحديث",
      "hero.metaVersion": "أحدث إصدار",
      "hero.metaSize": "حجم التطبيق",
      "hero.metaPlatform": "النظام المدعوم",
      "hero.metaSource": "حالة النسخة",
      "hero.metaSourceVal": "رسمية موثقة",
      "hero.chip1Title": "تحديثات تلقائية",
      "hero.chip1Sub": "مزامنة رسمية فورية",
      "hero.chip2Title": "حماية كاملة",
      "hero.chip2Sub": "App Check & Biometric",
      "showcase.tag": "عالم الألعاب والبطاقات",
      "showcase.title": "تصميم رسمي حصري لكل أقسام Witcher Store Games",
      "showcase.subtitle":
        "تصميمات احترافية موحدة بألوان التطبيق الرسمية ومختومة بشعار Witcher Store Games الرسمي — اضغط على أي صورة لعرضها بالحجم الكامل.",
      "showcase.zoom": "عرض كامل",
      "showcase.card1Badge": "شحن مباشر",
      "showcase.card1Desc":
        "باقات شحن شدات متعددة بأسعار واضحة مع دعم الأقسام الفرعية وتتبع حالة الشحن.",
      "showcase.card2Badge": "تسليم سريع",
      "showcase.card2Desc":
        "شحن الجواهر والعروض عبر واجهة بسيطة تدعم إدخال معرف اللاعب وإرفاق الإيصال بأمان.",
      "showcase.card3Badge": "Steam & Epic",
      "showcase.card3Title": "شراء ألعاب Epic و Steam",
      "showcase.card3Desc":
        "شراء الألعاب الأصلية من متاجر Steam وEpic Games بالإضافة إلى اشتراكات وبطاقات VIP بأسعار مميزة.",
      "showcase.card4Badge": "قسائم فورية",
      "showcase.card4Title": "بطاقات الهدايا والقسائم الرقمية",
      "showcase.card4Desc":
        "بطاقات شحن المتاجر الرقمية وأكواد القسائم الترويجية بتسليم موثوق وفوري داخل حسابك.",
      "showcase.card5Badge": "PC & Console",
      "showcase.card5Title": "ألعاب الكونسول والكمبيوتر",
      "showcase.card5Desc":
        "شحن واشتراكات منصات الألعاب الكبرى مثل PlayStation وXbox وSteam بأسعار تنافسية ودعم متواصل.",
      "features.tag": "لماذا Witcher Store Games؟",
      "features.title": "مميزات مصممة خصيصاً للاعبين",
      "features.subtitle":
        "كل ما تحتاجه لإدارة شحن ألعابك، رصيدك، وطلباتك في تطبيق واحد سريع وآمن بنفس الهوية الداكنة الاحترافية.",
      "features.f1Title": "شحن فوري وآمن",
      "features.f1Desc":
        "شحن باقات PUBG Mobile UC وFree Fire Diamonds والبطاقات الرقمية بخطوات واضحة وإيصالات رسمية موثقة.",
      "features.f2Title": "محفظة إلكترونية وقسائم",
      "features.f2Desc":
        "اشحن رصيدك وتابع كل حركة مالية بدقة، مع دعم كامل لقسائم الشحن وأكواد الخصم الترويجية.",
      "features.f3Title": "تتبع مباشر للطلبات",
      "features.f3Desc":
        "شاهد حالة طلبك لحظة بلحظة عبر مراحل واضحة من الاستلام والمراجعة وحتى إتمام الشحن بنجاح.",
      "features.f4Title": "دردشة فورية مع الدعم",
      "features.f4Desc":
        "تواصل سريع مع فريق الدعم الفني من داخل التطبيق مع إمكانية إرفاق الطلب مباشرة، بالإضافة إلى دعم واتساب.",
      "features.f5Title": "أمان وحماية متعددة الطبقات",
      "features.f5Desc":
        "تسجيل دخول عبر Google، قفل ودخول بالبصمة الحيوية، وحماية سحابية عبر Firebase App Check.",
      "features.f6Title": "نظام مكافآت الإحالة",
      "features.f6Desc":
        "احصل على كود إحالة خاص بك وشاركه مع أصدقائك لمتابعة استخداماته ومكافآتك مباشرة داخل حسابك.",
      "download.tag": "مركز التحميل الرسمي",
      "download.title": "حمّل أحدث إصدار APK بضغطة واحدة",
      "download.subtitle":
        "يبدأ التحميل المباشر تلقائياً فور الضغط على الزر بدون إظهار روابط خارجية، وبمزامنة فورية مع أحدث إصدار رسمي.",
      "download.check1": "✓ تحميل مباشر فوري",
      "download.check2": "✓ نسخة أصلية موثقة",
      "download.check3": "✓ بدون إعلانات أو روابط وسيطة",
      "download.specsTitle": "معلومات النسخة الحالية",
      "download.specsSub": "تُحدَّث البيانات تلقائياً عند نشر أي إصدار جديد.",
      "download.loadingStatus": "جاري جلب بيانات الإصدار...",
      "download.latestStatus": "أحدث إصدار رسمي",
      "download.unavailableStatus": "تعذر التحقق حالياً",
      "download.noApkStatus": "لا يوجد ملف مرفق حالياً",
      "download.refresh": "تحديث الآن",
      "download.versionLabel": "رقم الإصدار",
      "download.buildLabel": "رقم البناء",
      "download.dateLabel": "تاريخ الإصدار",
      "download.sizeLabel": "حجم الملف",
      "download.summaryTitle": "ملخص أحدث تحديث",
      "download.loadingSummary":
        "جاري الاتصال بخادم التحديثات الرسمي لقراءة تفاصيل آخر إصدار...",
      "download.checkingBtn": "جاري تجهيز ملف التحميل الرسمي...",
      "download.downloadNow": "تحميل APK مباشر",
      "download.unavailableBtn": "ملف التحميل غير متوفر حالياً",
      "download.sourceNote":
        "نسخة رسمية موثقة ومحدثة تلقائياً من Witcher Store Games.",
      "updates.tag": "آخر تحديث رسمي",
      "updates.title": "تفاصيل أحدث إصدار من Witcher Store Games",
      "updates.subtitle":
        "يُعرض هنا آخر تحديث منشور تلقائياً مع أهم الإضافات الجديدة والإصلاحات وزر التحميل المباشر.",
      "community.tag": "القنوات الرسمية والدعم",
      "community.title": "تواصل مع فريق Witcher Store Games",
      "community.subtitle":
        "روابط رسمية موثقة لخدمة العملاء، مجتمع اللاعبين، وقناة الإعلانات والعروض.",
      "community.waSupportTitle": "دعم واتساب المباشر",
      "community.waSupportDesc":
        "تواصل مباشر مع فريق الدعم الفني للرد على الاستفسارات ومتابعة الطلبات.",
      "community.waGroupTitle": "جروب مجتمع اللاعبين",
      "community.waGroupDesc":
        "انضم إلى اللاعبين لمشاركة التحديثات، العروض الحصرية، والمسابقات.",
      "community.waChannelTitle": "قناة الإعلانات الرسمية",
      "community.waChannelDesc":
        "إشعارات العروض اليومية وإعلانات الإصدارات الجديدة فور صدورها.",
      "community.cta": "تواصل الآن ←",
      "community.joinCta": "انضم الآن ←",
      "community.followCta": "تابع القناة ←",
      "footer.copy": "© 2026 Witcher Store Games — Mahmoudi-Tech. جميع الحقوق محفوظة.",
      "dynamic.notSpecified": "غير مذكور",
      "dynamic.noNotes": "لم تُضف ملاحظات تفصيلية لهذا الإصدار بعد.",
      "dynamic.groupFeatures": "الإضافات والمميزات الجديدة",
      "dynamic.groupFixes": "الإصلاحات والتحسينات",
      "dynamic.groupGeneral": "تفاصيل الإصدار",
      "dynamic.latestBadge": "أحدث إصدار",
      "dynamic.downloadThis": "تحميل هذا الإصدار (APK)",
      "dynamic.noApkAlertTitle": "ملف التحميل غير مرفق بعد في هذا الإصدار",
      "dynamic.noApkAlertMsg":
        "يرجى الضغط على تحديث لاحقاً للتحقق من توفر ملف التثبيت الرسمي.",
      "dynamic.fetchErrorTitle": "تعذر جلب بيانات أحدث إصدار حالياً",
      "dynamic.fetchErrorMsg":
        "قد يكون هناك انقطاع مؤقت في خادم التحديثات. لا يتم عرض أي إصدارات وهمية — يرجى إعادة المحاولة بعد قليل.",
      "dynamic.emptyReleases": "لا توجد إصدارات منشورة حالياً.",
      "toast.startingDownload": "جاري بدء تحميل التطبيق الرسمي الآن...",
      "toast.preparing": "جاري تجهيز أحدث نسخة للتحميل...",
      "toast.unavailable": "تعذر بدء التحميل حالياً — اضغط تحديث وحاول مجدداً.",
      "toast.codeCopied": "تم نسخ كود الخصم بنجاح!",
      "toast.orderIdCopied": "تم نسخ رقم الطلب بنجاح!",
      "discounts.tag": "أكواد الخصم المباشرة",
      "discounts.title": "كوبونات وخصومات حصرية محدّثة تلقائياً",
      "discounts.subtitle": "أي كود خصم فعّال يُضاف من داخل تطبيق Witcher Store Games يظهر هنا تلقائياً — اضغط على نسخ الكود واستخدمه أثناء الشراء.",
      "discounts.refresh": "تحديث الأكواد",
      "discounts.emptyTitle": "لا توجد أكواد خصم نشطة حالياً",
      "discounts.emptyDesc": "تابع هذه الصفحة أو قناة الإعلانات — أي كود خصم جديد يُضاف داخل التطبيق يظهر هنا تلقائياً.",
      "discounts.errorTitle": "تعذر تحميل أكواد الخصم حالياً",
      "discounts.errorDesc": "يرجى المحاولة مرة أخرى بعد قليل أو الضغط على زر تحديث الأكواد.",
      "discounts.copyBtn": "نسخ الكود",
      "discounts.copiedBtn": "تم النسخ ✓",
      "discounts.offPercent": "خصم",
      "discounts.currency": "ج.م",
      "discounts.noExpiry": "بدون انتهاء",
      "discounts.expiresPrefix": "ينتهي:",
      "discounts.minOrderPrefix": "الحد الأدنى:",
      "discounts.maxCapPrefix": "الحد الأقصى للخصم:",
      "discounts.remainingPrefix": "المتبقي:",
      "discounts.usesWord": "استخدام",
      "discounts.allGames": "متاح لجميع الألعاب والباقات",
      "track.tag": "تتبع الطلب والفاتورة الرسمية",
      "track.title": "اعرف حالة طلبك وخطوات التنفيذ كفاتورة كاملة",
      "track.subtitle": "أدخل البريد الإلكتروني المستخدم في الطلب أو رقم الطلب لعرض مراحل التنفيذ لحظة بلحظة وتفاصيل الفاتورة الرسمية بشكل آمن.",
      "track.placeholder": "مثال: example@gmail.com أو #ORD_9876",
      "track.submit": "تتبع الطلب الآن",
      "track.searching": "جاري البحث...",
      "track.privacy": "حماية خصوصيتك أولاً: يتم البحث بتشفير آمن ولا تُعرض أي كلمات مرور أو أرقام هواتف أو صور إيصالات — يظهر ملخص الفاتورة ومراحل التنفيذ فقط.",
      "track.invalidTitle": "يرجى إدخال بريد إلكتروني صحيح أو رقم طلب واضح",
      "track.invalidDesc": "اكتب البريد الإلكتروني كاملًا أو رقم الطلب المكون من 6 أحرف على الأقل.",
      "track.notReadyTitle": "خدمة تتبع الطلبات قيد المزامنة الأولى",
      "track.notReadyDesc": "افتح أحدث نسخة من التطبيق لتفعيل مزامنة فهرس التتبع الآمن تلقائياً، ثم أعد المحاولة هنا.",
      "track.notFoundTitle": "لم يتم العثور على طلب مطابق",
      "track.notFoundDesc": "تأكد من كتابة البريد الإلكتروني أو رقم الطلب بدقة (مثال: #ORD_9876 أو البريد المستخدم عند الشراء).",
      "track.errorTitle": "تعذر الاتصال بخدمة التتبع حالياً",
      "track.errorDesc": "تحقق من اتصال الإنترنت وحاول مرة أخرى بعد لحظات.",
      "track.foundOne": "تم العثور على فاتورة طلب واحدة",
      "track.foundManyPrefix": "تم العثور على",
      "track.foundManySuffix": "طلب/طلبات مطابقة",
      "invoice.subtitle": "فاتورة طلب رسمية",
      "invoice.game": "اللعبة / الخدمة",
      "invoice.package": "الباقة",
      "invoice.targetAccount": "الحساب المستهدف",
      "invoice.targetPlayer": "معرّف اللاعب",
      "invoice.email": "البريد الإلكتروني",
      "invoice.customer": "العميل",
      "invoice.payment": "طريقة الدفع",
      "invoice.original": "السعر الأصلي",
      "invoice.discount": "قيمة الخصم",
      "invoice.total": "الإجمالي المدفوع",
      "invoice.adminNote": "ملاحظة الإدارة:",
      "invoice.printBtn": "طباعة / حفظ الفاتورة",
      "invoice.copyIdBtn": "نسخ رقم الطلب",
      "invoice.phaseReceived": "تم استلام الطلب",
      "invoice.phaseReviewing": "قيد المراجعة",
      "invoice.phaseExecuting": "جاري التنفيذ والشحن",
      "invoice.phaseCompleted": "مكتمل بنجاح",
      "invoice.phaseRejected": "مرفوض / ملغي",
      "invoice.estReceived": "الوقت المتوقع: 2 - 10 دقائق",
      "invoice.estReviewing": "الوقت المتوقع: 1 - 5 دقائق",
      "invoice.estExecuting": "الوقت المتوقع: لحظات قليلة",
      "invoice.estCompleted": "تم التسليم بنجاح 🎉",
      "invoice.estRejected": "تواصل مع الدعم للمساعدة",
      "invoice.step1Title": "استلام الطلب وتأكيد الدفع",
      "invoice.step2Title": "مراجعة الإيصال وبيانات الحساب",
      "invoice.step3TitleGame": "جاري شحن اللعبة وتنفيذ الطلب",
      "invoice.step3TitleService": "تنفيذ الخدمة وتجهيز الحساب",
      "invoice.step4Title": "اكتمال الشحن والتسليم بنجاح",
      "invoice.badgeDone": "مكتمل ✓",
      "invoice.badgeActive": "جاري الآن ⚡",
      "invoice.badgeReview": "قيد التدقيق 🔍",
      "invoice.badgeReceived": "تم الاستلام",
      "invoice.badgeDelivered": "تم التسليم 🎉",
      "invoice.badgeFailed": "متوقف ✕",
      "invoice.badgeUpcoming": "قريباً ⏳"
    },
    en: {
      "brand.tagline": "Official Game Top-Up Store",
      "nav.showcase": "Games & Cards",
      "nav.discounts": "Promo Codes",
      "nav.track": "Track Order",
      "nav.features": "Features",
      "nav.download": "Download Center",
      "nav.updates": "Latest Update",
      "nav.community": "Support",
      "nav.getApp": "Download APK",
      "hero.badge": "Official Witcher Store Games Website",
      "hero.titlePrefix": "The fastest, boldest hub for",
      "hero.description":
        "A complete app for game top-ups and digital cards: smart wallet, discount codes & vouchers, real-time order tracking, instant support chat, and automatic official updates as soon as they launch.",
      "hero.downloadCta": "Download Official APK",
      "hero.updatesCta": "View Latest Update",
      "hero.metaVersion": "Latest Version",
      "hero.metaSize": "App Size",
      "hero.metaPlatform": "Platform",
      "hero.metaSource": "Build Status",
      "hero.metaSourceVal": "Verified Official",
      "hero.chip1Title": "Auto Updates",
      "hero.chip1Sub": "Instant official sync",
      "hero.chip2Title": "Verified Security",
      "hero.chip2Sub": "App Check & Biometric",
      "showcase.tag": "Games & Cards Universe",
      "showcase.title": "Exclusive artwork for every Witcher Store Games section",
      "showcase.subtitle":
        "Redesigned dark-theme visuals matching the app's official palette and stamped with the official Witcher Store Games logo — tap any card to view full size.",
      "showcase.zoom": "Full View",
      "showcase.card1Badge": "Direct Top-Up",
      "showcase.card1Desc":
        "Multiple UC tiers with clear pricing, sub-section filtering, and live fulfillment tracking.",
      "showcase.card2Badge": "Fast Delivery",
      "showcase.card2Desc":
        "Diamond packages and offers with simple Player ID entry and secure receipt verification.",
      "showcase.card3Badge": "Steam & Epic",
      "showcase.card3Title": "Buy Epic & Steam Games",
      "showcase.card3Desc":
        "Official PC game purchases on Steam & Epic Games plus seasonal VIP passes and subscriptions at great prices.",
      "showcase.card4Badge": "Instant Vouchers",
      "showcase.card4Title": "Gift Cards & Digital Vouchers",
      "showcase.card4Desc":
        "Digital store top-up cards and promo vouchers delivered securely inside your account.",
      "showcase.card5Badge": "PC & Console",
      "showcase.card5Title": "Console & PC Games",
      "showcase.card5Desc":
        "Subscriptions and credits for PlayStation, Xbox, and Steam with competitive pricing and live support.",
      "features.tag": "Why Witcher Store Games?",
      "features.title": "Built specifically for gamers",
      "features.subtitle":
        "Everything you need to top up games, manage your wallet, and track orders in one fast dark-theme Android app.",
      "features.f1Title": "Fast & Secure Top-Ups",
      "features.f1Desc":
        "Top up PUBG Mobile UC, Free Fire Diamonds, and digital cards with clear pricing and verified receipts.",
      "features.f2Title": "Smart Wallet & Vouchers",
      "features.f2Desc":
        "Manage your balance, transaction history, gift vouchers, and promo discount codes effortlessly.",
      "features.f3Title": "Live Order Tracking",
      "features.f3Desc":
        "Follow every order step in real time from submission and review all the way to completion.",
      "features.f4Title": "Instant Support Chat",
      "features.f4Desc":
        "Chat directly with the support team inside the app with attached order details, plus WhatsApp support.",
      "features.f5Title": "Multi-Layer Security",
      "features.f5Desc":
        "Google Sign-In, biometric authentication, and Firebase App Check protection built in.",
      "features.f6Title": "Referral Rewards",
      "features.f6Desc":
        "Generate your personal referral code, share it with friends, and monitor rewards in your profile.",
      "download.tag": "Official Download Center",
      "download.title": "One-tap official APK download",
      "download.subtitle":
        "Downloads start directly on click with zero exposed external URLs, always synced to the newest official release.",
      "download.check1": "✓ Instant direct download",
      "download.check2": "✓ Verified authentic build",
      "download.check3": "✓ Zero ads or mirror links",
      "download.specsTitle": "Current Release Details",
      "download.specsSub": "Automatically updates when a new release is published.",
      "download.loadingStatus": "Fetching release info...",
      "download.latestStatus": "Latest Official Release",
      "download.unavailableStatus": "Temporarily Unavailable",
      "download.noApkStatus": "No File Attached Yet",
      "download.refresh": "Refresh Now",
      "download.versionLabel": "Version",
      "download.buildLabel": "Build Number",
      "download.dateLabel": "Release Date",
      "download.sizeLabel": "File Size",
      "download.summaryTitle": "Latest Update Summary",
      "download.loadingSummary":
        "Connecting to the official update server for the latest release notes...",
      "download.checkingBtn": "Preparing official download...",
      "download.downloadNow": "Download Direct APK",
      "download.unavailableBtn": "Download temporarily unavailable",
      "download.sourceNote":
        "Verified official build automatically synced by Witcher Store Games.",
      "updates.tag": "Latest Official Update",
      "updates.title": "What's new in the latest release",
      "updates.subtitle":
        "Displays only the newest published release automatically with new features, fixes, and direct download button.",
      "community.tag": "Official Channels",
      "community.title": "Connect with Witcher Store Games",
      "community.subtitle":
        "Verified links for customer support, the player community, and official announcements.",
      "community.waSupportTitle": "WhatsApp Direct Support",
      "community.waSupportDesc":
        "Reach our support team directly for order help and quick inquiries.",
      "community.waGroupTitle": "Player Community Group",
      "community.waGroupDesc":
        "Join fellow gamers for exclusive offers, announcements, and events.",
      "community.waChannelTitle": "Official Announcements Channel",
      "community.waChannelDesc":
        "Daily deals and new app release notices as soon as they go live.",
      "community.cta": "Chat now →",
      "community.joinCta": "Join now →",
      "community.followCta": "Follow channel →",
      "footer.copy": "© 2026 Witcher Store Games — Mahmoudi-Tech. All rights reserved.",
      "dynamic.notSpecified": "Not specified",
      "dynamic.noNotes": "No release notes were provided for this release yet.",
      "dynamic.groupFeatures": "New Features & Additions",
      "dynamic.groupFixes": "Fixes & Improvements",
      "dynamic.groupGeneral": "Release Details",
      "dynamic.latestBadge": "Latest",
      "dynamic.downloadThis": "Download APK",
      "dynamic.noApkAlertTitle": "No installer file is attached to this release yet",
      "dynamic.noApkAlertMsg":
        "Please tap refresh shortly once the official installer is uploaded.",
      "dynamic.fetchErrorTitle": "Unable to load the latest release right now",
      "dynamic.fetchErrorMsg":
        "The update server may be temporarily unreachable. No mock versions are shown — please retry shortly.",
      "dynamic.emptyReleases": "No published releases were found yet.",
      "toast.startingDownload": "Starting official APK download...",
      "toast.preparing": "Preparing the latest release for download...",
      "toast.unavailable": "Download is temporarily unavailable — tap refresh and retry.",
      "toast.codeCopied": "Discount code copied!",
      "toast.orderIdCopied": "Order ID copied!",
      "discounts.tag": "Live Promo Codes",
      "discounts.title": "Exclusive coupons synced automatically",
      "discounts.subtitle": "Every active discount code added inside Witcher Store Games appears here automatically — tap Copy and apply it at checkout.",
      "discounts.refresh": "Refresh Codes",
      "discounts.emptyTitle": "No active discount codes right now",
      "discounts.emptyDesc": "Check back soon or follow the official channel — new codes added in the app appear here automatically.",
      "discounts.errorTitle": "Unable to load discount codes",
      "discounts.errorDesc": "Please try refreshing in a moment.",
      "discounts.copyBtn": "Copy Code",
      "discounts.copiedBtn": "Copied ✓",
      "discounts.offPercent": "OFF",
      "discounts.currency": "EGP",
      "discounts.noExpiry": "No expiry",
      "discounts.expiresPrefix": "Expires:",
      "discounts.minOrderPrefix": "Min order:",
      "discounts.maxCapPrefix": "Max discount:",
      "discounts.remainingPrefix": "Left:",
      "discounts.usesWord": "uses",
      "discounts.allGames": "All games & packages",
      "track.tag": "Order Tracking & Official Invoice",
      "track.title": "Track your order steps & view your invoice",
      "track.subtitle": "Enter the email used on your order or your order ID to inspect real-time fulfillment stages and your sanitized invoice.",
      "track.placeholder": "e.g. example@gmail.com or #ORD_9876",
      "track.submit": "Track Order",
      "track.searching": "Searching...",
      "track.privacy": "Privacy first: lookups use secure hashing and never expose passwords, phone numbers, or receipt images — only your invoice summary and stages.",
      "track.invalidTitle": "Please enter a valid email or order ID",
      "track.invalidDesc": "Enter a full email address or an order ID of at least 6 characters.",
      "track.notReadyTitle": "Order tracking index is syncing",
      "track.notReadyDesc": "Open the latest version of the app to enable automatic tracking sync, then check back here.",
      "track.notFoundTitle": "No matching order found",
      "track.notFoundDesc": "Please double-check your email or order ID and try again.",
      "track.errorTitle": "Unable to reach tracking service",
      "track.errorDesc": "Check your internet connection and retry shortly.",
      "track.foundOne": "Found 1 matching order invoice",
      "track.foundManyPrefix": "Found",
      "track.foundManySuffix": "matching orders",
      "invoice.subtitle": "Official Order Invoice",
      "invoice.game": "Game / Service",
      "invoice.package": "Package",
      "invoice.targetAccount": "Target Account",
      "invoice.targetPlayer": "Player ID",
      "invoice.email": "Email",
      "invoice.customer": "Customer",
      "invoice.payment": "Payment Method",
      "invoice.original": "Original Price",
      "invoice.discount": "Discount",
      "invoice.total": "Total Paid",
      "invoice.adminNote": "Admin Note:",
      "invoice.printBtn": "Print / Save Invoice",
      "invoice.copyIdBtn": "Copy Order ID",
      "invoice.phaseReceived": "Order Received",
      "invoice.phaseReviewing": "Under Review",
      "invoice.phaseExecuting": "In Progress",
      "invoice.phaseCompleted": "Completed",
      "invoice.phaseRejected": "Rejected / Cancelled",
      "invoice.estReceived": "ETA: 2 - 10 mins",
      "invoice.estReviewing": "ETA: 1 - 5 mins",
      "invoice.estExecuting": "ETA: Just moments",
      "invoice.estCompleted": "Delivered successfully 🎉",
      "invoice.estRejected": "Contact support for help",
      "invoice.step1Title": "Order Received & Payment Logged",
      "invoice.step2Title": "Receipt & Account Verification",
      "invoice.step3TitleGame": "Top-Up & Fulfillment In Progress",
      "invoice.step3TitleService": "Service Fulfillment In Progress",
      "invoice.step4Title": "Completed & Delivered",
      "invoice.badgeDone": "Done ✓",
      "invoice.badgeActive": "Active ⚡",
      "invoice.badgeReview": "Reviewing 🔍",
      "invoice.badgeReceived": "Received",
      "invoice.badgeDelivered": "Delivered 🎉",
      "invoice.badgeFailed": "Stopped ✕",
      "invoice.badgeUpcoming": "Pending ⏳"
    }
  };

  let currentLang = safeStorageGet("witcher_site_lang") === "en" ? "en" : "ar";
  let loadedReleases = [];
  let lastFetchFailed = false;
  let isLoadingReleases = true;

  let cachedAppConfig = null;
  let cachedAppConfigTs = 0;
  let loadedDiscountCodes = [];
  let discountFetchFailed = false;
  let isLoadingDiscounts = true;
  let lastTrackState = null;

  // Kept strictly in private closure memory — NEVER rendered into href or DOM text
  let latestApkUrl = null;
  let latestApkName = "Witcher-Store-Games.apk";
  let toastTimer = null;

  const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.ar[key] || key;

  function isSafeHttpsUrl(raw) {
    if (typeof raw !== "string") return false;
    try {
      const parsed = new URL(raw.trim());
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  function showToast(message) {
    const toast = document.getElementById("siteToast");
    const toastText = document.getElementById("siteToastText");
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("hidden");
    }, 3200);
  }

  // Triggers direct file download without ever exposing any URL in HTML or hover tooltip
  function triggerApkDownload() {
    if (isLoadingReleases) {
      showToast(t("toast.preparing"));
      return;
    }
    if (!latestApkUrl || !isSafeHttpsUrl(latestApkUrl)) {
      showToast(t("toast.unavailable"));
      const section = document.getElementById("download");
      if (section) section.scrollIntoView({ behavior: "smooth" });
      return;
    }

    showToast(t("toast.startingDownload"));
    const tempLink = document.createElement("a");
    tempLink.href = latestApkUrl;
    tempLink.setAttribute("download", latestApkName || "Witcher-Store-Games.apk");
    tempLink.rel = "noopener noreferrer";
    tempLink.style.display = "none";
    document.body.appendChild(tempLink);
    tempLink.click();
    setTimeout(() => {
      if (tempLink.parentNode) tempLink.parentNode.removeChild(tempLink);
    }, 0);
  }

  function normalizeVersion(tag) {
    return String(tag || "").trim().replace(/^v/i, "");
  }

  function formatBytesToMb(bytes) {
    const num = Number(bytes);
    if (!Number.isFinite(num) || num <= 0) return null;
    const mb = num / (1024 * 1024);
    return `${mb.toFixed(mb >= 100 ? 0 : 1)} MB`;
  }

  function formatDate(isoString) {
    if (!isoString) return t("dynamic.notSpecified");
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return t("dynamic.notSpecified");
    return new Intl.DateTimeFormat(currentLang === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(d);
  }

  function extractVersionCode(body, releaseName) {
    const haystack = `${releaseName || ""}\n${body || ""}`;
    const patterns = [
      /version\s*code\s*[:=\-#]?\s*(\d{1,6})/i,
      /build\s*(?:number|code)?\s*[:=\-#]?\s*(\d{1,6})/i,
      /رمز\s*الإصدار\s*[:=\-]?\s*(\d{1,6})/i,
      /رقم\s*البناء\s*[:=\-]?\s*(\d{1,6})/i
    ];
    for (const pattern of patterns) {
      const match = haystack.match(pattern);
      if (match && match[1]) return match[1];
    }
    return null;
  }

  function selectBestApkAsset(assets) {
    if (!Array.isArray(assets)) return null;
    const apkAssets = assets.filter((asset) => {
      const name = String(asset?.name || "").toLowerCase();
      const url = String(asset?.browser_download_url || "").trim();
      return isSafeHttpsUrl(url) && (name.endsWith(".apk") || url.toLowerCase().includes(".apk"));
    });
    if (apkAssets.length === 0) return null;
    return apkAssets.find((a) => /universal|release|official/i.test(a.name || "")) || apkAssets[0];
  }

  function parseReleaseNotes(rawBody) {
    const lines = String(rawBody || "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const features = [];
    const fixes = [];
    const general = [];
    let currentBucket = "general";
    let sawBullet = false;

    for (const line of lines) {
      const cleanHeading = line.replace(/^#+\s*/, "").replace(/\*\*/g, "").trim();
      if (/^#{1,4}\s/.test(line)) {
        sawBullet = false;
        if (/fix|bug|improv|perf|optim|security|إصلاح|اصلاح|تحسين|تسريع|أمان|امان/i.test(cleanHeading)) {
          currentBucket = "fixes";
        } else if (/feat|new|add|release|update|إضاف|اضاف|جديد|مميز|تحديث/i.test(cleanHeading)) {
          currentBucket = "features";
        } else {
          currentBucket = "general";
        }
        continue;
      }

      const isBullet = /^[-*•]\s+/.test(line);
      const stripped = line.replace(/^[-*•]\s+/, "").replace(/\*\*/g, "").trim();
      if (!stripped) continue;

      if (/[:：]$/.test(stripped) && stripped.length <= 45) {
        sawBullet = false;
        if (/fix|bug|improv|perf|optim|security|إصلاح|اصلاح|تحسين|تسريع|أمان|امان/i.test(stripped)) {
          currentBucket = "fixes";
        } else if (/feat|new|add|release|update|إضاف|اضاف|جديد|مميز|تحديث/i.test(stripped)) {
          currentBucket = "features";
        } else {
          currentBucket = "general";
        }
        continue;
      }

      if (isBullet) {
        sawBullet = true;
      } else if (sawBullet) {
        currentBucket = "general";
        sawBullet = false;
      }

      if (isBullet && /fix|bug|crash|error|improv|optim|faster|إصلاح|اصلاح|خطأ|مشكلة|تحسين|تسريع/i.test(stripped)) {
        fixes.push(stripped);
      } else if (isBullet && /add|new|feat|support|launch|إضاف|اضاف|جديد|ميزة|دعم|إنشاء|انشاء/i.test(stripped)) {
        features.push(stripped);
      } else if (currentBucket === "features") {
        features.push(stripped);
      } else if (currentBucket === "fixes") {
        fixes.push(stripped);
      } else {
        general.push(stripped);
      }
    }

    return { features, fixes, general };
  }

  async function fetchJsonWithTimeout(url) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS) : null;
    try {
      const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function readCachedReleases() {
    try {
      const cachedRaw = safeStorageGet(CACHE_KEY);
      if (!cachedRaw) return null;
      const cached = JSON.parse(cachedRaw);
      if (cached && Array.isArray(cached.data) && cached.data.length > 0) return cached;
    } catch {
      // Ignore corrupt cache
    }
    return null;
  }

  async function fetchReleases(forceRefresh) {
    const cached = readCachedReleases();
    if (!forceRefresh && cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return cached.data;
    }

    try {
      let latest = null;
      try {
        const single = await fetchJsonWithTimeout(LATEST_RELEASE_API_URL);
        if (single && typeof single === "object" && !single.draft && single.tag_name) {
          latest = single;
        }
      } catch {
        // Fallback to list endpoint
      }

      if (!latest) {
        const list = await fetchJsonWithTimeout(RELEASES_LIST_API_URL);
        if (Array.isArray(list)) {
          const nonDraft = list.filter((r) => r && !r.draft);
          latest = nonDraft.find((r) => !r.prerelease) || nonDraft[0] || null;
        }
      }

      const valid = latest ? [latest] : [];
      if (valid.length > 0) {
        safeStorageSet(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: valid }));
      }
      return valid;
    } catch (err) {
      if (cached && cached.data.length > 0) return cached.data;
      throw err;
    }
  }

  function createNoteGroup(title, items, className) {
    const group = document.createElement("div");
    group.className = `note-group ${className}`;
    const heading = document.createElement("h5");
    heading.textContent = title;
    group.appendChild(heading);

    const list = document.createElement("ul");
    for (const item of items) {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    }
    group.appendChild(list);
    return group;
  }

  function renderSummary(container, bodyText) {
    container.textContent = "";
    const parsed = parseReleaseNotes(bodyText);
    const combined = [...parsed.fixes, ...parsed.features, ...parsed.general];
    if (combined.length === 0) {
      const p = document.createElement("p");
      p.className = "muted-note";
      p.textContent = t("dynamic.noNotes");
      container.appendChild(p);
      return;
    }
    const ul = document.createElement("ul");
    for (const line of combined.slice(0, 5)) {
      const li = document.createElement("li");
      li.textContent = line;
      ul.appendChild(li);
    }
    container.appendChild(ul);
  }

  function renderReleases() {
    const heroVer = document.getElementById("heroVersionValue");
    const heroSize = document.getElementById("heroSizeValue");
    const heroDlLabel = document.getElementById("heroDownloadLabel");
    const statusBadge = document.getElementById("releaseStatusBadge");
    const latestVer = document.getElementById("latestVersionValue");
    const latestBuild = document.getElementById("latestBuildValue");
    const latestDate = document.getElementById("latestDateValue");
    const latestSize = document.getElementById("latestSizeValue");
    const summaryBox = document.getElementById("latestSummaryContent");
    const alertBox = document.getElementById("releaseAlertBox");
    const alertTitle = document.getElementById("releaseAlertTitle");
    const alertMsg = document.getElementById("releaseAlertMessage");
    const dlBtn = document.getElementById("directApkDownloadBtn");
    const dlLabel = document.getElementById("directApkDownloadLabel");
    const changelogContainer = document.getElementById("changelogContainer");

    if (isLoadingReleases && loadedReleases.length === 0) {
      latestApkUrl = null;
      statusBadge.textContent = t("download.loadingStatus");
      statusBadge.className = "status-pill";
      summaryBox.textContent = "";
      const loadingP = document.createElement("p");
      loadingP.className = "muted-note";
      loadingP.textContent = t("download.loadingSummary");
      summaryBox.appendChild(loadingP);
      alertBox.classList.add("hidden");
      dlBtn.disabled = true;
      dlLabel.textContent = t("download.checkingBtn");
      changelogContainer.textContent = "";
      const skel = document.createElement("div");
      skel.className = "skeleton-card";
      skel.setAttribute("aria-hidden", "true");
      changelogContainer.appendChild(skel);
      return;
    }

    if (lastFetchFailed || loadedReleases.length === 0) {
      latestApkUrl = null;
      heroVer.textContent = t("dynamic.notSpecified");
      if (heroSize) heroSize.textContent = t("dynamic.notSpecified");
      if (heroDlLabel) heroDlLabel.textContent = t("hero.downloadCta");
      latestVer.textContent = t("dynamic.notSpecified");
      latestBuild.textContent = t("dynamic.notSpecified");
      latestDate.textContent = t("dynamic.notSpecified");
      latestSize.textContent = t("dynamic.notSpecified");
      statusBadge.textContent = t("download.unavailableStatus");
      statusBadge.className = "status-pill status-warn";
      summaryBox.textContent = "";
      const p = document.createElement("p");
      p.className = "muted-note";
      p.textContent = lastFetchFailed ? t("dynamic.fetchErrorMsg") : t("dynamic.emptyReleases");
      summaryBox.appendChild(p);

      alertBox.classList.remove("hidden");
      alertTitle.textContent = lastFetchFailed ? t("dynamic.fetchErrorTitle") : t("download.noApkStatus");
      alertMsg.textContent = lastFetchFailed ? t("dynamic.fetchErrorMsg") : t("dynamic.emptyReleases");

      dlBtn.disabled = true;
      dlLabel.textContent = t("download.unavailableBtn");

      changelogContainer.textContent = "";
      const emptyCard = document.createElement("div");
      emptyCard.className = "release-card";
      const msg = document.createElement("p");
      msg.className = "muted-note";
      msg.textContent = lastFetchFailed ? t("dynamic.fetchErrorMsg") : t("dynamic.emptyReleases");
      emptyCard.appendChild(msg);
      changelogContainer.appendChild(emptyCard);
      return;
    }

    const latest = loadedReleases[0];
    const cleanVer = normalizeVersion(latest.tag_name) || latest.tag_name || t("dynamic.notSpecified");
    const apk = selectBestApkAsset(latest.assets);
    const buildNum = extractVersionCode(latest.body, latest.name);
    const sizeText = apk ? formatBytesToMb(apk.size) : null;

    heroVer.textContent = `v${cleanVer}`;
    if (heroSize) heroSize.textContent = sizeText || t("dynamic.notSpecified");
    latestVer.textContent = `v${cleanVer}`;
    latestBuild.textContent = buildNum || t("dynamic.notSpecified");
    latestDate.textContent = formatDate(latest.published_at || latest.created_at);
    latestSize.textContent = sizeText || t("dynamic.notSpecified");
    renderSummary(summaryBox, latest.body);

    if (apk && isSafeHttpsUrl(apk.browser_download_url)) {
      latestApkUrl = apk.browser_download_url;
      latestApkName = apk.name || `Witcher-Store-v${cleanVer}.apk`;
      statusBadge.textContent = t("download.latestStatus");
      statusBadge.className = "status-pill";
      dlBtn.disabled = false;
      dlLabel.textContent = sizeText
        ? `${t("download.downloadNow")} (v${cleanVer} • ${sizeText})`
        : `${t("download.downloadNow")} (v${cleanVer})`;
      if (heroDlLabel) {
        heroDlLabel.textContent = sizeText
          ? `${t("hero.downloadCta")} • ${sizeText}`
          : t("hero.downloadCta");
      }
      alertBox.classList.add("hidden");
    } else {
      latestApkUrl = null;
      statusBadge.textContent = t("download.noApkStatus");
      statusBadge.className = "status-pill status-warn";
      dlBtn.disabled = true;
      dlLabel.textContent = t("download.unavailableBtn");
      alertBox.classList.remove("hidden");
      alertTitle.textContent = t("dynamic.noApkAlertTitle");
      alertMsg.textContent = t("dynamic.noApkAlertMsg");
    }

    // Render ONLY the latest release card (using button, zero visible URLs)
    changelogContainer.textContent = "";
    const card = document.createElement("article");
    card.className = "release-card is-latest";

    const header = document.createElement("div");
    header.className = "release-header";

    const titleGroup = document.createElement("div");
    titleGroup.className = "release-title-group";

    const tagEl = document.createElement("span");
    tagEl.className = "release-tag";
    tagEl.textContent = cleanVer ? `v${cleanVer}` : (latest.name || "Release");
    titleGroup.appendChild(tagEl);

    const latestBadge = document.createElement("span");
    latestBadge.className = "status-pill";
    latestBadge.textContent = t("dynamic.latestBadge");
    titleGroup.appendChild(latestBadge);

    if (buildNum) {
      const buildBadge = document.createElement("span");
      buildBadge.className = "status-pill status-neutral";
      buildBadge.textContent = `Build ${buildNum}`;
      titleGroup.appendChild(buildBadge);
    }

    const dateEl = document.createElement("span");
    dateEl.className = "release-date";
    dateEl.textContent = formatDate(latest.published_at || latest.created_at);

    header.appendChild(titleGroup);
    header.appendChild(dateEl);
    card.appendChild(header);

    const groups = document.createElement("div");
    groups.className = "release-body-groups";
    const parsedNotes = parseReleaseNotes(latest.body);
    if (parsedNotes.features.length > 0) {
      groups.appendChild(createNoteGroup(t("dynamic.groupFeatures"), parsedNotes.features, "group-features"));
    }
    if (parsedNotes.fixes.length > 0) {
      groups.appendChild(createNoteGroup(t("dynamic.groupFixes"), parsedNotes.fixes, "group-fixes"));
    }
    if (parsedNotes.general.length > 0) {
      groups.appendChild(createNoteGroup(t("dynamic.groupGeneral"), parsedNotes.general, "group-general"));
    }
    if (
      parsedNotes.features.length === 0 &&
      parsedNotes.fixes.length === 0 &&
      parsedNotes.general.length === 0
    ) {
      const emptyNote = document.createElement("div");
      emptyNote.className = "note-group group-general";
      const p = document.createElement("p");
      p.className = "muted-note";
      p.textContent = t("dynamic.noNotes");
      emptyNote.appendChild(p);
      groups.appendChild(emptyNote);
    }
    card.appendChild(groups);

    const footer = document.createElement("div");
    footer.className = "release-footer";

    const metaSpan = document.createElement("span");
    metaSpan.className = "release-meta-inline";
    metaSpan.textContent = sizeText
      ? `${apk.name} • ${sizeText}`
      : latest.name || `Witcher Store Games v${cleanVer}`;
    footer.appendChild(metaSpan);

    if (latestApkUrl) {
      const btnApk = document.createElement("button");
      btnApk.type = "button";
      btnApk.className = "btn btn-primary btn-sm btn-shine";
      btnApk.textContent = t("dynamic.downloadThis");
      btnApk.addEventListener("click", triggerApkDownload);
      footer.appendChild(btnApk);
    }

    card.appendChild(footer);
    changelogContainer.appendChild(card);
  }

  function applyLanguage(lang) {
    currentLang = lang === "en" ? "en" : "ar";
    safeStorageSet("witcher_site_lang", currentLang);
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";

    const langBtn = document.getElementById("langToggleBtn");
    if (langBtn) langBtn.textContent = currentLang === "ar" ? "EN" : "AR";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && I18N[currentLang][key]) {
        el.textContent = I18N[currentLang][key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && I18N[currentLang][key]) {
        el.setAttribute("placeholder", I18N[currentLang][key]);
      }
    });

    renderReleases();
    renderDiscountCodes();
    if (lastTrackState) renderTrackState(lastTrackState);
  }

  async function loadAndRenderReleases(forceRefresh) {
    const refreshIcon = document.getElementById("refreshIcon");
    const refreshBtn = document.getElementById("refreshReleasesBtn");
    if (refreshIcon) refreshIcon.classList.add("spin");
    if (refreshBtn) refreshBtn.disabled = true;
    isLoadingReleases = loadedReleases.length === 0;
    if (isLoadingReleases) renderReleases();

    try {
      loadedReleases = await fetchReleases(forceRefresh);
      lastFetchFailed = false;
    } catch {
      loadedReleases = [];
      lastFetchFailed = true;
    } finally {
      isLoadingReleases = false;
      if (refreshIcon) refreshIcon.classList.remove("spin");
      if (refreshBtn) refreshBtn.disabled = false;
      renderReleases();
    }
  }

  function initRevealObserver() {
    const nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("in-view"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1 }
    );
    nodes.forEach((n) => observer.observe(n));
  }

  function initNavigation() {
    const menuBtn = document.getElementById("menuToggleBtn");
    const nav = document.getElementById("navLinks");
    if (!menuBtn || !nav) return;

    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  function initEmblemTilt() {
    const stage = document.getElementById("emblemStage");
    const card = document.getElementById("emblemCard");
    if (!stage || !card) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    stage.addEventListener("pointermove", (e) => {
      const rect = stage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
    });

    stage.addEventListener("pointerleave", () => {
      card.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  function initSpotlightCards() {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  function initLightbox() {
    const box = document.getElementById("imageLightbox");
    const img = document.getElementById("lightboxImg");
    const caption = document.getElementById("lightboxCaption");
    const closeBtn = document.getElementById("lightboxCloseBtn");
    const backdrop = document.getElementById("lightboxBackdrop");
    if (!box || !img || !caption) return;

    const close = () => {
      box.classList.add("hidden");
      img.src = "";
    };

    document.querySelectorAll("[data-lightbox-src]").forEach((card) => {
      const open = () => {
        img.src = card.getAttribute("data-lightbox-src") || "";
        img.alt = card.getAttribute("data-lightbox-title") || "";
        caption.textContent = card.getAttribute("data-lightbox-title") || "";
        box.classList.remove("hidden");
      };
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    if (backdrop) backdrop.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !box.classList.contains("hidden")) close();
    });
  }

  function initScrollEffects() {
    const bar = document.getElementById("scrollProgress");
    const topBtn = document.getElementById("scrollTopBtn");

    const syncTopBtnLabel = () => {
      if (!topBtn) return;
      const label = currentLang === "en" ? "Back to top" : "العودة للأعلى";
      topBtn.setAttribute("aria-label", label);
      topBtn.setAttribute("title", label);
    };

    const getScrollTop = () =>
      window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;

    const update = () => {
      const scrollTop = getScrollTop();
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      if (bar) bar.style.width = `${pct}%`;
      if (topBtn) {
        if (scrollTop > 100) topBtn.classList.add("is-visible");
        else topBtn.classList.remove("is-visible");
      }
      syncTopBtnLabel();
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    if (topBtn) {
      topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    update();
  }

  // --- Live Public Store Helpers (App Config, Discount Codes & SHA-256 Order Tracking) ---

  function sha256Fallback(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const maxWord = Math.pow(2, 32);
    const words = [];
    const utf8 = unescape(encodeURIComponent(ascii));
    const bitLen = utf8.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    const padded = utf8 + "\x80";
    let str = padded;
    while ((str.length % 64) - 56) str += "\x00";
    for (let i = 0; i < str.length; i++) {
      const j = str.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (bitLen / maxWord) | 0;
    words[words.length] = bitLen | 0;
    const h = hash.slice(0, 8);
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = h.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = h[0];
        const e = h[4];
        const temp1 =
          h[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & h[5]) ^ (~e & h[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
        h.unshift((temp1 + temp2) | 0);
        h[4] = (h[4] + temp1) | 0;
        h.pop();
      }
      for (let i = 0; i < 8; i++) h[i] = (h[i] + oldHash[i]) | 0;
    }
    let result = "";
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (h[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  async function sha256Hex(raw) {
    const str = String(raw || "");
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
      try {
        const bytes = new TextEncoder().encode(str);
        const digest = await window.crypto.subtle.digest("SHA-256", bytes);
        return Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      } catch {
        // Fallback below
      }
    }
    return sha256Fallback(str);
  }

  function copyTextToClipboard(text, successMsg) {
    const clean = String(text || "").trim();
    if (!clean) return;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(clean).then(
        () => showToast(successMsg),
        () => fallbackCopyText(clean, successMsg)
      );
      return;
    }
    fallbackCopyText(clean, successMsg);
  }

  function fallbackCopyText(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      // Ignore copy failure
    }
    document.body.removeChild(ta);
  }

  function formatMoneyEgp(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return "0";
    const rounded = Math.round(num * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
  }

  function normalizeDiscountList(rawList) {
    if (!Array.isArray(rawList)) return [];
    const now = Date.now();
    return rawList
      .filter((item) => {
        if (!item || typeof item !== "object") return false;
        const code = String(item.code || "").trim();
        if (!code) return false;
        if (item.isActive === false) return false;
        const exp = Number(item.expiresAtMillis);
        if (Number.isFinite(exp) && exp > 0 && now >= exp) return false;
        if (item.maxUses != null) {
          const maxUses = Number(item.maxUses);
          const usedCount = Number(item.usedCount || 0);
          if (Number.isFinite(maxUses) && maxUses > 0 && usedCount >= maxUses) return false;
        }
        if (item.remainingUses != null) {
          const rem = Number(item.remainingUses);
          if (Number.isFinite(rem) && rem <= 0) return false;
        }
        return true;
      })
      .map((item) => {
        const remaining =
          item.remainingUses != null
            ? Number(item.remainingUses)
            : item.maxUses != null && Number(item.maxUses) > 0
              ? Math.max(0, Number(item.maxUses) - Number(item.usedCount || 0))
              : null;
        return {
          code: String(item.code).trim().toUpperCase(),
          discountType: String(item.discountType || "PERCENT").toUpperCase(),
          discountValue: Number(item.discountValue || 0),
          minOrderAmount: Number(item.minOrderAmount || 0),
          maxDiscountAmount: item.maxDiscountAmount != null ? Number(item.maxDiscountAmount) : null,
          remainingUses: Number.isFinite(remaining) ? remaining : null,
          note: String(item.note || "").trim(),
          applicableGameNames: Array.isArray(item.applicableGameNames) ? item.applicableGameNames.filter(Boolean) : [],
          applicablePackageNames: Array.isArray(item.applicablePackageNames) ? item.applicablePackageNames.filter(Boolean) : [],
          expiresAtMillis: item.expiresAtMillis != null && Number(item.expiresAtMillis) > 0 ? Number(item.expiresAtMillis) : null
        };
      });
  }

  async function fetchCloudAppConfig(forceFresh) {
    if (!forceFresh && cachedAppConfig && Date.now() - cachedAppConfigTs < 60 * 1000) {
      return cachedAppConfig;
    }
    const url = `${NPOINT_BASE_URL}${APP_CONFIG_BLOB_ID}?t=${Date.now()}`;
    const data = await fetchJsonWithTimeout(url);
    if (data && typeof data === "object") {
      cachedAppConfig = data;
      cachedAppConfigTs = Date.now();
      return data;
    }
    return {};
  }

  function renderDiscountCodes() {
    const container = document.getElementById("discountCodesContainer");
    if (!container) return;
    container.textContent = "";

    if (isLoadingDiscounts && loadedDiscountCodes.length === 0) {
      const skel = document.createElement("div");
      skel.className = "skeleton-card";
      skel.setAttribute("aria-hidden", "true");
      container.appendChild(skel);
      return;
    }

    if (discountFetchFailed) {
      const card = document.createElement("div");
      card.className = "empty-state-card";
      const title = document.createElement("strong");
      title.textContent = t("discounts.errorTitle");
      const desc = document.createElement("p");
      desc.className = "muted-note";
      desc.textContent = t("discounts.errorDesc");
      card.appendChild(title);
      card.appendChild(desc);
      container.appendChild(card);
      return;
    }

    if (loadedDiscountCodes.length === 0) {
      const card = document.createElement("div");
      card.className = "empty-state-card";
      const title = document.createElement("strong");
      title.textContent = t("discounts.emptyTitle");
      const desc = document.createElement("p");
      desc.className = "muted-note";
      desc.textContent = t("discounts.emptyDesc");
      card.appendChild(title);
      card.appendChild(desc);
      container.appendChild(card);
      return;
    }

    for (const dc of loadedDiscountCodes) {
      const card = document.createElement("article");
      card.className = "coupon-card spotlight-card";

      const top = document.createElement("div");
      top.className = "coupon-top";

      const badge = document.createElement("span");
      badge.className = "coupon-value-badge";
      const valueText =
        dc.discountType === "FIXED"
          ? `${formatMoneyEgp(dc.discountValue)} ${t("discounts.currency")} ${t("discounts.offPercent")}`
          : `${formatMoneyEgp(dc.discountValue)}% ${t("discounts.offPercent")}`;
      badge.textContent = valueText;
      top.appendChild(badge);

      const expiry = document.createElement("span");
      expiry.className = "coupon-expiry";
      expiry.textContent = dc.expiresAtMillis
        ? `${t("discounts.expiresPrefix")} ${formatDate(new Date(dc.expiresAtMillis).toISOString())}`
        : t("discounts.noExpiry");
      top.appendChild(expiry);
      card.appendChild(top);

      if (dc.note) {
        const noteP = document.createElement("p");
        noteP.className = "coupon-note";
        noteP.textContent = dc.note;
        card.appendChild(noteP);
      }

      const tags = document.createElement("div");
      tags.className = "coupon-meta-tags";

      if (dc.minOrderAmount > 0) {
        const minTag = document.createElement("span");
        minTag.className = "coupon-tag";
        minTag.textContent = `${t("discounts.minOrderPrefix")} ${formatMoneyEgp(dc.minOrderAmount)} ${t("discounts.currency")}`;
        tags.appendChild(minTag);
      }
      if (dc.maxDiscountAmount != null && dc.maxDiscountAmount > 0) {
        const maxTag = document.createElement("span");
        maxTag.className = "coupon-tag";
        maxTag.textContent = `${t("discounts.maxCapPrefix")} ${formatMoneyEgp(dc.maxDiscountAmount)} ${t("discounts.currency")}`;
        tags.appendChild(maxTag);
      }
      if (dc.remainingUses != null) {
        const remTag = document.createElement("span");
        remTag.className = "coupon-tag";
        remTag.textContent = `${t("discounts.remainingPrefix")} ${dc.remainingUses} ${t("discounts.usesWord")}`;
        tags.appendChild(remTag);
      }

      const scopeNames = [...dc.applicableGameNames, ...dc.applicablePackageNames];
      if (scopeNames.length > 0) {
        const scopeTag = document.createElement("span");
        scopeTag.className = "coupon-tag";
        scopeTag.textContent = scopeNames.slice(0, 3).join(" • ");
        tags.appendChild(scopeTag);
      } else {
        const allTag = document.createElement("span");
        allTag.className = "coupon-tag";
        allTag.textContent = t("discounts.allGames");
        tags.appendChild(allTag);
      }
      card.appendChild(tags);

      const divider = document.createElement("hr");
      divider.className = "coupon-divider";
      card.appendChild(divider);

      const codeRow = document.createElement("div");
      codeRow.className = "coupon-code-row";

      const codeEl = document.createElement("span");
      codeEl.className = "coupon-code-text";
      codeEl.textContent = dc.code;

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn-copy-code";
      copyBtn.textContent = t("discounts.copyBtn");
      copyBtn.addEventListener("click", () => {
        copyTextToClipboard(dc.code, t("toast.codeCopied"));
        copyBtn.textContent = t("discounts.copiedBtn");
        copyBtn.classList.add("copied");
        setTimeout(() => {
          copyBtn.textContent = t("discounts.copyBtn");
          copyBtn.classList.remove("copied");
        }, 1800);
      });

      codeRow.appendChild(codeEl);
      codeRow.appendChild(copyBtn);
      card.appendChild(codeRow);
      container.appendChild(card);
    }
  }

  async function loadAndRenderDiscountCodes(forceFresh) {
    const icon = document.getElementById("refreshDiscountsIcon");
    const btn = document.getElementById("refreshDiscountsBtn");
    if (icon) icon.classList.add("spin");
    if (btn) btn.disabled = true;
    isLoadingDiscounts = loadedDiscountCodes.length === 0;
    if (isLoadingDiscounts) renderDiscountCodes();

    try {
      const cfg = await fetchCloudAppConfig(forceFresh);
      const blobId = String(cfg.publicDiscountCodesBlobId || cfg.discountCodesBlobId || "").trim();
      if (!blobId) {
        loadedDiscountCodes = [];
        discountFetchFailed = false;
      } else {
        const raw = await fetchJsonWithTimeout(`${NPOINT_BASE_URL}${encodeURIComponent(blobId)}?t=${Date.now()}`);
        loadedDiscountCodes = normalizeDiscountList(raw);
        discountFetchFailed = false;
      }
    } catch {
      discountFetchFailed = true;
    } finally {
      isLoadingDiscounts = false;
      if (icon) icon.classList.remove("spin");
      if (btn) btn.disabled = false;
      renderDiscountCodes();
    }
  }

  function classifyPhaseFromOrder(order) {
    const rawPhase = String(order?.phase || "").trim().toUpperCase();
    if (["RECEIVED", "REVIEWING", "EXECUTING", "COMPLETED", "REJECTED"].includes(rawPhase)) {
      return rawPhase;
    }
    const clean = String(order?.status || "").trim();
    const upper = clean.toUpperCase();
    if (["REJECTED", "CANCELLED"].includes(upper) || /مرفوض|ملغي|إلغاء/.test(clean)) return "REJECTED";
    if (["SHIPPING", "IN_PROGRESS", "PROCESSING"].includes(upper) || /جاري شحن|جاري الشحن|جاري التنفيذ/.test(clean)) return "EXECUTING";
    if (["COMPLETED", "SHIPPED", "DONE"].includes(upper) || /تم الشحن|تم اكتمال|مكتمل|تم التسليم/.test(clean)) return "COMPLETED";
    if (["REVIEWING", "UNDER_REVIEW"].includes(upper) || /مراجعة/.test(clean)) return "REVIEWING";
    return "RECEIVED";
  }

  function buildTimelineStages(order, phase) {
    const isAr = currentLang === "ar";
    const shortId = String(order.shortId || String(order.id || "").slice(0, 8)).toUpperCase();
    const isOnlineService = Boolean(order.isOnlineService);
    const paidLabel = `${formatMoneyEgp(order.amountPaid)} ${t("discounts.currency")}`;
    const targetDisplay = order.maskedTarget
      ? `${isOnlineService ? t("invoice.targetAccount") : t("invoice.targetPlayer")}: ${order.maskedTarget}`
      : "";
    const note = String(order.adminNote || "").trim();

    const s1 = phase === "RECEIVED" ? "active" : "completed";
    const s2 =
      phase === "RECEIVED" ? "upcoming" : phase === "REVIEWING" ? "active" : phase === "REJECTED" ? "failed" : "completed";
    const s3 = phase === "EXECUTING" ? "active" : phase === "COMPLETED" ? "completed" : "upcoming";
    const s4 = phase === "COMPLETED" ? "completed" : "upcoming";

    const badgeFor = (state, activeLabel) => {
      if (state === "completed") return t("invoice.badgeDone");
      if (state === "active") return activeLabel;
      if (state === "failed") return t("invoice.badgeFailed");
      return t("invoice.badgeUpcoming");
    };

    return [
      {
        num: 1,
        state: s1,
        title: t("invoice.step1Title"),
        sub: `${order.paymentMethod || "—"} • ${paidLabel}`,
        detail: isAr
          ? `تم استلام طلب #${shortId} لباقة ${order.packageName} في ${order.gameName} بنجاح وإدراجه في طابور التنفيذ.`
          : `Order #${shortId} for ${order.packageName} (${order.gameName}) was received and queued.`,
        badge: badgeFor(s1, t("invoice.badgeReceived"))
      },
      {
        num: 2,
        state: s2,
        title: t("invoice.step2Title"),
        sub:
          phase === "REJECTED"
            ? isAr
              ? "تعذر الاعتماد / تم الإلغاء"
              : "Could not be approved / Cancelled"
            : targetDisplay,
        detail:
          phase === "REJECTED"
            ? note ||
              (isAr
                ? "تم إلغاء الطلب لعدم تأكيد التحويل أو لعدم تطابق البيانات."
                : "Order was cancelled because payment or account info could not be verified.")
            : phase === "REVIEWING"
              ? isAr
                ? "يقوم فريق المراجعة حالياً بالتدقيق من إيصال السداد وصحة البيانات قبل الشحن."
                : "Our team is verifying payment and target details before fulfillment."
              : phase === "EXECUTING" || phase === "COMPLETED"
                ? isAr
                  ? "تم التحقق من بيانات الدفع والحساب واعتماد التنفيذ بنجاح."
                  : "Payment and details were verified and approved for fulfillment."
                : isAr
                  ? "سيتم فحص إيصال الدفع ومطابقة البيانات خلال لحظات."
                  : "Payment receipt and target details will be checked shortly.",
        badge: badgeFor(s2, t("invoice.badgeReview"))
      },
      {
        num: 3,
        state: s3,
        title: isOnlineService ? t("invoice.step3TitleService") : t("invoice.step3TitleGame"),
        sub: `${order.gameName || ""} — ${order.packageName || ""}`,
        detail:
          phase === "EXECUTING"
            ? isAr
              ? "فريق التنفيذ يعمل على شحن الباقة لحسابك الآن؛ يرجى الانتظار لحين إشعار الاكتمال."
              : "Our fulfillment team is delivering your package now. Please wait for completion."
            : phase === "COMPLETED"
              ? isAr
                ? "تم تنفيذ الخدمة وإيداع الباقة في الحساب المستهدف بالكامل."
                : "The package was fully delivered to the target account."
              : isAr
                ? "ستبدأ عملية التنفيذ تلقائياً فور انتهاء خطوة المراجعة."
                : "Fulfillment begins automatically once review is complete.",
        badge: badgeFor(s3, t("invoice.badgeActive"))
      },
      {
        num: 4,
        state: s4,
        title: t("invoice.step4Title"),
        sub:
          phase === "COMPLETED"
            ? isAr
              ? "تم التسليم وإصدار الفاتورة الرسمية"
              : "Delivered & official invoice issued"
            : isAr
              ? "جاهز للاستلام عند الاكتمال"
              : "Ready upon completion",
        detail:
          phase === "COMPLETED"
            ? isAr
              ? `اكتمل شحن باقة ${order.packageName} بنجاح! يمكنك طباعة هذه الفاتورة أو حفظها كـ PDF.`
              : `Your ${order.packageName} order is complete! You can print or save this invoice as PDF.`
            : isAr
              ? "فور اكتمال الشحن ستتحدث هذه الفاتورة تلقائياً."
              : "This invoice updates automatically once delivery is complete.",
        badge: phase === "COMPLETED" ? t("invoice.badgeDelivered") : t("invoice.badgeUpcoming")
      }
    ];
  }

  function createInvoiceRow(label, value, extraClass) {
    const row = document.createElement("div");
    row.className = `invoice-row${extraClass ? ` ${extraClass}` : ""}`;
    const l = document.createElement("span");
    l.className = "invoice-row-label";
    l.textContent = label;
    const v = document.createElement("span");
    v.className = "invoice-row-value";
    v.textContent = value;
    row.appendChild(l);
    row.appendChild(v);
    return row;
  }

  function buildInvoiceElement(order) {
    const phase = classifyPhaseFromOrder(order);
    const shortId = String(order.shortId || String(order.id || "").slice(0, 8)).toUpperCase();
    const progressPct =
      phase === "COMPLETED" ? 100 : phase === "EXECUTING" ? 75 : phase === "REVIEWING" ? 50 : phase === "REJECTED" ? 100 : 25;
    const phaseMeta = {
      RECEIVED: { label: t("invoice.phaseReceived"), est: t("invoice.estReceived"), pill: "status-neutral" },
      REVIEWING: { label: t("invoice.phaseReviewing"), est: t("invoice.estReviewing"), pill: "" },
      EXECUTING: { label: t("invoice.phaseExecuting"), est: t("invoice.estExecuting"), pill: "" },
      COMPLETED: { label: t("invoice.phaseCompleted"), est: t("invoice.estCompleted"), pill: "" },
      REJECTED: { label: t("invoice.phaseRejected"), est: t("invoice.estRejected"), pill: "status-warn" }
    }[phase];

    const card = document.createElement("article");
    card.className = "invoice-card";

    const head = document.createElement("div");
    head.className = "invoice-head";

    const brand = document.createElement("div");
    brand.className = "invoice-brand";
    const logo = document.createElement("img");
    logo.src = "assets/images/witcher-logo.png";
    logo.alt = "Witcher Store Games";
    logo.width = 48;
    logo.height = 48;
    const brandCopy = document.createElement("div");
    const brandName = document.createElement("strong");
    brandName.textContent = "Witcher Store Games";
    const brandSub = document.createElement("small");
    brandSub.textContent = t("invoice.subtitle");
    brandCopy.appendChild(brandName);
    brandCopy.appendChild(brandSub);
    brand.appendChild(logo);
    brand.appendChild(brandCopy);

    const idBlock = document.createElement("div");
    idBlock.className = "invoice-id-block";
    const idNum = document.createElement("span");
    idNum.className = "invoice-number";
    idNum.textContent = `#${shortId}`;
    const idDate = document.createElement("span");
    idDate.className = "invoice-date";
    idDate.textContent = String(order.createdAt || t("dynamic.notSpecified"));
    idBlock.appendChild(idNum);
    idBlock.appendChild(idDate);

    head.appendChild(brand);
    head.appendChild(idBlock);
    card.appendChild(head);

    const statusHero = document.createElement("div");
    statusHero.className = "invoice-status-hero";
    const statusCopy = document.createElement("div");
    statusCopy.className = "invoice-status-copy";
    const statusHeading = document.createElement("h4");
    statusHeading.textContent = phaseMeta.label;
    const statusSub = document.createElement("p");
    statusSub.textContent = phaseMeta.est;
    statusCopy.appendChild(statusHeading);
    statusCopy.appendChild(statusSub);

    const pill = document.createElement("span");
    pill.className = `status-pill ${phaseMeta.pill}`.trim();
    pill.textContent = `${phase === "REJECTED" ? "✕" : `${progressPct}%`} • ${phaseMeta.label}`;

    statusHero.appendChild(statusCopy);
    statusHero.appendChild(pill);

    const trackBar = document.createElement("div");
    trackBar.className = "progress-track";
    const fill = document.createElement("div");
    fill.className = `progress-fill${phase === "REJECTED" ? " is-rejected" : ""}`;
    fill.style.width = `${progressPct}%`;
    trackBar.appendChild(fill);
    statusHero.appendChild(trackBar);
    card.appendChild(statusHero);

    const timeline = document.createElement("div");
    timeline.className = "tracking-timeline";
    for (const stage of buildTimelineStages(order, phase)) {
      const stepEl = document.createElement("div");
      stepEl.className = `timeline-step is-${stage.state}`;
      const marker = document.createElement("div");
      marker.className = "step-marker";
      marker.textContent = stage.state === "completed" ? "✓" : stage.state === "failed" ? "✕" : String(stage.num);
      const body = document.createElement("div");
      const sh = document.createElement("div");
      sh.className = "step-header";
      const h5 = document.createElement("h5");
      h5.textContent = stage.title;
      const sb = document.createElement("span");
      sb.className = "step-badge";
      sb.textContent = stage.badge;
      sh.appendChild(h5);
      sh.appendChild(sb);
      body.appendChild(sh);
      if (stage.sub) {
        const sub = document.createElement("p");
        sub.className = "step-sub";
        sub.textContent = stage.sub;
        body.appendChild(sub);
      }
      const det = document.createElement("p");
      det.className = "step-detail";
      det.textContent = stage.detail;
      body.appendChild(det);
      stepEl.appendChild(marker);
      stepEl.appendChild(body);
      timeline.appendChild(stepEl);
    }
    card.appendChild(timeline);

    const table = document.createElement("div");
    table.className = "invoice-table";
    table.appendChild(createInvoiceRow(t("invoice.game"), order.gameName || "—"));
    table.appendChild(createInvoiceRow(t("invoice.package"), order.packageName || "—"));
    if (order.maskedTarget) {
      table.appendChild(
        createInvoiceRow(order.isOnlineService ? t("invoice.targetAccount") : t("invoice.targetPlayer"), order.maskedTarget)
      );
    }
    if (order.customerLabel) {
      table.appendChild(createInvoiceRow(t("invoice.customer"), order.customerLabel));
    }
    if (order.maskedEmail) {
      table.appendChild(createInvoiceRow(t("invoice.email"), order.maskedEmail));
    }
    table.appendChild(createInvoiceRow(t("invoice.payment"), order.paymentMethod || "—"));

    const originalAmt = Number(order.originalAmount || order.amountPaid || 0);
    const discountAmt = Number(order.discountAmount || 0);
    const paidAmt = Number(order.amountPaid || 0);
    const cur = t("discounts.currency");

    table.appendChild(createInvoiceRow(t("invoice.original"), `${formatMoneyEgp(originalAmt)} ${cur}`));
    if (discountAmt > 0 || order.discountCode) {
      const discText = order.discountCode
        ? `-${formatMoneyEgp(discountAmt)} ${cur} (${order.discountCode})`
        : `-${formatMoneyEgp(discountAmt)} ${cur}`;
      table.appendChild(createInvoiceRow(t("invoice.discount"), discText, "is-discount"));
    }
    table.appendChild(createInvoiceRow(t("invoice.total"), `${formatMoneyEgp(paidAmt)} ${cur}`, "is-total"));
    card.appendChild(table);

    if (order.adminNote) {
      const noteBox = document.createElement("div");
      noteBox.className = "invoice-note-box";
      const strong = document.createElement("strong");
      strong.textContent = t("invoice.adminNote");
      const span = document.createElement("span");
      span.textContent = String(order.adminNote);
      noteBox.appendChild(strong);
      noteBox.appendChild(span);
      card.appendChild(noteBox);
    }

    const actions = document.createElement("div");
    actions.className = "invoice-actions";

    const copyIdBtn = document.createElement("button");
    copyIdBtn.type = "button";
    copyIdBtn.className = "btn btn-glass btn-sm";
    copyIdBtn.textContent = t("invoice.copyIdBtn");
    copyIdBtn.addEventListener("click", () => {
      copyTextToClipboard(order.id || shortId, t("toast.orderIdCopied"));
    });

    const printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "btn btn-primary btn-sm";
    printBtn.textContent = t("invoice.printBtn");
    printBtn.addEventListener("click", () => {
      document.querySelectorAll(".invoice-card.print-target").forEach((el) => {
        el.classList.remove("print-target");
      });
      card.classList.add("print-target");
      document.body.classList.add("printing-single-invoice");
      let cleaned = false;
      const mql = typeof window.matchMedia === "function" ? window.matchMedia("print") : null;
      const onMediaChange = (e) => {
        if (!e.matches) cleanup();
      };
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        card.classList.remove("print-target");
        document.body.classList.remove("printing-single-invoice");
        window.removeEventListener("afterprint", cleanup);
        if (mql && typeof mql.removeEventListener === "function") {
          mql.removeEventListener("change", onMediaChange);
        }
      };
      window.addEventListener("afterprint", cleanup);
      if (mql && typeof mql.addEventListener === "function") {
        mql.addEventListener("change", onMediaChange);
      }
      window.print();
    });

    actions.appendChild(copyIdBtn);
    actions.appendChild(printBtn);
    card.appendChild(actions);

    return card;
  }

  function renderTrackState(state) {
    lastTrackState = state;
    const container = document.getElementById("trackResultsContainer");
    if (!container) return;
    container.textContent = "";
    if (!state || state.type === "idle") return;

    if (state.type === "loading") {
      const skel = document.createElement("div");
      skel.className = "skeleton-card";
      skel.setAttribute("aria-hidden", "true");
      container.appendChild(skel);
      return;
    }

    if (state.type === "message") {
      const box = document.createElement("div");
      box.className = "empty-state-card";
      const title = document.createElement("strong");
      title.textContent = t(state.titleKey);
      const desc = document.createElement("p");
      desc.className = "muted-note";
      desc.textContent = t(state.descKey);
      box.appendChild(title);
      box.appendChild(desc);
      container.appendChild(box);
      return;
    }

    if (state.type === "results") {
      const banner = document.createElement("div");
      banner.className = "track-count-banner";
      banner.textContent =
        state.orders.length === 1
          ? t("track.foundOne")
          : `${t("track.foundManyPrefix")} ${state.orders.length} ${t("track.foundManySuffix")}`;
      container.appendChild(banner);

      for (const order of state.orders) {
        container.appendChild(buildInvoiceElement(order));
      }
    }
  }

  async function handleOrderLookup(rawQuery) {
    const query = String(rawQuery || "").trim();
    const submitBtn = document.getElementById("orderTrackSubmitBtn");
    const submitSpan = submitBtn ? submitBtn.querySelector("span") : null;

    if (!query || query.length < 5) {
      renderTrackState({ type: "message", titleKey: "track.invalidTitle", descKey: "track.invalidDesc" });
      return;
    }

    const isEmail = query.includes("@");
    if (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(query)) {
      renderTrackState({ type: "message", titleKey: "track.invalidTitle", descKey: "track.invalidDesc" });
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (submitSpan) submitSpan.textContent = t("track.searching");
    renderTrackState({ type: "loading" });

    try {
      const cfg = await fetchCloudAppConfig(true);
      const lookupBlobId = String(cfg.publicOrderLookupBlobId || "").trim();
      if (!lookupBlobId) {
        renderTrackState({ type: "message", titleKey: "track.notReadyTitle", descKey: "track.notReadyDesc" });
        return;
      }

      const index = await fetchJsonWithTimeout(`${NPOINT_BASE_URL}${encodeURIComponent(lookupBlobId)}?t=${Date.now()}`);
      if (!index || typeof index !== "object") {
        renderTrackState({ type: "message", titleKey: "track.notFoundTitle", descKey: "track.notFoundDesc" });
        return;
      }

      let found = [];
      if (isEmail) {
        const emailHash = await sha256Hex(`email:${query.toLowerCase()}`);
        const matches = index.byEmail && index.byEmail[emailHash];
        if (Array.isArray(matches)) found = matches;
      } else {
        const norm = query.toLowerCase().replace(/^#/, "").trim();
        const stripped = norm.replace(/^(inv-|order_|ord_)/, "");
        const candidates = [
          `id:${norm}`,
          `id:${stripped}`,
          `short:${norm.slice(0, 8)}`,
          `short:${stripped.slice(0, 8)}`
        ];
        const byId = index.byId || {};
        for (const key of candidates) {
          const h = await sha256Hex(key);
          if (byId[h]) {
            found = [byId[h]];
            break;
          }
        }
      }

      if (found.length === 0) {
        renderTrackState({ type: "message", titleKey: "track.notFoundTitle", descKey: "track.notFoundDesc" });
      } else {
        renderTrackState({ type: "results", orders: found });
      }
    } catch {
      renderTrackState({ type: "message", titleKey: "track.errorTitle", descKey: "track.errorDesc" });
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitSpan) submitSpan.textContent = t("track.submit");
    }
  }

  function initOrderTracking() {
    const form = document.getElementById("orderTrackForm");
    const input = document.getElementById("orderTrackInput");
    const clearBtn = document.getElementById("orderTrackClearBtn");
    if (!form || !input) return;

    const toggleClear = () => {
      if (!clearBtn) return;
      if (input.value.trim().length > 0) clearBtn.classList.remove("hidden");
      else clearBtn.classList.add("hidden");
    };

    input.addEventListener("input", toggleClear);
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        input.value = "";
        toggleClear();
        renderTrackState({ type: "idle" });
        input.focus();
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      handleOrderLookup(input.value);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initRevealObserver();
    initEmblemTilt();
    initSpotlightCards();
    initLightbox();
    initScrollEffects();
    initOrderTracking();

    document.querySelectorAll(".js-download-trigger").forEach((btn) => {
      btn.addEventListener("click", triggerApkDownload);
    });

    const dlBtn = document.getElementById("directApkDownloadBtn");
    if (dlBtn) {
      dlBtn.addEventListener("click", triggerApkDownload);
    }

    const langBtn = document.getElementById("langToggleBtn");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        applyLanguage(currentLang === "ar" ? "en" : "ar");
      });
    }

    const refreshBtn = document.getElementById("refreshReleasesBtn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        loadAndRenderReleases(true);
      });
    }

    const refreshDiscountsBtn = document.getElementById("refreshDiscountsBtn");
    if (refreshDiscountsBtn) {
      refreshDiscountsBtn.addEventListener("click", () => {
        loadAndRenderDiscountCodes(true);
      });
    }

    applyLanguage(currentLang);
    loadAndRenderReleases(false);
    loadAndRenderDiscountCodes(false);
  });
})();
