// تواصل — الشخصية: رسم SVG ثنائي الأبعاد (شعر أسود بقصة بوب وغرة مايلة، بشرة مصرية دافية، جاكيت جينز فوق تي شيرت أبيض،
// بنطلون غامق، سنيكرز أبيض). نفس الواجهة اللي app.js بيستخدمها:
// ANIMATIONS + animationDuration + createAvatar(el). مفيش أي ملف موديل خارجي.

const SKIN = '#d79a6b';
const SKIN_DARK = '#b8794c';
const HAIR = '#211b18';
const HAIR_LIGHT = '#3b302c';
const HAIR_DARK = '#100d0c';
const JEANS = '#2b3a55';
const JEANS_LIGHT = '#3a4d6d';
const SHOE = '#f8fafc';
const SOLE = '#d9e2ee';

/* ------------------------------------------------------------------ */
/* الوضعية الأساسية                                                    */
/* ------------------------------------------------------------------ */

const BASE = {
  lu: 16, lf: -12, lh: -5, // دراع شمال الشاشة: كتف / كوع / رسغ
  ru: 16, rf: -12, rh: -5, // دراع يمين الشاشة
  head: 0, nod: 0, lean: 0,
  lHand: 'open', rHand: 'open',
  brow: 0,
};

const pose = (over) => ({ ...BASE, ...over });
const A = (...frames) => frames.map(([over, dur]) => ({ to: pose(over), dur }));
// حركة قصيرة: نروح للوضع، نستنى شوية، نرجع
const single = (over, hold = 420) => A([over, 340], [over, hold], [{}, 320]);
// حركة متكررة: بين وضعين
const twice = (a, b) => A([a, 300], [b, 220], [a, 220], [b, 220], [{}, 300]);

/* ------------------------------------------------------------------ */
/* الحركات: كل إشارة = شوية لقطات، كل لقطة ليها مدة                       */
/* ------------------------------------------------------------------ */

export const ANIMATIONS = {
  // أهلاً: إيد مرفوعة بتلوّح
  hello: A(
    [{ ru: 148, rf: -22, rh: -10, rHand: 'open', head: -3 }, 380],
    [{ ru: 150, rf: -26, rh: -22, rHand: 'open', head: -4 }, 200],
    [{ ru: 146, rf: -16, rh: 14, rHand: 'open', head: -2 }, 200],
    [{ ru: 150, rf: -26, rh: -22, rHand: 'open', head: -4 }, 200],
    [{ ru: 146, rf: -16, rh: 14, rHand: 'open', head: -2 }, 200],
    [{}, 380]
  ),

  // إزيك؟: الإيدين مفتوحين قدام والراس مايلة
  howareyou: A(
    [{ lu: 96, lf: -54, ru: 96, rf: -54, head: 6, brow: 1 }, 420],
    [{ lu: 104, lf: -62, ru: 104, rf: -62, head: 8, brow: 1 }, 300],
    [{ lu: 96, lf: -54, ru: 96, rf: -54, head: 6, brow: 1 }, 300],
    [{}, 400]
  ),

  // شكرًا: الإيد من الذقن لقدام
  thanks: A(
    [{ ru: 34, rf: -96, rh: 6, rHand: 'flat', head: 5 }, 400],
    [{ ru: 52, rf: -74, rh: 10, rHand: 'flat', head: 9, lean: 2 }, 340],
    [{ ru: 46, rf: -80, rh: 8, rHand: 'flat', head: 6, lean: 1 }, 300],
    [{}, 380]
  ),

  // آسف: قبضة على الصدر بتلف
  sorry: A(
    [{ ru: 46, rf: -104, rh: 0, rHand: 'fist', head: 9 }, 380],
    [{ ru: 40, rf: -98, rh: 12, rHand: 'fist', head: 10 }, 220],
    [{ ru: 50, rf: -110, rh: -10, rHand: 'fist', head: 10 }, 220],
    [{ ru: 42, rf: -100, rh: 10, rHand: 'fist', head: 10 }, 220],
    [{}, 380]
  ),

  // أيوه: قبضة بتوافق مع الراس
  yes: A(
    [{ ru: 30, rf: -84, rHand: 'fist', head: 0 }, 340],
    [{ ru: 32, rf: -78, rHand: 'fist', nod: 7, head: 2 }, 200],
    [{ ru: 30, rf: -84, rHand: 'fist', head: 0 }, 200],
    [{ ru: 32, rf: -78, rHand: 'fist', nod: 7, head: 2 }, 200],
    [{}, 360]
  ),

  // لأ: صباع السبابة بيتحرك يمين وشمال
  no: A(
    [{ ru: 58, rf: -62, rh: -16, rHand: 'point', head: -2 }, 320],
    [{ ru: 58, rf: -62, rh: 18, rHand: 'point', head: 2 }, 200],
    [{ ru: 58, rf: -62, rh: -16, rHand: 'point', head: -2 }, 200],
    [{ ru: 58, rf: -62, rh: 18, rHand: 'point', head: 2 }, 200],
    [{}, 340]
  ),

  // محتاج مساعدة: إيد مفتوحة بتترفع على إيد تانية
  help: A(
    [{ lu: 24, lf: -70, lHand: 'flat', ru: 44, rf: -78, rHand: 'fist', head: 4 }, 400],
    [{ lu: 26, lf: -76, lHand: 'flat', ru: 40, rf: -70, rHand: 'fist', nod: 5, head: 5 }, 260],
    [{ lu: 24, lf: -70, lHand: 'flat', ru: 44, rf: -78, rHand: 'fist', head: 4 }, 260],
    [{}, 380]
  ),

  // استنى: كف مفتوح لقدام بيدفع الهوا
  wait: A(
    [{ ru: 76, rf: -66, rh: 0, rHand: 'flat', head: 2 }, 340],
    [{ ru: 80, rf: -58, rh: 0, rHand: 'flat', head: 3 }, 260],
    [{ ru: 76, rf: -66, rh: 0, rHand: 'flat', head: 2 }, 260],
    [{}, 340]
  ),

  // أنا أصم: صباع على الودن وبعدين على البق
  deaf: A(
    [{ ru: 96, rf: -104, rh: -8, rHand: 'point', head: -3 }, 420],
    [{ ru: 40, rf: -96, rh: 4, rHand: 'point', head: 4 }, 420],
    [{ ru: 96, rf: -104, rh: -8, rHand: 'point', head: -3 }, 380],
    [{}, 400]
  ),

  // مع السلامة: إيد بتلوّح برة
  bye: A(
    [{ ru: 132, rf: -30, rh: -16, rHand: 'open', head: -3 }, 340],
    [{ ru: 138, rf: -24, rh: 18, rHand: 'open', head: -4 }, 220],
    [{ ru: 132, rf: -30, rh: -16, rHand: 'open', head: -3 }, 220],
    [{ ru: 138, rf: -24, rh: 18, rHand: 'open', head: -4 }, 220],
    [{}, 360]
  ),

  // أنا: صباع على الصدر
  ana: A(
    [{ ru: 34, rf: -96, rh: 0, rHand: 'point', head: 3 }, 340],
    [{ ru: 30, rf: -92, rh: 0, rHand: 'point', nod: 4, head: 4 }, 260],
    [{ ru: 34, rf: -96, rh: 0, rHand: 'point', head: 3 }, 260],
    [{}, 320]
  ),

  // أنت: صباع لقدام
  anta: A(
    [{ ru: 84, rf: -46, rh: 0, rHand: 'point', head: 2 }, 360],
    [{ ru: 88, rf: -40, rh: 0, rHand: 'point', head: 3 }, 240],
    [{ ru: 84, rf: -46, rh: 0, rHand: 'point', head: 2 }, 240],
    [{}, 320]
  ),

  // إيه؟: الإيدين مفتوحين لفوق والراس مايلة
  eh: A(
    [{ lu: 74, lf: -74, ru: 74, rf: -74, lHand: 'open', rHand: 'open', head: -5, brow: 1 }, 360],
    [{ lu: 80, lf: -80, ru: 80, rf: -80, lHand: 'open', rHand: 'open', head: -6, brow: 1 }, 260],
    [{}, 340]
  ),

  // فين؟: إيد مفتوحة بتلف حوالين والراس مايلة
  fein: A(
    [{ ru: 74, rf: -70, rh: -14, rHand: 'open', head: -6, brow: 1 }, 340],
    [{ ru: 70, rf: -64, rh: 14, rHand: 'open', head: 4, brow: 1 }, 280],
    [{ ru: 74, rf: -70, rh: -14, rHand: 'open', head: -6, brow: 1 }, 280],
    [{}, 340]
  ),

  // عايز: كف مفتوح بيتسحب ناحية الجسم
  ayez: A(
    [{ ru: 78, rf: -52, rh: 0, rHand: 'open', head: 2 }, 340],
    [{ ru: 46, rf: -84, rh: 0, rHand: 'open', head: 4 }, 300],
    [{ ru: 78, rf: -52, rh: 0, rHand: 'open', head: 2 }, 280],
    [{}, 320]
  ),

  // مش: كف لقدام والراس بتهز
  mesh: A(
    [{ lu: 66, lf: -60, lHand: 'flat', ru: 66, rf: -60, rHand: 'flat', head: -4 }, 320],
    [{ lu: 66, lf: -60, lHand: 'flat', ru: 66, rf: -60, rHand: 'flat', head: 4 }, 220],
    [{ lu: 66, lf: -60, lHand: 'flat', ru: 66, rf: -60, rHand: 'flat', head: -4 }, 220],
    [{}, 320]
  ),

  // كويس: إبهام لفوق
  kwayes: A(
    [{ ru: 40, rf: -92, rh: 0, rHand: 'thumb', head: 2 }, 340],
    [{ ru: 42, rf: -96, rh: 0, rHand: 'thumb', head: 3, brow: 1 }, 260],
    [{}, 320]
  ),

  // حاضر: كف على الجبهة
  hader: A(
    [{ ru: 22, rf: -108, rh: 0, rHand: 'flat', head: 3 }, 340],
    [{ ru: 24, rf: -112, rh: 0, rHand: 'flat', head: 4 }, 240],
    [{ ru: 22, rf: -108, rh: 0, rHand: 'flat', head: 3 }, 240],
    [{}, 320]
  ),

  // ممكن: الكفين مع بعض لقدام
  momken: A(
    [{ lu: 56, lf: -66, lHand: 'flat', ru: 56, rf: -66, rHand: 'flat', head: 4 }, 360],
    [{ lu: 62, lf: -74, lHand: 'flat', ru: 62, rf: -74, rHand: 'flat', head: 5 }, 260],
    [{}, 340]
  ),

  // اسم: كف على الصدر بيدوس مرتين
  esm: A(
    [{ ru: 38, rf: -94, rh: 0, rHand: 'flat', head: 3 }, 320],
    [{ ru: 34, rf: -90, rh: 0, rHand: 'flat', nod: 4, head: 4 }, 220],
    [{ ru: 38, rf: -94, rh: 0, rHand: 'flat', head: 3 }, 220],
    [{}, 320]
  ),

  // مياه: إيد على البق كإنها بتشرب
  moya: A(
    [{ ru: 30, rf: -102, rh: -6, rHand: 'pinch', head: 5 }, 380],
    [{ ru: 34, rf: -96, rh: -4, rHand: 'pinch', head: 8 }, 300],
    [{ ru: 30, rf: -102, rh: -6, rHand: 'pinch', head: 5 }, 280],
    [{}, 320]
  ),

  // أكل: صوابع على البق
  akl: A(
    [{ ru: 26, rf: -100, rh: 0, rHand: 'pinch', head: 4 }, 340],
    [{ ru: 30, rf: -94, rh: 0, rHand: 'pinch', head: 6 }, 240],
    [{ ru: 26, rf: -100, rh: 0, rHand: 'pinch', head: 4 }, 240],
    [{}, 320]
  ),

  // شغل: قبضة بتخبط على قبضة
  shoghl: A(
    [{ lu: 40, lf: -84, lHand: 'fist', ru: 40, rf: -84, rHand: 'fist', head: 3 }, 340],
    [{ lu: 42, lf: -88, lHand: 'fist', ru: 38, rf: -80, rHand: 'fist', nod: 4, head: 4 }, 220],
    [{ lu: 40, lf: -84, lHand: 'fist', ru: 40, rf: -84, rHand: 'fist', head: 3 }, 220],
    [{}, 320]
  ),

  // وقت: صباع بيدوس على الرسغ
  wa2t: A(
    [{ lu: 44, lf: -88, lHand: 'flat', ru: 52, rf: -78, rHand: 'point', head: 3 }, 340],
    [{ lu: 44, lf: -88, lHand: 'flat', ru: 50, rf: -72, rHand: 'point', nod: 3, head: 4 }, 220],
    [{ lu: 44, lf: -88, lHand: 'flat', ru: 52, rf: -78, rHand: 'point', head: 3 }, 220],
    [{}, 320]
  ),

  // كبير: الإيدين بيتفتحوا بعيد
  kbeer: A(
    [{ lu: 60, lf: -50, lHand: 'flat', ru: 60, rf: -50, rHand: 'flat', head: 0 }, 340],
    [{ lu: 116, lf: -16, lHand: 'flat', ru: 116, rf: -16, rHand: 'flat', head: 2, brow: 1 }, 340],
    [{ lu: 60, lf: -50, lHand: 'flat', ru: 60, rf: -50, rHand: 'flat', head: 0 }, 280],
    [{}, 320]
  ),

  // صغير: الإيدين قريبين من بعض
  soghayar: A(
    [{ lu: 88, lf: -40, lHand: 'flat', ru: 88, rf: -40, rHand: 'flat', head: 2 }, 340],
    [{ lu: 70, lf: -62, lHand: 'flat', ru: 70, rf: -62, rHand: 'flat', head: 3 }, 300],
    [{ lu: 88, lf: -40, lHand: 'flat', ru: 88, rf: -40, rHand: 'flat', head: 2 }, 280],
    [{}, 320]
  ),

  // فلوس: الإبهام والسبابة بيفركوا
  felous: A(
    [{ ru: 46, rf: -88, rh: 0, rHand: 'pinch', head: 2 }, 340],
    [{ ru: 48, rf: -92, rh: 8, rHand: 'pinch', head: 3 }, 220],
    [{ ru: 46, rf: -88, rh: -6, rHand: 'pinch', head: 2 }, 220],
    [{}, 320]
  ),

  // دكتور: صبعين على الرسغ (نبض)
  doctor: A(
    [{ lu: 44, lf: -88, lHand: 'flat', ru: 52, rf: -80, rHand: 'point', head: 3 }, 360],
    [{ lu: 44, lf: -88, lHand: 'flat', ru: 50, rf: -74, rHand: 'point', head: 4 }, 260],
    [{}, 340]
  ),

  // بيت: الإيدين بيعملوا سقف
  beit: A(
    [{ lu: 112, lf: -96, lHand: 'flat', ru: 112, rf: -96, rHand: 'flat', head: 4 }, 380],
    [{ lu: 118, lf: -104, lHand: 'flat', ru: 118, rf: -104, rHand: 'flat', head: 5 }, 280],
    [{}, 340]
  ),

  // شوية: صباعين قريبين
  shwaya: A(
    [{ ru: 46, rf: -84, rh: 0, rHand: 'pinch', head: 2 }, 320],
    [{ ru: 50, rf: -90, rh: 0, rHand: 'pinch', head: 3 }, 240],
    [{}, 300]
  ),

  // النهاردة: صباع بينزل على الأرض
  naharda: A(
    [{ ru: 92, rf: -34, rh: 0, rHand: 'point', head: 5 }, 340],
    [{ ru: 98, rf: -26, rh: 0, rHand: 'point', nod: 5, head: 6 }, 260],
    [{}, 320]
  ),

  // بكرة: صباع بيروح لفوق وورا الكتف
  bokra: A(
    [{ ru: 46, rf: -92, rh: 0, rHand: 'point', head: 0 }, 340],
    [{ ru: 92, rf: -108, rh: 0, rHand: 'point', head: -3 }, 300],
    [{}, 320]
  ),

  // ===== الدفعة التانية: كلام الخدمة والمواصلات والسوق والعيادة =====
  kam: twice({ ru: 70, rf: -56, rh: -10, rHand: 'pinch', brow: 1, head: -3 }, { ru: 72, rf: -60, rh: 10, rHand: 'pinch', brow: 1, head: -2 }),
  ghali: twice({ ru: 78, rf: -64, rHand: 'flat', head: -4, brow: 1 }, { ru: 84, rf: -70, rHand: 'flat', head: -6, brow: 1 }),
  rekhis: single({ ru: 56, rf: -40, rHand: 'flat', head: 4 }),
  fattora: twice({ lu: 52, lf: -72, lHand: 'flat', ru: 48, rf: -78, rHand: 'flat', head: 3 }, { lu: 52, lf: -72, lHand: 'flat', ru: 44, rf: -70, rHand: 'flat', head: 3 }),
  kart: single({ lu: 56, lf: -64, lHand: 'pinch', ru: 56, rf: -64, rHand: 'pinch', head: 2 }),
  shenta: twice({ ru: 34, rf: -46, rHand: 'fist', head: 2 }, { ru: 44, rf: -58, rHand: 'fist', head: 2 }),
  khod: A([{ ru: 80, rf: -52, rHand: 'open', head: 2 }, 320], [{ ru: 44, rf: -86, rHand: 'open', head: 3 }, 340], [{}, 300]),
  hat: A([{ ru: 46, rf: -80, rHand: 'open', head: 2 }, 320], [{ ru: 72, rf: -56, rHand: 'open', head: 2 }, 300], [{}, 300]),
  metro: twice({ lu: 44, lf: -70, lHand: 'fist', ru: 40, rf: -64, rHand: 'fist', head: 4 }, { lu: 46, lf: -74, lHand: 'fist', ru: 42, rf: -68, rHand: 'fist', head: 5 }),
  mahatta: single({ ru: 84, rf: -30, rHand: 'flat', head: 5 }),
  share3: single({ lu: 64, lf: -58, lHand: 'flat', ru: 64, rf: -58, rHand: 'flat', head: 2 }),
  yemin: single({ ru: 96, rf: -6, rHand: 'point', head: 3 }),
  shemal: single({ lu: 96, lf: -6, lHand: 'point', head: -3 }),
  taht: single({ ru: 26, rf: -40, rHand: 'point', nod: 6, head: 6 }),
  fo2: single({ ru: 30, rf: -120, rHand: 'point', head: -4 }),
  hena: twice({ ru: 60, rf: -40, rHand: 'point', nod: 5, head: 6 }, { ru: 64, rf: -44, rHand: 'point', nod: 6, head: 7 }),
  hnak: single({ ru: 88, rf: -24, rHand: 'point', head: -3 }),
  emta: twice({ lu: 44, lf: -88, lHand: 'flat', ru: 52, rf: -78, rHand: 'point', brow: 1, head: -4 }, { lu: 44, lf: -88, lHand: 'flat', ru: 50, rf: -70, rHand: 'point', brow: 1, head: -2 }),
  leh: single({ ru: 66, rf: -70, rHand: 'open', head: -5, brow: 1 }),
  ezay: twice({ lu: 70, lf: -64, lHand: 'open', ru: 70, rf: -64, rHand: 'open', head: -3, brow: 1 }, { lu: 64, lf: -58, lHand: 'open', ru: 64, rf: -58, rHand: 'open', head: 3, brow: 1 }),
  mostashfa: twice({ ru: 44, rf: -92, rHand: 'point', head: 4 }, { ru: 44, rf: -80, rHand: 'point', head: 4 }),
  dawa: twice({ ru: 28, rf: -100, rHand: 'pinch', head: 5 }, { ru: 30, rf: -96, rHand: 'pinch', head: 6 }),
  waga3: twice({ ru: 36, rf: -84, rHand: 'fist', head: 7 }, { ru: 34, rf: -78, rHand: 'fist', head: 9 }),
  sokhona: single({ ru: 20, rf: -112, rHand: 'flat', head: 6 }),
  matar: A([{ ru: 52, rf: -88, rHand: 'flat', head: -4 }, 340], [{ ru: 72, rf: -70, rHand: 'flat', head: -6 }, 320], [{}, 320]),
  taxi: twice({ ru: 110, rf: -20, rHand: 'flat', head: 0 }, { ru: 114, rf: -14, rHand: 'flat', head: 1 }),
  otobis: single({ lu: 52, lf: -76, lHand: 'fist', ru: 52, rf: -76, rHand: 'fist', head: 2 }),
  tazkara: twice({ ru: 50, rf: -74, rHand: 'pinch', head: 3 }, { ru: 44, rf: -64, rHand: 'pinch', head: 3 }),
  bab: A([{ ru: 54, rf: -64, rHand: 'flat', head: 2 }, 320], [{ ru: 76, rf: -46, rHand: 'flat', head: 2 }, 340], [{}, 300]),
  dor: twice({ ru: 40, rf: -108, rHand: 'point', head: -3 }, { ru: 44, rf: -112, rHand: 'point', head: -4 }),
  shay: twice({ ru: 30, rf: -98, rHand: 'pinch', head: 4 }, { ru: 32, rf: -92, rHand: 'pinch', head: 5 }),
  ahwa: twice({ ru: 40, rf: -78, rHand: 'fist', head: 3 }, { ru: 44, rf: -84, rHand: 'fist', head: 3 }),
  aish: twice({ lu: 50, lf: -70, lHand: 'flat', ru: 48, rf: -66, rHand: 'flat', head: 3 }, { lu: 46, lf: -64, lHand: 'flat', ru: 52, rf: -72, rHand: 'flat', head: 3 }),
  hammam: twice({ ru: 60, rf: -56, rh: 16, rHand: 'open', head: 2 }, { ru: 60, rf: -56, rh: -16, rHand: 'open', head: 2 }),
  telefon: single({ ru: 96, rf: -100, rHand: 'thumb', head: 0 }),
  sa3a: twice({ lu: 44, lf: -88, lHand: 'flat', ru: 54, rf: -74, rHand: 'point', head: 3 }, { lu: 44, lf: -88, lHand: 'flat', ru: 52, rf: -68, rHand: 'point', head: 4 }),
  kteer: A([{ lu: 60, lf: -60, lHand: 'open', ru: 60, rf: -60, rHand: 'open', head: 0 }, 320], [{ lu: 96, lf: -24, lHand: 'open', ru: 96, rf: -24, rHand: 'open', head: -2, brow: 1 }, 340], [{}, 300]),
  sahel: single({ ru: 70, rf: -52, rHand: 'flat', head: 2 }),
  sa3b: twice({ ru: 34, rf: -96, rHand: 'fist', head: 6 }, { ru: 36, rf: -90, rHand: 'fist', head: 7 }),
};


/** إجمالي مدة الحركة بالميلي ثانية. */
export function animationDuration(id) {
  const frames = ANIMATIONS[id];
  if (!frames) return 900;
  return frames.reduce((sum, f) => sum + (f.dur || 300), 0);
}

/* ------------------------------------------------------------------ */
/* الرسم                                                              */
/* ------------------------------------------------------------------ */

function handMarkup(side) {
  return `
    <g data-part="hand-${side}" transform="translate(0,36) rotate(0)">
      <circle cx="0" cy="0" r="8.8" fill="${SKIN}"/>
      <rect x="-9.5" y="-5" width="19" height="23" rx="8.5" fill="${SKIN}"/>
      <g class="f-open">
        <rect x="-9" y="12" width="4.6" height="14" rx="2.3" fill="${SKIN}"/>
        <rect x="-4" y="14" width="4.6" height="15" rx="2.3" fill="${SKIN}"/>
        <rect x="1.2" y="14" width="4.6" height="14" rx="2.3" fill="${SKIN}"/>
        <rect x="6" y="12" width="4.2" height="12" rx="2.1" fill="${SKIN}"/>
        <rect x="-14.2" y="-2" width="5.2" height="13" rx="2.6" fill="${SKIN}" transform="rotate(20 -11.6 4)"/>
      </g>
      <g class="f-flat">
        <rect x="-9.5" y="12" width="19" height="13" rx="5" fill="${SKIN}"/>
      </g>
      <g class="f-point">
        <rect x="-2.8" y="12" width="5.6" height="19" rx="2.8" fill="${SKIN}"/>
        <rect x="-9" y="11" width="17" height="10" rx="5" fill="${SKIN}"/>
      </g>
      <g class="f-thumb">
        <rect x="-15.6" y="-8" width="6.8" height="16" rx="3.4" fill="${SKIN}" transform="rotate(-20 -12.2 0)"/>
        <rect x="-8.5" y="11" width="17" height="11" rx="5.5" fill="${SKIN}"/>
      </g>
      <g class="f-pinch">
        <rect x="-3.2" y="12" width="5.4" height="16" rx="2.7" fill="${SKIN}"/>
        <rect x="-13.6" y="3" width="5.8" height="14" rx="2.9" fill="${SKIN}" transform="rotate(36 -10.7 10)"/>
      </g>
      <g class="f-fist">
        <rect x="-9.5" y="1" width="19" height="10" rx="5" fill="${SKIN_DARK}" opacity=".4"/>
        <rect x="-13.4" y="-1" width="6.4" height="12" rx="3.2" fill="${SKIN}"/>
      </g>
    </g>`;
}

function armMarkup(side) {
  const px = side === 'l' ? 86 : 154;
  return `
    <g data-part="arm-${side}" transform="translate(${px},170) rotate(0)">
      <circle cx="0" cy="0" r="11.5" fill="#3d6aae"/>
      <path d="M-10.6 -3 q10.6 -4 21.2 0 l-1.6 47 q-9 3 -18 0 z" fill="#3d6aae"/>
      <g data-part="fore-${side}" transform="translate(0,42) rotate(0)">
        <circle cx="0" cy="0" r="9.9" fill="#345c9c"/>
        <path d="M-9.9 -3 q9.9 -3.5 19.8 0 l-2.2 40 q-7.7 2.4 -15.4 0 z" fill="#345c9c"/>
        ${handMarkup(side)}
      </g>
    </g>`;
}

const CHARACTER = `
<svg viewBox="0 0 240 380" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" role="img" aria-label="شخصية تواصل">
  <defs>
    <linearGradient id="jkt" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4c7ec6"/>
      <stop offset="1" stop-color="#2f5594"/>
    </linearGradient>
    <linearGradient id="hairg" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="${HAIR_LIGHT}"/>
      <stop offset="1" stop-color="${HAIR}"/>
    </linearGradient>
    <radialGradient id="blushg" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#d97a5f" stop-opacity=".5"/>
      <stop offset="1" stop-color="#d97a5f" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
    [data-shape="open"] .f-open{display:inline}
    [data-shape="flat"] .f-flat{display:inline}
    [data-shape="point"] .f-point{display:inline}
    [data-shape="thumb"] .f-thumb{display:inline}
    [data-shape="pinch"] .f-pinch{display:inline}
    [data-shape="fist"] .f-fist{display:inline}
    .f-open,.f-flat,.f-point,.f-thumb,.f-pinch,.f-fist{display:none}
    .eyes{transform-box:fill-box;transform-origin:center;animation:blink 5.6s infinite}
    @keyframes blink{0%,96%,100%{transform:scaleY(1)}98%{transform:scaleY(.08)}}
    @media (prefers-reduced-motion: reduce){.eyes{animation:none}}
  </style>

  <ellipse cx="120" cy="352" rx="56" ry="9" fill="#0f2b4a" opacity=".10"/>

  <g data-part="body">
    <!-- البنطلون -->
    <rect x="97" y="226" width="21" height="100" rx="9" fill="${JEANS}"/>
    <rect x="122" y="226" width="21" height="100" rx="9" fill="${JEANS}"/>
    <rect x="95" y="224" width="50" height="18" rx="8" fill="${JEANS}"/>
    <path d="M120 232 v52" stroke="${JEANS_LIGHT}" stroke-width="1.4" opacity=".45"/>
    <!-- السنيكرز -->
    <path d="M92 316 h24 a8 8 0 018 8 v4 a6 6 0 01-6 6 H92 a6 6 0 01-6-6 v-5 a7 7 0 016-7z" fill="${SHOE}"/>
    <path d="M116 316 h24 a7 7 0 017 7 v5 a6 6 0 01-6 6 h-26 a6 6 0 01-6-6 v-4 a8 8 0 017-8z" fill="${SHOE}"/>
    <path d="M86 328 h38 v5 a4 4 0 01-4 4 H90 a4 4 0 01-4-4z" fill="${SOLE}"/>
    <path d="M112 328 h40 v5 a4 4 0 01-4 4 h-32 a4 4 0 01-4-4z" fill="${SOLE}"/>
    <path d="M95 322 q6 3 12 0" fill="none" stroke="${SOLE}" stroke-width="1.4"/>
    <path d="M119 322 q6 3 12 0" fill="none" stroke="${SOLE}" stroke-width="1.4"/>

    <!-- التي شيرت الأبيض -->
    <path d="M104 152 h32 v88 h-32 z" fill="#f7fafc"/>
    <!-- الجاكيت الجينز -->
    <path d="M120 148 C103 148 89 154 86 166 L82 226 C81 234 86 240 94 240 L146 240 C154 240 159 234 158 226 L154 166 C151 154 137 148 120 148 Z" fill="url(#jkt)"/>
    <!-- فتحة الجاكيت: التي شيرت باين في النص -->
    <path d="M112 149 L120 182 L128 149 Z" fill="#f7fafc"/>
    <path d="M115.6 182 h8.8 v56 h-8.8 z" fill="#f7fafc"/>
    <path d="M115 182 v56" stroke="#dbe6f2" stroke-width="1.2"/>
    <path d="M125 182 v56" stroke="#dbe6f2" stroke-width="1.2"/>
    <!-- ياقة الجاكيت -->
    <path d="M110 148 L120 184 L95 172 Z" fill="#2b4d86"/>
    <path d="M130 148 L120 184 L145 172 Z" fill="#2b4d86"/>
    <path d="M110 148 L120 184" stroke="#7ba4dd" stroke-width="1.2" opacity=".65"/>
    <path d="M130 148 L120 184" stroke="#7ba4dd" stroke-width="1.2" opacity=".65"/>
    <!-- جيوب بخياطة -->
    <rect x="92" y="192" width="19" height="17" rx="4" fill="none" stroke="#7ba4dd" stroke-width="1.3" opacity=".8"/>
    <rect x="129" y="192" width="19" height="17" rx="4" fill="none" stroke="#7ba4dd" stroke-width="1.3" opacity=".8"/>
    <path d="M88 230 h30 M152 230 h-30" stroke="#7ba4dd" stroke-width="1.2" opacity=".45"/>
  </g>

  ${armMarkup('l')}
  ${armMarkup('r')}

  <g data-part="head" transform="rotate(0 120 140)">
    <!-- رقبة -->
    <rect x="111" y="126" width="18" height="30" rx="8" fill="${SKIN_DARK}"/>
    <!-- شعر ورا -->
    <path d="M120 40 C90 40 70 62 68 92 C66 120 70 146 80 158 C86 165 98 166 102 158 C92 148 88 132 88 112 C88 90 100 74 120 74 C140 74 152 90 152 112 C152 132 148 148 138 158 C142 166 154 165 160 158 C170 146 174 120 172 92 C170 62 150 40 120 40 Z" fill="url(#hairg)"/>
    <!-- ودان -->
    <ellipse cx="85" cy="106" rx="5.5" ry="8.5" fill="${SKIN_DARK}"/>
    <ellipse cx="155" cy="106" rx="5.5" ry="8.5" fill="${SKIN_DARK}"/>
    <!-- الوش -->
    <path d="M120 56 C101 56 89 72 89 98 C89 124 101 146 120 146 C139 146 151 124 151 98 C151 72 139 56 120 56 Z" fill="${SKIN}"/>
    <!-- شعر قدام: غرة مايلة على جنب -->
    <path d="M120 54 C99 54 85 68 84 92 C88 76 99 65 113 63 C127 61 140 68 147 80 C151 88 151 97 149 105 C155 95 156 82 151 72 C145 60 134 54 120 54 Z" fill="url(#hairg)"/>
    <path d="M86 84 C96 64 116 56 134 60 C142 62 148 68 151 76 C143 66 128 62 114 66 C102 70 93 76 86 84 Z" fill="${HAIR_LIGHT}"/>
    <path d="M92 72 C104 60 122 56 136 62 C124 62 108 68 98 80 C94 86 92 92 92 98 C89 90 89 80 92 72 Z" fill="${HAIR_DARK}" opacity=".3"/>
    <!-- حواجب -->
    <g class="brows">
      <path d="M99 90 q7 -5 15 -1" fill="none" stroke="${HAIR_DARK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M126 89 q8 -4 15 1" fill="none" stroke="${HAIR_DARK}" stroke-width="4" stroke-linecap="round"/>
    </g>
    <!-- عيون -->
    <g class="eyes">
      <ellipse cx="106" cy="104" rx="8.8" ry="9.8" fill="#fff"/>
      <ellipse cx="134" cy="104" rx="8.8" ry="9.8" fill="#fff"/>
      <circle cx="106" cy="105" r="5.3" fill="#3a2113"/>
      <circle cx="134" cy="105" r="5.3" fill="#3a2113"/>
      <circle cx="106" cy="105" r="2.4" fill="#221812"/>
      <circle cx="134" cy="105" r="2.4" fill="#221812"/>
      <circle cx="108.3" cy="102.3" r="1.8" fill="#fff"/>
      <circle cx="136.3" cy="102.3" r="1.8" fill="#fff"/>
    </g>
    <!-- خدود -->
    <ellipse cx="97" cy="121" rx="10" ry="7" fill="url(#blushg)"/>
    <ellipse cx="143" cy="121" rx="10" ry="7" fill="url(#blushg)"/>
    <!-- مناخير -->
    <path d="M113 112 q4 8 7 8 q4 0 7 -8" fill="none" stroke="${SKIN_DARK}" stroke-width="2.2" stroke-linecap="round"/>
    <!-- بق -->
    <path d="M110 127 q5 -3 10 0 q5 -3 10 0 q-4 10 -10 10 q-6 0 -10 -10 z" fill="#a8523c"/>
    <path d="M112 127 q8 2 16 0" fill="none" stroke="#8e4231" stroke-width="1.1" stroke-linecap="round"/>
  </g>
</svg>`;

/* ------------------------------------------------------------------ */
/* التشغيل                                                            */
/* ------------------------------------------------------------------ */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const lerp = (a, b, e) => a + (b - a) * e;

const NUMERIC = ['lu', 'lf', 'lh', 'ru', 'rf', 'rh', 'head', 'nod', 'lean', 'brow'];

export function createAvatar(host) {
  if (!host || typeof document === 'undefined') return null;
  host.innerHTML = CHARACTER;
  const svg = host.querySelector('svg');
  if (!svg) return null;

  const parts = {
    body: svg.querySelector('[data-part="body"]'),
    head: svg.querySelector('[data-part="head"]'),
    armL: svg.querySelector('[data-part="arm-l"]'),
    armR: svg.querySelector('[data-part="arm-r"]'),
    foreL: svg.querySelector('[data-part="fore-l"]'),
    foreR: svg.querySelector('[data-part="fore-r"]'),
    handL: svg.querySelector('[data-part="hand-l"]'),
    handR: svg.querySelector('[data-part="hand-r"]'),
  };

  let current = { ...BASE };
  let seq = null;
  let seqIndex = 0;
  let seqFrom = { ...BASE };
  let seqStart = 0;
  let held = false;

  function paint(p) {
    parts.armL.setAttribute('transform', `translate(86,170) rotate(${p.lu.toFixed(2)})`);
    parts.armR.setAttribute('transform', `translate(154,170) rotate(${(-p.ru).toFixed(2)})`);
    parts.foreL.setAttribute('transform', `translate(0,42) rotate(${p.lf.toFixed(2)})`);
    parts.foreR.setAttribute('transform', `translate(0,42) rotate(${(-p.rf).toFixed(2)})`);
    parts.handL.setAttribute('transform', `translate(0,36) rotate(${p.lh.toFixed(2)})`);
    parts.handR.setAttribute('transform', `translate(0,36) rotate(${(-p.rh).toFixed(2)})`);
    parts.head.setAttribute('transform', `rotate(${p.head.toFixed(2)} 120 140) translate(0 ${p.nod.toFixed(2)})`);
    parts.body.setAttribute('transform', `rotate(${p.lean.toFixed(2)} 120 240)`);
    parts.handL.setAttribute('data-shape', p.lHand);
    parts.handR.setAttribute('data-shape', p.rHand);
  }

  function tick(now) {
    if (seq) {
      const frame = seq[seqIndex];
      if (frame) {
        const k = clamp01((now - seqStart) / Math.max(1, frame.dur || 300));
        const e = ease(k);
        const next = {};
        for (const key of NUMERIC) next[key] = lerp(seqFrom[key], frame.to[key], e);
        next.lHand = k < 0.55 ? seqFrom.lHand : frame.to.lHand;
        next.rHand = k < 0.55 ? seqFrom.rHand : frame.to.rHand;
        current = next;
        paint(current);
        if (k >= 1) {
          seqFrom = { ...frame.to };
          seqIndex += 1;
          seqStart = now;
          if (seqIndex >= seq.length) {
            seq = null;
            current = { ...BASE };
          }
        }
      } else {
        seq = null;
      }
    } else if (!held) {
      // تنفس هادي في وضع الاستراحة
      const t = now / 1000;
      const p = { ...BASE };
      p.nod = Math.sin(t * 1.1) * 1.6;
      p.lean = Math.sin(t * 0.7) * 0.8;
      p.head = Math.sin(t * 0.9) * 1.2;
      p.lu = BASE.lu + Math.sin(t * 1.1) * 1.2;
      p.ru = BASE.ru + Math.sin(t * 1.1) * 1.2;
      current = p;
      paint(current);
    }
    requestAnimationFrame(tick);
  }

  paint(current);
  requestAnimationFrame(tick);

  return {
    play(id) {
      const frames = ANIMATIONS[id];
      if (!frames || !frames.length) return false;
      held = false;
      seq = frames;
      seqIndex = 0;
      seqFrom = { ...current };
      seqStart = performance.now();
      return true;
    },
    /** يثبّت وضعية واحدة (للاختبار وللعرض الثابت). */
    showPose(p) {
      seq = null;
      held = true;
      current = { ...BASE, ...p };
      paint(current);
    },
    /** يرجع للحركة الحية. */
    resume() {
      held = false;
      seq = null;
    },
    /** اليدين بس — مفيد لاختبار شكل الكف. */
    setHands(lHand, rHand) {
      held = true;
      current = { ...current, lHand: lHand || 'open', rHand: rHand || 'open' };
      paint(current);
    },
  };
}
