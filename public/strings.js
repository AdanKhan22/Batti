const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export const STRINGS = {
  en: {
    dir: 'ltr', other: 'اردو', title: "Today’s power cuts in your area",
    intro: 'Search your area to see when the power went off today and what is planned next.',
    label: 'Your area, or the number on your electricity bill', hint: 'Gulberg or I-8', go: 'Search',
    saved: 'Your areas', none: 'No area matches', noneHelp: 'Try a shorter name or a nearby road. You can also type the 14-digit reference number from your electricity bill.',
    results: (n) => count(n, 'match', 'matches'), many: 'More than 30 matches. Add a word to narrow it down.', lag: 'The portal usually adds a cut only after it ends, so one happening right now may not show yet.', pick: 'Pick the line that feeds your street. Two streets close together can be on different ones.',
    near: 'near', elsewhere: 'Search the rest of Pakistan', elsewhereHelp: 'The list above covers Lahore, Gujranwala and Islamabad regions. This asks the official portal about other cities. It works best with an exact name.',
    searching: 'Searching the official portal', noneElse: "The official portal has no match for that name either. The reference number on your bill is the surest way.",
    karachi: "Karachi isn’t covered. K-Electric runs its own system: use the KE Live app or call 118.",
    billNote: 'Your bill number goes straight to the official PITC portal to look up your line. Batti does not keep it.',
    badNumber: 'That number has the wrong length. A bill reference has 14 digits and a feeder code has 6.', badBill: 'The official portal does not recognise that reference number. Check it against your bill.', badCode: "No line has that feeder code. Check it against your bill, or search by area.",
    loading: 'Getting live data', offNow: 'The power went off this hour', offNowSub: (m, t) => `${m} without power since ${t}`,
    planNow: 'A cut is planned this hour', next: (t) => `Next planned cut: ${t}`, nothing: 'No more cuts planned today',
    dayOver: 'What happened that day',
    offTotal: (t, n) => `Off for ${t} so far today, in ${count(n, 'cut', 'cuts')}.`, offTotalPast: (t, n) => `Off for ${t} that day, in ${count(n, 'cut', 'cuts')}.`, offZero: 'No cuts recorded so far today.', offZeroPast: 'No cuts recorded that day.',
    fewer: 'Today the official plan listed far more cuts than really happened, so treat the planned times below with care.', more: 'Most of today’s cuts were not in the official plan, so more could come without warning.',
    wall: 'Hour by hour', lit: 'No cut recorded', dark: 'Power off', planned: 'Cut planned', later: 'Not known yet',
    happened: "Today’s cuts", happenedPast: "That day’s cuts", coming: 'Still planned today', noneHappened: 'None so far.', noneComing: 'None.', range: (a, b) => `${a} to ${b}`, mins: (m) => `${m} off`,
    planMins: (m) => m,
    share: 'Send on WhatsApp', save: 'Save this area', unsave: 'Remove from your areas', refresh: 'Refresh', back: 'Search another area',
    updated: (t) => `Updated ${t}`, old: (d, t) => `You are seeing a saved copy from ${d}, ${t}. The live data can’t be reached.`,
    fail: "The official portal isn’t answering", failHelp: 'It may be down, or it may be blocking your connection. It usually works only from inside Pakistan, so turn off any VPN and try again.', retry: 'Try again',
    empty: 'The official portal has no records for this line today', emptyHelp: 'This happens for some lines, such as hospitals and bases. Try again later, or call 118.',
    unknown: (c) => `Feeder ${c}`, code: 'Feeder code', listFail: "The list of areas didn’t load. Check your connection and try again.",
    complain: 'Power off for longer than this? Call 118 to complain.',
    shareText: (n, s, u) => `${n}: ${s}\n${u}`,
    foot: 'Data comes live from the official PITC portal and can be late or wrong. Batti is a free, open-source project. It is not run by any power company.',
    winLabel: (t, off, plan, when) => `${t}: ${when === 'later' ? (plan ? `cut planned, ${plan} min` : 'no cut planned') : `${off ? `off ${off} min` : when === 'now' ? 'not known yet' : 'no cut recorded'}${plan ? ', cut planned' : ''}`}`,
    now: 'now', thisHour: 'This hour', morning: 'Midnight to noon', evening: 'Noon to midnight',
  },
  ur: {
    dir: 'rtl', other: 'English', title: 'آپ کے علاقے میں آج کی لوڈ شیڈنگ',
    intro: 'اپنا علاقہ تلاش کریں اور دیکھیں کہ آج بجلی کب گئی اور آگے کیا شیڈول ہے۔',
    label: 'اپنا علاقہ یا بجلی کے بل کا نمبر لکھیں', hint: 'مثلاً Gulberg یا گلبرگ', go: 'تلاش',
    saved: 'آپ کے علاقے', none: 'کوئی علاقہ نہیں ملا', noneHelp: 'چھوٹا نام یا قریبی سڑک کا نام انگریزی میں لکھ کر دیکھیں۔ آپ بل پر لکھا 14 ہندسوں کا ریفرنس نمبر بھی لکھ سکتے ہیں۔',
    results: (n) => `${n} نتائج`, many: '30 سے زیادہ نتائج۔ ایک اور لفظ لکھیں۔', lag: 'پورٹل عموماً بندش ختم ہونے کے بعد درج کرتا ہے، اس لیے جاری بندش ابھی نظر نہیں آ سکتی۔', pick: 'وہ فیڈر چنیں جس سے آپ کی گلی کو بجلی آتی ہے۔ قریب کی دو گلیاں الگ فیڈر پر ہو سکتی ہیں۔',
    near: 'نزد', elsewhere: 'باقی پاکستان میں تلاش کریں', elsewhereHelp: 'اوپر کی فہرست لاہور، گوجرانوالہ اور اسلام آباد ریجن کی ہے۔ باقی شہروں کے لیے سرکاری پورٹل سے پوچھا جائے گا۔ پورا نام لکھنا بہتر ہے۔',
    searching: 'سرکاری پورٹل پر تلاش جاری ہے', noneElse: 'سرکاری پورٹل پر بھی یہ نام نہیں ملا۔ بل پر لکھا ریفرنس نمبر سب سے آسان طریقہ ہے۔',
    karachi: 'کراچی شامل نہیں۔ کے الیکٹرک کا اپنا نظام ہے: KE Live ایپ استعمال کریں یا 118 پر کال کریں۔',
    billNote: 'آپ کا بل نمبر صرف سرکاری PITC پورٹل کو بھیجا جاتا ہے تاکہ آپ کا فیڈر معلوم ہو۔ بتی اسے محفوظ نہیں کرتی۔',
    badNumber: 'نمبر کی لمبائی درست نہیں۔ بل کا ریفرنس نمبر 14 ہندسوں کا اور فیڈر کوڈ 6 ہندسوں کا ہوتا ہے۔', badBill: 'سرکاری پورٹل پر یہ ریفرنس نمبر نہیں ملا۔ بل سے دوبارہ دیکھیں۔', badCode: 'یہ فیڈر کوڈ نہیں ملا۔ بل سے دوبارہ دیکھیں یا علاقے کا نام لکھیں۔',
    loading: 'تازہ معلومات آ رہی ہیں', offNow: 'اس گھنٹے بجلی گئی ہے', offNowSub: (m, t) => `${t} سے اب تک ${m} بجلی بند رہی`,
    planNow: 'اس گھنٹے بجلی بند ہونے کا شیڈول ہے', next: (t) => `اگلی شیڈول بندش: ${t}`, nothing: 'آج مزید کوئی بندش شیڈول نہیں',
    dayOver: 'اس دن کیا ہوا',
    offTotal: (t, n) => `آج اب تک ${n} بار، کل ${t} بجلی بند رہی۔`, offTotalPast: (t, n) => `اس دن ${n} بار، کل ${t} بجلی بند رہی۔`, offZero: 'آج اب تک کوئی بندش ریکارڈ نہیں ہوئی۔', offZeroPast: 'اس دن کوئی بندش ریکارڈ نہیں ہوئی۔',
    fewer: 'آج سرکاری شیڈول میں اصل سے کہیں زیادہ بندش لکھی تھی، اس لیے نیچے دیے گئے اوقات پر پورا بھروسہ نہ کریں۔', more: 'آج کی زیادہ تر بندش سرکاری شیڈول میں نہیں تھی، اس لیے بجلی بغیر اطلاع پھر جا سکتی ہے۔',
    wall: 'گھنٹہ بہ گھنٹہ', lit: 'بندش ریکارڈ نہیں', dark: 'بجلی بند', planned: 'شیڈول بندش', later: 'ابھی معلوم نہیں',
    happened: 'آج کی بندش', happenedPast: 'اس دن کی بندش', coming: 'آج مزید شیڈول', noneHappened: 'اب تک کوئی نہیں۔', noneComing: 'کوئی نہیں۔', range: (a, b) => `${a} سے ${b}`, mins: (m) => `${m} بند`,
    planMins: (m) => m,
    share: 'واٹس ایپ پر بھیجیں', save: 'یہ علاقہ محفوظ کریں', unsave: 'محفوظ علاقوں سے ہٹائیں', refresh: 'تازہ کریں', back: 'دوسرا علاقہ تلاش کریں',
    updated: (t) => `آخری اپ ڈیٹ ${t}`, old: (d, t) => `یہ ${d}، ${t} کی محفوظ کاپی ہے۔ تازہ معلومات نہیں مل سکیں۔`,
    fail: 'سرکاری پورٹل جواب نہیں دے رہا', failHelp: 'ہو سکتا ہے پورٹل بند ہو یا آپ کا کنکشن روک رہا ہو۔ یہ عموماً صرف پاکستان کے اندر سے چلتا ہے، اس لیے VPN بند کر کے دوبارہ کوشش کریں۔', retry: 'دوبارہ کوشش کریں',
    empty: 'آج اس فیڈر کا کوئی ریکارڈ سرکاری پورٹل پر نہیں', emptyHelp: 'کچھ فیڈرز کے ساتھ ایسا ہوتا ہے، جیسے ہسپتال اور چھاؤنیاں۔ بعد میں دیکھیں یا 118 پر کال کریں۔',
    unknown: (c) => `فیڈر ${c}`, code: 'فیڈر کوڈ', listFail: 'علاقوں کی فہرست نہیں کھلی۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔',
    complain: 'بجلی اس سے زیادہ دیر سے بند ہے؟ شکایت کے لیے 118 پر کال کریں۔',
    shareText: (n, s, u) => `${n}: ${s}\n${u}`,
    foot: 'معلومات سرکاری PITC پورٹل سے براہ راست آتی ہیں اور دیر سے یا غلط ہو سکتی ہیں۔ بتی ایک مفت اوپن سورس منصوبہ ہے۔ اسے کوئی بجلی کمپنی نہیں چلاتی۔',
    winLabel: (t, off, plan, when) => `${t}: ${when === 'later' ? (plan ? `${plan} منٹ بندش شیڈول` : 'کوئی بندش شیڈول نہیں') : `${off ? `${off} منٹ بند` : when === 'now' ? 'ابھی معلوم نہیں' : 'بندش ریکارڈ نہیں'}${plan ? '، بندش شیڈول تھی' : ''}`}`,
    now: 'ابھی', thisHour: 'یہ گھنٹہ', morning: 'رات 12 سے دن 12 بجے تک', evening: 'دن 12 سے رات 12 بجے تک',
  },
};

export function clock(hour, lang, minute = 0) {
  const h = ((hour % 24) + 24) % 24;
  const time = `${h % 12 || 12}${minute ? `:${String(minute).padStart(2, '0')}` : ''}`;
  if (lang === 'ur') {
    const part = h < 4 ? 'رات' : h < 12 ? 'صبح' : h < 16 ? 'دوپہر' : h < 19 ? 'شام' : 'رات';
    return `${part} ${time} بجے`;
  }
  if (!minute && hour === 24) return 'midnight';
  return `${time} ${h < 12 ? 'am' : 'pm'}`;
}

export function length(total, lang) {
  const h = Math.floor(total / 60), m = total % 60;
  const parts = lang === 'ur' ? [h && `${h} ${h === 1 ? 'گھنٹہ' : 'گھنٹے'}`, m && `${m} منٹ`] : [h && count(h, 'hour', 'hours'), m && `${m} min`];
  return parts.filter(Boolean).join(' ') || (lang === 'ur' ? '0 منٹ' : '0 min');
}

export const dayName = (ms, lang) => new Date(ms).toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'Asia/Karachi' });

export const CITIES_UR = {
  LESCO: 'لاہور', GEPCO: 'گوجرانوالہ', IESCO: 'اسلام آباد', FESCO: 'فیصل آباد', MEPCO: 'ملتان',
  PESCO: 'پشاور', HESCO: 'حیدرآباد', SEPCO: 'سکھر', QESCO: 'کوئٹہ', TESCO: 'قبائلی اضلاع',
};
