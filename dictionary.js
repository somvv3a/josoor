// قاموس واحد لكل الكلام اللي الأفاتار بيعرف يشيره.
// كل سطر = إشارة واحدة: sign (معرّف الحركة في avatar.js) + label (اللي بيتكتب) + words (الكلمات اللي بتشغلها).
// عشان تضيف إشارة جديدة: سطر هنا + حركة في avatar.js، وبس.

export const DICTIONARY = [
  // --- جمل كاملة (بتتطابق الأول، من غير تقسيم لكلمات) ---
  { sign: 'hello', kind: 'phrase', label: 'أهلاً', words: ['اهلا', 'أهلا', 'مرحبا', 'السلام عليكم', 'هلا', 'هاي', 'ازيكم', 'صباح الخير', 'مساء الخير'] },
  { sign: 'howareyou', kind: 'phrase', label: 'إزيك؟', words: ['ازيك', 'إزيك', 'عاملة ايه', 'عامل ايه', 'اخبارك', 'ايه الاخبار', 'ازاي حالك'] },
  { sign: 'thanks', kind: 'phrase', label: 'شكرًا', words: ['شكرا', 'متشكر', 'متشكرة', 'شكرا جزيلا', 'تسلم', 'تسلمي'] },
  { sign: 'sorry', kind: 'phrase', label: 'آسف', words: ['اسف', 'آسف', 'انا اسف', 'معلش', 'اسفة'] },
  { sign: 'yes', kind: 'phrase', label: 'أيوه', words: ['ايوه', 'أيوه', 'ايوة', 'تمام', 'ماشي', 'اكيد', 'صح', 'نعم'] },
  { sign: 'no', kind: 'phrase', label: 'لأ', words: ['لا', 'لأ', 'مش موافق', 'مرفوض'] },
  { sign: 'help', kind: 'phrase', label: 'محتاج مساعدة', words: ['محتاج مساعده', 'محتاجة مساعده', 'مساعده', 'ساعدني', 'ساعدوني', 'محتاج مساعدة'] },
  { sign: 'wait', kind: 'phrase', label: 'استنى لحظة', words: ['استني', 'استنى', 'لحظه', 'ثانيه', 'ممكن تستنى', 'استناني'] },
  { sign: 'deaf', kind: 'phrase', label: 'أنا أصم', words: ['انا اصم', 'أنا أصم', 'اصم', 'مش سامع', 'مش سامعه', 'انا اطرش'] },
  { sign: 'bye', kind: 'phrase', label: 'مع السلامة', words: ['مع السلامه', 'باي', 'سلام', 'الى اللقاء', 'اشوفك بعدين'] },

  // --- كلمات مفردة (بتتطابق كلمة كلمة جوه الجملة) ---
  { sign: 'ana', kind: 'word', label: 'أنا', words: ['انا', 'أنا', 'انى', 'اني'] },
  { sign: 'anta', kind: 'word', label: 'أنت', words: ['انت', 'أنت', 'انتي', 'انتم'] },
  { sign: 'eh', kind: 'word', label: 'إيه؟', words: ['ايه', 'إيه', 'ماذا', 'ايش'] },
  { sign: 'fein', kind: 'word', label: 'فين؟', words: ['فين', 'وين', 'اين'] },
  { sign: 'ayez', kind: 'word', label: 'عايز', words: ['عايز', 'عايزة', 'عاوز', 'محتاج', 'محتاجة', 'اريد'] },
  { sign: 'mesh', kind: 'word', label: 'مش', words: ['مش', 'ليس', 'مش عايز', 'لا'] },
  { sign: 'kwayes', kind: 'word', label: 'كويس', words: ['كويس', 'كويسة', 'منيح', 'جيد', 'حلو'] },
  { sign: 'hader', kind: 'word', label: 'حاضر', words: ['حاضر', 'حاضرة', 'اوك', 'ok'] },
  { sign: 'momken', kind: 'word', label: 'ممكن', words: ['ممكن', 'سمحت', 'من فضلك', 'ياريت'] },
  { sign: 'esm', kind: 'word', label: 'اسم', words: ['اسم', 'اسمي', 'اسمك', 'اسامي'] },
  { sign: 'moya', kind: 'word', label: 'مياه', words: ['مياه', 'ميه', 'ماء', 'مياه'] },
  { sign: 'akl', kind: 'word', label: 'أكل', words: ['اكل', 'أكل', 'طعام', 'ياكل'] },
  { sign: 'shoghl', kind: 'word', label: 'شغل', words: ['شغل', 'شغلي', 'شغلانة', 'وظيفة'] },
  { sign: 'wa2t', kind: 'word', label: 'وقت', words: ['وقت', 'الساعة', 'معاد', 'ميعاد'] },
  { sign: 'kbeer', kind: 'word', label: 'كبير', words: ['كبير', 'كبيرة', 'عظيم'] },
  { sign: 'soghayar', kind: 'word', label: 'صغير', words: ['صغير', 'صغيرة', 'شوية'] },
  { sign: 'felous', kind: 'word', label: 'فلوس', words: ['فلوس', 'مصاري', 'سعر', 'بكام'] },
  { sign: 'doctor', kind: 'word', label: 'دكتور', words: ['دكتور', 'دكتورة', 'طبيب', 'مستشفى'] },
  { sign: 'beit', kind: 'word', label: 'بيت', words: ['بيت', 'البيت', 'منزل', 'بيتي'] },
  { sign: 'shwaya', kind: 'word', label: 'شوية', words: ['شويه', 'قليل', 'بسيط'] },
  { sign: 'naharda', kind: 'word', label: 'النهاردة', words: ['النهاردة', 'النهارده', 'اليوم'] },
  { sign: 'bokra', kind: 'word', label: 'بكرة', words: ['بكرة', 'بكره', 'غدا'] },
  // --- كلمات الخدمة والمواصلات والسوق والعيادة (الدفعة التانية) ---
  { sign: 'kam', kind: 'word', label: 'كام؟', words: ['كام', 'بكام', 'كم'] },
  { sign: 'ghali', kind: 'word', label: 'غالي', words: ['غالي', 'غالية', 'غالى'] },
  { sign: 'rekhis', kind: 'word', label: 'رخيص', words: ['رخيص', 'رخيصة', 'ارخص'] },
  { sign: 'fattora', kind: 'word', label: 'فاتورة', words: ['فاتورة', 'فاتوره', 'حساب', 'الحساب'] },
  { sign: 'kart', kind: 'word', label: 'كارت', words: ['كارت', 'كرت', 'بطاقة', 'بطاقه'] },
  { sign: 'shenta', kind: 'word', label: 'شنطة', words: ['شنطة', 'شنطه', 'حقيبة'] },
  { sign: 'khod', kind: 'word', label: 'خد', words: ['خد', 'خود', 'اتفضل'] },
  { sign: 'hat', kind: 'word', label: 'هات', words: ['هات', 'عطيني', 'اديني'] },
  { sign: 'metro', kind: 'word', label: 'مترو', words: ['مترو', 'المترو', 'مترو الانفاق'] },
  { sign: 'mahatta', kind: 'word', label: 'محطة', words: ['محطة', 'محطه', 'موقف'] },
  { sign: 'share3', kind: 'word', label: 'شارع', words: ['شارع', 'الشارع'] },
  { sign: 'yemin', kind: 'word', label: 'يمين', words: ['يمين', 'على اليمين', 'يمن'] },
  { sign: 'shemal', kind: 'word', label: 'شمال', words: ['شمال', 'على الشمال', 'شمالك'] },
  { sign: 'taht', kind: 'word', label: 'تحت', words: ['تحت', 'تحتي'] },
  { sign: 'fo2', kind: 'word', label: 'فوق', words: ['فوق', 'فوقي'] },
  { sign: 'hena', kind: 'word', label: 'هنا', words: ['هنا', 'هنا'] },
  { sign: 'hnak', kind: 'word', label: 'هناك', words: ['هناك', 'هناك'] },
  { sign: 'emta', kind: 'word', label: 'امتى؟', words: ['امتي', 'امتى', 'متي'] },
  { sign: 'leh', kind: 'word', label: 'ليه؟', words: ['ليه', 'لماذا'] },
  { sign: 'ezay', kind: 'word', label: 'إزاي؟', words: ['ازاي', 'إزاي', 'كيف'] },
  { sign: 'mostashfa', kind: 'word', label: 'مستشفى', words: ['مستشفي', 'مستشفى', 'عيادة', 'عياده'] },
  { sign: 'dawa', kind: 'word', label: 'دوا', words: ['دوا', 'دواء', 'علاج'] },
  { sign: 'waga3', kind: 'word', label: 'وجع', words: ['وجع', 'الم', 'ألم', 'بتوجعني'] },
  { sign: 'sokhona', kind: 'word', label: 'حرارة', words: ['حرارة', 'حراره', 'سخونة', 'سخونه'] },
  { sign: 'matar', kind: 'word', label: 'مطار', words: ['مطار', 'المطار'] },
  { sign: 'taxi', kind: 'word', label: 'تاكسي', words: ['تاكسي', 'تاكسى', 'اوبر', 'أوبر'] },
  { sign: 'otobis', kind: 'word', label: 'أتوبيس', words: ['اتوبيس', 'أتوبيس', 'باص', 'ميكروباص'] },
  { sign: 'tazkara', kind: 'word', label: 'تذكرة', words: ['تذكرة', 'تذكره', 'تيكت'] },
  { sign: 'bab', kind: 'word', label: 'باب', words: ['باب', 'الباب'] },
  { sign: 'dor', kind: 'word', label: 'دور', words: ['دور', 'الدور', 'طابق'] },
  { sign: 'shay', kind: 'word', label: 'شاي', words: ['شاي', 'شاى', 'شيشة'] },
  { sign: 'ahwa', kind: 'word', label: 'قهوة', words: ['قهوة', 'قهوه', 'نسكافيه'] },
  { sign: 'aish', kind: 'word', label: 'عيش', words: ['عيش', 'خبز', 'رغيف'] },
  { sign: 'hammam', kind: 'word', label: 'حمام', words: ['حمام', 'تواليت', 'دورة مياه'] },
  { sign: 'telefon', kind: 'word', label: 'تليفون', words: ['تليفون', 'موبايل', 'تلفون'] },
  { sign: 'sa3a', kind: 'word', label: 'ساعة', words: ['ساعة', 'ساعه', 'ساعات'] },
  { sign: 'kteer', kind: 'word', label: 'كتير', words: ['كتير', 'كثير', 'اووي'] },
  { sign: 'sahel', kind: 'word', label: 'سهل', words: ['سهل', 'سهلة', 'بسيطة'] },
  { sign: 'sa3b', kind: 'word', label: 'صعب', words: ['صعب', 'صعبة', 'مش سهل'] },
];

/** توحيد النص العربي قبل المطابقة: نشيل التشكيل ونوحّد الحروف. */
export function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[إأآٱا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PHRASES = DICTIONARY.filter((e) => e.kind === 'phrase')
  .map((e) => ({ entry: e, aliases: e.words.map(normalize).filter(Boolean).sort((a, b) => b.length - a.length) }))
  .sort((a, b) => b.aliases[0].length - a.aliases[0].length);

const WORD_INDEX = new Map();
for (const entry of DICTIONARY) {
  for (const w of entry.words) {
    const key = normalize(w);
    if (key && !key.includes(' ') && !WORD_INDEX.has(key)) WORD_INDEX.set(key, entry);
  }
}

/**
 * أول جملة كاملة موجودة في الكلام (مطابقة بكلمة كاملة، عشان "لا" ما تتطابقش جوه "سلام").
 * الجملة بتتاخد بس لو هي كل الكلام أو معظمه، عشان كلمة واحدة ما تسرقش جملة طويلة.
 */
export function matchPhrase(text) {
  const norm = normalize(text);
  const padded = ` ${norm} `;
  if (padded.trim().length < 2) return null;
  const total = norm.split(' ').filter(Boolean).length || 1;
  for (const { entry, aliases } of PHRASES) {
    for (const alias of aliases) {
      if (!padded.includes(` ${alias} `)) continue;
      const cover = alias.split(' ').length / total;
      if (cover >= 0.6) return entry;
    }
  }
  return null;
}

const PREFIXES = ['وال', 'بال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل'];

/** كلمة واحدة → إشارتها، أو null لو مش في القاموس. بيشيل "ال" و"و" الزيادة. */
export function matchWord(token) {
  const key = normalize(token);
  if (!key) return null;
  const direct = WORD_INDEX.get(key);
  if (direct) return direct;
  for (const pre of PREFIXES) {
    if (key.length > pre.length + 1 && key.startsWith(pre)) {
      const hit = WORD_INDEX.get(key.slice(pre.length));
      if (hit) return hit;
    }
  }
  return null;
}

/**
 * خطة الإشارة لجملة: الجملة الكاملة لو موجودة، وإلا كلمة كلمة بترتيب الكلام.
 * ترتيب الكلام زي ما هو — مش قواعد لغة إشارة.
 */
export function planFor(text) {
  const phrase = matchPhrase(text);
  if (phrase) return { phrase, items: [{ sign: phrase.sign, label: phrase.label }], words: [], unknown: [] };
  const tokens = normalize(text).split(' ').filter(Boolean);
  const items = [];
  const words = [];
  const unknown = [];
  for (const token of tokens) {
    const entry = matchWord(token);
    if (entry) {
      if (items.length && items[items.length - 1].sign === entry.sign) continue;
      items.push({ sign: entry.sign, label: entry.label, token });
      words.push(token);
    } else {
      unknown.push(token);
    }
  }
  return { phrase: null, items, words, unknown };
}
