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
      "showcase.card3Badge": "VIP & Pass",
      "showcase.card3Title": "بطاقات واشتراكات VIP",
      "showcase.card3Desc":
        "بطاقات الألعاب واشتراكات المواسم مع إمكانية تطبيق أكواد الخصم ومراجعة الطلبات.",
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
      "toast.unavailable": "تعذر بدء التحميل حالياً — اضغط تحديث وحاول مجدداً."
    },
    en: {
      "brand.tagline": "Official Game Top-Up Store",
      "nav.showcase": "Games & Cards",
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
      "showcase.card3Badge": "VIP & Pass",
      "showcase.card3Title": "VIP Cards & Passes",
      "showcase.card3Desc":
        "Seasonal passes and digital gift cards with full discount code support and order review.",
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
      "toast.unavailable": "Download is temporarily unavailable — tap refresh and retry."
    }
  };

  let currentLang = safeStorageGet("witcher_site_lang") === "en" ? "en" : "ar";
  let loadedReleases = [];
  let lastFetchFailed = false;
  let isLoadingReleases = true;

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

    renderReleases();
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

    const update = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
      if (bar) bar.style.width = `${pct}%`;
      if (topBtn) {
        if (window.scrollY > 420) topBtn.classList.remove("hidden");
        else topBtn.classList.add("hidden");
      }
    };

    window.addEventListener("scroll", update, { passive: true });
    if (topBtn) {
      topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    update();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initRevealObserver();
    initEmblemTilt();
    initSpotlightCards();
    initLightbox();
    initScrollEffects();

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

    applyLanguage(currentLang);
    loadAndRenderReleases(false);
  });
})();
