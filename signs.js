// الجمل اللي الأفاتار بيعرف يشيرها. القايمة دي ثابتة ومحدودة بقصد.

export const SIGNS = [
  {
    id: 'hello',
    label: 'أهلاً',
    aliases: ['اهلا', 'أهلا', 'مرحبا', 'السلام عليكم', 'هلا', 'هاي', 'ازيكم'],
  },
  {
    id: 'howareyou',
    label: 'إزيك؟',
    aliases: ['ازيك', 'إزيك', 'عاملة ايه', 'عامل ايه', 'اخبارك', 'ايه الاخبار', 'ازاي حالك'],
  },
  {
    id: 'thanks',
    label: 'شكرًا',
    aliases: ['شكرا', 'متشكر', 'متشكرة', 'شكرا جزيلا', 'تسلم', 'تسلمي'],
  },
  {
    id: 'sorry',
    label: 'آسف',
    aliases: ['اسف', 'آسف', 'انا اسف', 'معلش', 'اسفة'],
  },
  {
    id: 'yes',
    label: 'أيوه',
    aliases: ['ايوه', 'أيوه', 'ايوة', 'تمام', 'ماشي', 'اكيد', 'صح', 'نعم'],
  },
  {
    id: 'no',
    label: 'لأ',
    aliases: ['لا', 'لأ', 'مش موافق', 'مرفوض'],
  },
  {
    id: 'help',
    label: 'محتاج مساعدة',
    aliases: ['محتاج مساعده', 'محتاجة مساعده', 'مساعده', 'ساعدني', 'ساعدوني', 'محتاج مساعدة'],
  },
  {
    id: 'wait',
    label: 'استنى لحظة',
    aliases: ['استني', 'استنى', 'لحظه', 'ثانيه', 'ممكن تستنى', 'استناني'],
  },
  {
    id: 'deaf',
    label: 'أنا أصم',
    aliases: ['انا اصم', 'أنا أصم', 'اصم', 'مش سامع', 'مش سامعه', 'انا اطرش'],
  },
  {
    id: 'bye',
    label: 'مع السلامة',
    aliases: ['مع السلامه', 'باي', 'سلام', 'الى اللقاء', 'اشوفك بعدين'],
  },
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

const INDEX = SIGNS.map((sign) => ({
  sign,
  aliases: sign.aliases
    .map(normalize)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length),
})).sort((a, b) => b.aliases[0].length - a.aliases[0].length);

/**
 * بيدور على أول جملة في القايمة موجودة في الكلام.
 * المطابقة بكلمة كاملة، عشان "لا" ما تتطابقش جوه "سلام".
 */
export function matchPhrase(text) {
  const padded = ` ${normalize(text)} `;
  if (padded.trim().length < 2) return null;
  for (const entry of INDEX) {
    for (const alias of entry.aliases) {
      if (padded.includes(` ${alias} `)) return entry.sign;
    }
  }
  return null;
}
