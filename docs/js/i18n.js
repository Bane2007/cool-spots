// Arabic-Indic digits and number agreement for "clear passes"
const arNum = (x) => String(x).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]).replace(/\./g, "٫");
const arPasses = (n) => (n == 1 ? "مرور صافٍ واحد" : n == 2 ? "مروران صافيان" : n % 100 >= 3 && n % 100 <= 10 ? `${arNum(n)} مرورات صافية` : `${arNum(n)} مروراً صافياً`);

const TEXT = {
  en: {
    brand: "Cool Spots",
    nav_plant: "Plant a coral",
    nav_evidence: "Evidence",
    toggle: "العربية",
    h1: "Where will 500,000 new corals live?",
    intro: "Abu Dhabi is growing half a million corals along the Barakah coast. Gulf corals bleach when the sea stays above 35 °C. We read thirteen summers of satellite heat, cell by cell, to show where the water stays cool enough.",
    howto_h: "How to use it:",
    howto_p: "press “Where to plant now”, then tap the sea. We tell you if the water there stays cool enough for a coral.",
    play: "Play 2013 to 2026",
    pause: "Pause",
    mode_heat: "Summer heat by year",
    mode_verdict: "Where to plant now",
    plant_h: "Plant a coral",
    plant_p: "Tap the sea on the map. We will tell you how your coral would have done, using every clear satellite pass over that spot.",
    sites_btn: "Show the 5 coolest sites",
    sites_note: "Each is about 1 km across, and every part of it is a good spot. This is surface temperature only: check depth and seabed before planting.",
    sites_csv: "Download every good spot (CSV)",
    site_line: (p) => `reached 35 °C on ${p}% of passes`,
    num: (n) => String(n),
    link_hall: "Open the hall screen",
    link_video: "Watch the demo (33 seconds)",
    replay_cap: "Summer 2025 at your spot, pass by pass",
    found_h: "What thirteen summers show",
    steps_cap: "Each dot is one clear Landsat pass. Height is how much warmer the water east of the cooling-water outflow is than open water 15 km west. Lines mark each unit joining the grid.",
    see_evidence: "See the claims we fixed before testing, and how they came out",
    who_h: "Who it is for",
    who_p: "The team planting the EAD and ENEC coral programme around Barakah: nursery and outplant sites, chosen with a map of where the sea stays under the bleaching line. It also works for anyone siting reefs, nurseries or fish farms on this coast.",
    how_h: "How it works",
    how_p: "Landsat 8 and 9 measure sea surface temperature every 8 days at 100 m. We keep the clear passes, mask cloud and land with each scene's own quality band, and count, for every 100 m cell, how often the summer sea reached 35 °C. Everything is free public data, rebuilt by one script.",
    foot_data: "Landsat Collection 2 surface temperature, courtesy of the U.S. Geological Survey, via Microsoft Planetary Computer.",
    foot_team: "Built by team Bueno for Tatweer Hackathon Edition 2, Track 1: Environment.",
    gulf: "Arabian Gulf",
    land: "Al Dhafra",
    plant_label: "Barakah",
    note_year: (y, n, u) => `Summer ${y}, median of ${n} clear passes. ${["No units online yet.", "1 unit online.", "2 units online.", "3 units online.", "All 4 units online."][u]}`,
    note_verdict: "Planting verdict from every clear summer pass since March 2024.",
    key_cool: "Living colour: stays under 35 °C",
    key_hot: "White: 35 °C and above",
    sw_cool: "Good spot (under 15% of passes at 35 °C)",
    sw_border: "Risky (15 to 40%)",
    sw_warm: "Too warm (40% or more)",
    sw_none: "Too few clear passes",
    v_cool: "Good spot for a coral.",
    v_borderline: "Risky spot for a coral.",
    v_warm: "Too warm for a new coral.",
    v_land: "That is land. Tap the sea.",
    v_none: "Too few clear passes here to judge.",
    why: (p) => `Since March 2024, the sea here reached 35 °C on ${p}% of clear summer passes.`,
    era_names: ["2013 to 2019", "2020 to 2023", "Since 2024"],
    replay_sum: (a, k) => `${a} of ${k} passes in summer 2025 were at or above 35 °C.`,
    hall_sent: "Your coral is on the hall screen.",
    hall_fail: "The hall screen did not get your coral. Try again.",
    found: (b, a, kb, ka) => `Before the first unit came online, the water east of the outflow ran a median ${b} °C warmer than open water. With all four units online it runs ${a} °C warmer. In a typical summer pass, the area above 35 °C next to the plant grew from about ${kb} km² to about ${ka} km².`,
    unit: (n) => `Unit ${n}`
  },
  ar: {
    brand: "البقع الباردة",
    nav_plant: "ازرع مرجانة",
    nav_evidence: "الأدلة",
    toggle: "English",
    h1: "أين ستعيش ٥٠٠ ألف مرجانة جديدة؟",
    intro: "تزرع أبوظبي نصف مليون مرجانة على ساحل براكة. يبيضّ مرجان الخليج عندما يبقى البحر فوق ٣٥ درجة مئوية. قرأنا حرارة ثلاثة عشر صيفاً من الأقمار الصناعية، خلية بخلية، لنبيّن أين يبقى الماء بارداً بما يكفي.",
    howto_h: "طريقة الاستخدام:",
    howto_p: "اضغط «أين نزرع الآن»، ثم المس البحر. سنخبرك إن كان الماء هناك يبقى بارداً بما يكفي للمرجان.",
    play: "شغّل من ٢٠١٣ إلى ٢٠٢٦",
    pause: "إيقاف",
    mode_heat: "حرارة الصيف حسب السنة",
    mode_verdict: "أين نزرع الآن",
    plant_h: "ازرع مرجانة",
    plant_p: "المس البحر على الخريطة. سنخبرك كيف كانت مرجانتك ستعيش، من كل مرور صافٍ للقمر الصناعي فوق تلك البقعة.",
    sites_btn: "أظهر أبرد ٥ مواقع",
    sites_note: "عرض كل موقع نحو كيلومتر واحد، وكل جزء منه بقعة جيدة. هذه حرارة السطح فقط: تحقق من العمق وقاع البحر قبل الزراعة.",
    sites_csv: "نزّل كل البقع الجيدة (CSV)",
    site_line: (p) => `بلغ ٣٥ درجة في ${arNum(p)}٪ من المرورات`,
    num: (n) => arNum(n),
    link_hall: "افتح شاشة القاعة",
    link_video: "شاهد العرض (٣٣ ثانية)",
    replay_cap: "صيف ٢٠٢٥ في بقعتك، مروراً تلو الآخر",
    found_h: "ما تكشفه ثلاثة عشر صيفاً",
    steps_cap: "كل نقطة مرور صافٍ واحد لقمر لاندسات. الارتفاع هو فرق حرارة الماء شرق مخرج مياه التبريد عن المياه المفتوحة على بعد ١٥ كم غرباً. الخطوط تشير إلى ربط كل وحدة بالشبكة.",
    see_evidence: "اطّلع على الادعاءات التي ثبّتناها قبل الاختبار ونتائجها",
    who_h: "لمن هذا",
    who_p: "لفريق برنامج المرجان المشترك بين هيئة البيئة – أبوظبي ومؤسسة الإمارات للطاقة النووية حول براكة: لاختيار مواقع المشاتل والزراعة بخريطة تبيّن أين يبقى البحر تحت خط الابيضاض. ويفيد أيضاً كل من يختار مواقع للشعاب أو المشاتل أو المزارع السمكية على هذا الساحل.",
    how_h: "كيف يعمل",
    how_p: "يقيس لاندسات ٨ و٩ حرارة سطح البحر كل ٨ أيام بدقة ١٠٠ متر. نحتفظ بالمرورات الصافية، ونحجب السحب واليابسة بنطاق الجودة في كل مشهد، ونعدّ لكل خلية ١٠٠ متر كم مرة بلغ بحر الصيف ٣٥ درجة. كل البيانات عامة ومجانية، ويعاد بناؤها بسكربت واحد.",
    foot_data: "حرارة السطح من مجموعة لاندسات ٢، بإذن من هيئة المسح الجيولوجي الأمريكية، عبر Microsoft Planetary Computer.",
    foot_team: "من فريق بوينو لهاكاثون تطوير، النسخة الثانية، المسار ١: البيئة.",
    gulf: "الخليج العربي",
    land: "الظفرة",
    plant_label: "براكة",
    note_year: (y, n, u) => `صيف ${arNum(y)}، وسيط ${arPasses(n)}. ${["لا وحدات عاملة بعد.", "وحدة واحدة عاملة.", "وحدتان عاملتان.", "ثلاث وحدات عاملة.", "الوحدات الأربع عاملة."][u]}`,
    note_verdict: "حكم الزراعة من كل مرور صيفي صافٍ منذ مارس ٢٠٢٤.",
    key_cool: "ألوان حية: يبقى تحت ٣٥ درجة",
    key_hot: "أبيض: ٣٥ درجة فما فوق",
    sw_cool: "بقعة جيدة (أقل من ١٥٪ من المرورات عند ٣٥ درجة)",
    sw_border: "مخاطرة (من ١٥ إلى ٤٠٪)",
    sw_warm: "دافئة جداً (٤٠٪ فأكثر)",
    sw_none: "مرورات صافية قليلة",
    v_cool: "بقعة جيدة للمرجان.",
    v_borderline: "بقعة فيها مخاطرة على المرجان.",
    v_warm: "دافئة جداً لمرجانة جديدة.",
    v_land: "هذه يابسة. المس البحر.",
    v_none: "المرورات الصافية هنا قليلة للحكم.",
    why: (p) => `منذ مارس ٢٠٢٤، بلغ البحر هنا ٣٥ درجة في ${arNum(p)}٪ من المرورات الصيفية الصافية.`,
    era_names: ["٢٠١٣ إلى ٢٠١٩", "٢٠٢٠ إلى ٢٠٢٣", "منذ ٢٠٢٤"],
    replay_sum: (a, k) => `${arNum(a)} من ${arPasses(k)} في صيف ٢٠٢٥ كانت عند ٣٥ درجة أو أعلى.`,
    hall_sent: "مرجانتك على شاشة القاعة.",
    hall_fail: "لم تصل مرجانتك إلى شاشة القاعة. حاول مرة أخرى.",
    found: (b, a, kb, ka) => `قبل تشغيل الوحدة الأولى، كان الماء شرق المخرج أدفأ من المياه المفتوحة بوسيط ${arNum(b)} درجة. ومع تشغيل الوحدات الأربع صار أدفأ بـ ${arNum(a)} درجة. وفي مرور صيفي نموذجي، اتسعت المساحة فوق ٣٥ درجة قرب المحطة من نحو ${arNum(kb)} كم² إلى نحو ${arNum(ka)} كم².`,
    unit: (n) => `الوحدة ${arNum(n)}`
  }
};

let LANG = localStorage.getItem("coolspots-lang") === "ar" ? "ar" : "en";

function t(key, ...args) {
  const value = TEXT[LANG][key] ?? TEXT.en[key];
  return typeof value === "function" ? value(...args) : value;
}

function applyLanguage() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll("[data-lang-toggle]").forEach((el) => { el.textContent = t("toggle"); });
}

function toggleLanguage() {
  LANG = LANG === "en" ? "ar" : "en";
  localStorage.setItem("coolspots-lang", LANG);
  applyLanguage();
  document.dispatchEvent(new Event("languagechange"));
}
