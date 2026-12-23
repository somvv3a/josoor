// تواصل — الشخصية: رسم SVG ثنائي الأبعاد (شعر أسود بقصة بوب وغرة مايلة، بشرة مصرية دافية، جاكيت جينز فوق تي شيرت أبيض،
// بنطلون غامق، سنيكرز أبيض). نفس الواجهة اللي app.js بيستخدمها:
// ANIMATIONS + animationDuration + createAvatar(el). مفيش أي ملف موديل خارجي.

const SKIN = '#d79a6b';
const SKIN_DARK = '#b8794c';
const HAIR = '#211b18';
const HAIR_LIGHT = '#3b302c';
const HAIR_DARK = '#100d0c';
const HOODIE = '#3a72cf';
const HOODIE_LIGHT = '#5c8ee0';
const JEANS = '#333b4d';
const JEANS_LIGHT = '#454f63';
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
      <g class="h-base">
        <circle cx="0" cy="1" r="9.2" fill="url(#skinG)"/>
        <rect x="-9.6" y="-4" width="19.2" height="22" rx="8.6" fill="url(#skinG)"/>
        <ellipse cx="-2.5" cy="4" rx="6.5" ry="7.5" fill="#f0c39a" opacity=".38"/>
        <rect x="-9.6" y="-4" width="19.2" height="7" rx="3.5" fill="#8f5527" opacity=".18"/>
      </g>
      <g class="f-open">
        <rect x="-9" y="11" width="4.6" height="14.5" rx="2.3" fill="url(#skinG)"/>
        <rect x="-4" y="13" width="4.6" height="15.5" rx="2.3" fill="url(#skinG)"/>
        <rect x="1.2" y="13" width="4.6" height="14.5" rx="2.3" fill="url(#skinG)"/>
        <rect x="6" y="11" width="4.2" height="12.5" rx="2.1" fill="url(#skinG)"/>
        <g stroke="#a9683a" stroke-width=".9" opacity=".45" stroke-linecap="round">
          <path d="M-4.2 14.5 v9 M1 14.5 v9 M5.9 12.5 v8"/>
        </g>
        <g fill="#f7d3b0" opacity=".5">
          <ellipse cx="-6.7" cy="23.5" rx="1.5" ry="1.9"/>
          <ellipse cx="-1.7" cy="25.5" rx="1.5" ry="1.9"/>
          <ellipse cx="3.5" cy="24.5" rx="1.5" ry="1.9"/>
        </g>
        <rect x="-14.4" y="-2.5" width="5.4" height="13.5" rx="2.7" fill="url(#skinG)" transform="rotate(22 -11.7 4)"/>
      </g>
      <g class="f-flat">
        <rect x="-9.6" y="11" width="19.2" height="13.5" rx="5.4" fill="url(#skinG)"/>
        <g stroke="#a9683a" stroke-width=".9" opacity=".4" stroke-linecap="round">
          <path d="M-4.4 13 v10 M.6 13 v10 M5 13 v9.5"/>
        </g>
        <rect x="-9.6" y="11" width="19.2" height="4" rx="2" fill="#f7d3b0" opacity=".35"/>
      </g>
      <g class="f-point">
        <rect x="-2.9" y="11" width="5.8" height="19.5" rx="2.9" fill="url(#skinG)"/>
        <ellipse cx="0" cy="28" rx="1.7" ry="2.1" fill="#f7d3b0" opacity=".55"/>
        <rect x="-9.2" y="10" width="17.4" height="10.5" rx="5.2" fill="url(#skinG)"/>
        <g stroke="#a9683a" stroke-width=".9" opacity=".4" stroke-linecap="round"><path d="M-5 12.5 v6 M-1 12.5 v6 M3 12.5 v6"/></g>
      </g>
      <g class="f-thumb">
        <rect x="-15.4" y="-9" width="7" height="16.5" rx="3.5" fill="url(#skinG)" transform="rotate(-18 -11.9 -0.7)"/>
        <ellipse cx="-12.6" cy="-6.4" rx="1.9" ry="2.3" fill="#f7d3b0" opacity=".5"/>
        <rect x="-8.8" y="10" width="17.6" height="11.5" rx="5.6" fill="url(#skinG)"/>
        <g stroke="#a9683a" stroke-width=".9" opacity=".38" stroke-linecap="round"><path d="M-4 12 v7 M1 12 v7 M5.5 12 v6.5"/></g>
      </g>
      <g class="f-pinch">
        <rect x="-3.2" y="11" width="5.6" height="16.5" rx="2.8" fill="url(#skinG)"/>
        <rect x="-13.6" y="2" width="6" height="14.5" rx="3" fill="url(#skinG)" transform="rotate(34 -10.6 9.2)"/>
        <ellipse cx="-1" cy="9" rx="4" ry="3.4" fill="#8f5527" opacity=".2"/>
      </g>
      <g class="f-fist">
        <rect x="-9.6" y="0" width="19.2" height="11" rx="5.2" fill="url(#skinG)"/>
        <g fill="#8f5527" opacity=".22">
          <circle cx="-6" cy="4" r="1.9"/><circle cx="-1" cy="3.4" r="1.9"/><circle cx="4" cy="4" r="1.9"/>
        </g>
        <rect x="-13.6" y="-1.5" width="6.6" height="12.5" rx="3.3" fill="url(#skinG)"/>
        <rect x="-13.6" y="-1.5" width="6.6" height="4" rx="2" fill="#f7d3b0" opacity=".3"/>
      </g>
    </g>`;
}

function armMarkup(side) {
  const px = side === 'l' ? 88 : 152;
  const far = side === 'l';
  return `
    <g data-part="arm-${side}" transform="translate(${px},170) rotate(0)">
      <ellipse cx="0" cy="0" rx="10.6" ry="10.2" fill="#1d3f78" opacity="${far ? '.2' : '.12'}"/>
      <circle cx="0" cy="0" r="9.8" fill="url(#sleeveG)"/>
      <path d="M-10.8 -2 q10.8 -4.4 21.6 0 l-1.8 47 q-9 3.2 -18 0 z" fill="url(#sleeveG)"/>
      <path d="M-10.4 2 q3 1.6 3.6 8 l-1 34 q-2.6 .6 -4.4 -.2 z" fill="#8db8f7" opacity="${far ? '.1' : '.2'}"/>
      <path d="M9.6 4 q-2.4 1.6 -2.6 7 l.9 32 q2.2 .4 3.2 -.3 z" fill="#17376c" opacity=".22"/>
      <path d="M-8.6 40 q8.6 2.6 17.2 0" fill="none" stroke="#1b3f79" stroke-width="1.6" opacity=".28"/>
      <g data-part="fore-${side}" transform="translate(0,42) rotate(0)">
        <ellipse cx="0" cy="0" rx="10.6" ry="10.2" fill="#1d3f78" opacity=".16"/>
        <circle cx="0" cy="0" r="9.2" fill="url(#sleeveG)"/>
        <path d="M-10 -2 q10 -3.6 20 0 l-2.4 40 q-7.7 2.4 -15.4 0 z" fill="url(#sleeveG)"/>
        <path d="M-9.6 1 q2.6 1.4 3.2 7 l-1 28 q-2.4 .6 -3.8 -.2 z" fill="#8db8f7" opacity="${far ? '.1' : '.18'}"/>
        <path d="M8.8 3 q-2.2 1.4 -2.4 6 l.8 26 q2 .4 3 -.2 z" fill="#17376c" opacity=".2"/>
        <rect x="-9.4" y="30" width="18.8" height="8" rx="4" fill="#2c5aa6"/>
        <g stroke="#1b3f79" stroke-width=".8" opacity=".45">
          <path d="M-6 31 v6 M-3 31 v6 M0 31 v6 M3 31 v6 M6 31 v6"/>
        </g>
        ${handMarkup(side)}
      </g>
    </g>`;
}

const CHARACTER = `
<svg viewBox="0 0 240 380" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" role="img" aria-label="شخصية تواصل">
  <defs>
    <linearGradient id="hoodG" x1=".12" y1="0" x2=".9" y2="1">
      <stop offset="0" stop-color="#6ba1ee"/>
      <stop offset=".38" stop-color="#4680da"/>
      <stop offset=".72" stop-color="#3568bd"/>
      <stop offset="1" stop-color="#254e94"/>
    </linearGradient>
    <linearGradient id="sleeveG" x1=".1" y1="0" x2=".95" y2="1">
      <stop offset="0" stop-color="#5b93e6"/>
      <stop offset=".45" stop-color="#3d74cc"/>
      <stop offset="1" stop-color="#2a57a4"/>
    </linearGradient>
    <linearGradient id="skinG" x1=".15" y1="0" x2=".9" y2="1">
      <stop offset="0" stop-color="#e9b083"/>
      <stop offset=".5" stop-color="#d79a6b"/>
      <stop offset="1" stop-color="#b87843"/>
    </linearGradient>
    <linearGradient id="faceG" x1=".2" y1=".05" x2=".85" y2="1">
      <stop offset="0" stop-color="#efb98d"/>
      <stop offset=".45" stop-color="#dda072"/>
      <stop offset="1" stop-color="#bd7c48"/>
    </linearGradient>
    <linearGradient id="hairG" x1=".2" y1="0" x2=".8" y2="1">
      <stop offset="0" stop-color="#4a3b34"/>
      <stop offset=".45" stop-color="#2a211d"/>
      <stop offset="1" stop-color="#14100e"/>
    </linearGradient>
    <linearGradient id="hairHiG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4a3b34" stop-opacity=".6"/>
      <stop offset="1" stop-color="#4a3b34" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="jeanG" x1="0" y1="0" x2=".9" y2="1">
      <stop offset="0" stop-color="#454f64"/>
      <stop offset=".6" stop-color="#333b4d"/>
      <stop offset="1" stop-color="#242a38"/>
    </linearGradient>
    <linearGradient id="shoeG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".7" stop-color="#f1f5fa"/>
      <stop offset="1" stop-color="#d8e1ee"/>
    </linearGradient>
    <radialGradient id="shadowG" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#0f2b4a" stop-opacity=".22"/>
      <stop offset=".65" stop-color="#0f2b4a" stop-opacity=".08"/>
      <stop offset="1" stop-color="#0f2b4a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="blushG" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#d97a5f" stop-opacity=".55"/>
      <stop offset="1" stop-color="#d97a5f" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="irisG" cx="45%" cy="35%" r="70%">
      <stop offset="0" stop-color="#7a4a25"/>
      <stop offset=".55" stop-color="#4b2a14"/>
      <stop offset="1" stop-color="#2a1608"/>
    </radialGradient>
    <radialGradient id="aoG" cx="50%" cy="0%" r="80%">
      <stop offset="0" stop-color="#0b1f3d" stop-opacity=".42"/>
      <stop offset="1" stop-color="#0b1f3d" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="rimG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#cfe4ff" stop-opacity=".55"/>
      <stop offset="1" stop-color="#cfe4ff" stop-opacity="0"/>
    </linearGradient>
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

  <ellipse cx="120" cy="352" rx="62" ry="12" fill="url(#shadowG)"/>

  <g data-part="body">
    <!-- البنطلون الواسع -->
    <path d="M99 222 L120 222 L119 330 L90 330 Z" fill="url(#jeanG)"/>
    <path d="M121 222 L142 222 L150 330 L121 330 Z" fill="url(#jeanG)"/>
    <path d="M99 222 L110 222 L104 330 L90 330 Z" fill="#55607a" opacity=".3"/>
    <path d="M133 222 L142 222 L150 330 L138 330 Z" fill="#151b26" opacity=".22"/>
    <path d="M120 224 L121 330" stroke="#151b26" stroke-width="2" opacity=".35"/>
    <path d="M108 238 q4 26 1 46" fill="none" stroke="#1d2431" stroke-width="1.6" opacity=".3"/>
    <path d="M134 238 q-4 26 -1 46" fill="none" stroke="#1d2431" stroke-width="1.6" opacity=".3"/>
    <path d="M104 262 q5 12 3 26 M136 262 q-5 12 -3 26" fill="none" stroke="#5c6883" stroke-width="1.3" opacity=".3"/>
    <path d="M99 222 L142 222 L142 229 L99 229 Z" fill="#20283a" opacity=".5"/>

    <!-- السنيكرز -->
    <path d="M92 328 h24 q7 0 8 7 l1 7 q0 4 -4 4 H88 q-5 0 -5 -4 l.6 -6 q.6 -7 8.4 -8 z" fill="url(#shoeG)"/>
    <path d="M124 328 h24 q8 1 8.4 8 l.6 6 q0 4 -5 4 h-33 q-4 0 -4 -4 l1 -7 q1 -7 8 -7 z" fill="url(#shoeG)"/>
    <path d="M89 341 h31 M125 341 h30" stroke="#c3d0e2" stroke-width="1.4" opacity=".85"/>
    <path d="M95 331 q7 4 14 4 M128 331 q7 4 14 4" stroke="#cfdaea" stroke-width="1.3" fill="none"/>
    <path d="M83 345 h37 q2 0 2 2 v2 q0 3 -3 3 H85 q-3 0 -3 -3 v-1 q0 -3 1 -3z" fill="#e2eaf5"/>
    <path d="M124 345 h37 q1 0 1 3 v1 q0 3 -3 3 h-33 q-3 0 -3 -3 v-2 q0 -2 1 -2z" fill="#e2eaf5"/>
    <path d="M83 348 h37 M124 348 h37" stroke="#b9c6d9" stroke-width="1" opacity=".8"/>

    <!-- الهودي الأوفرسايز -->
    <path d="M120 142 C100 142 84 150 80 164 L72 240 C71 250 78 256 88 256 L152 256 C162 256 169 250 168 240 L160 164 C156 150 140 142 120 142 Z" fill="url(#hoodG)"/>
    <path d="M120 142 C100 142 84 150 80 164 L76 202 q20 -14 44 -14 t44 14 l-4 -38 C156 150 140 142 120 142 Z" fill="#7fb0f5" opacity=".18"/>
    <path d="M162 168 l6 72 q1 10 -8 14 q6 -6 5 -16 l-5 -66 z" fill="#16376b" opacity=".28"/>
    <path d="M78 168 l-6 72 q-1 10 8 14 q-6 -6 -5 -16 l5 -66 z" fill="#dbeaff" opacity=".22"/>
    <!-- فتحة الرقبة + ظل تحتها -->
    <ellipse cx="120" cy="152" rx="18" ry="9.5" fill="#16376b"/>
    <path d="M102 152 q18 10 36 0 q-4 10 -18 10 q-14 0 -18 -10z" fill="url(#aoG)" opacity=".9"/>
    <!-- الكاب -->
    <path d="M96 147 q24 -15 48 0 q-7 13 -24 13 q-17 0 -24 -13z" fill="#4a83d8"/>
    <path d="M96 147 q24 -15 48 0 q-24 -8 -48 0z" fill="#8fbcf9" opacity=".55"/>
    <path d="M104 148 q16 -7 32 0" fill="none" stroke="#1b4079" stroke-width="1.6" opacity=".35"/>
    <!-- ظل الكاب على الصدر -->
    <ellipse cx="120" cy="166" rx="30" ry="12" fill="url(#aoG)" opacity=".8"/>
    <!-- ظل الإبط -->
    <ellipse cx="88" cy="176" rx="9" ry="14" fill="#12315f" opacity=".22"/>
    <ellipse cx="152" cy="176" rx="9" ry="14" fill="#12315f" opacity=".22"/>
    <!-- لمعة الصدر -->
    <path d="M92 172 q18 -12 40 -8 q-22 4 -34 18 z" fill="#a8cafb" opacity=".22"/>
    <!-- خيوط الكاب -->
    <path d="M113 158 v18 M127 158 v18" stroke="#eef3fa" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="113" cy="177" r="1.9" fill="#eef3fa"/><circle cx="127" cy="177" r="1.9" fill="#eef3fa"/>
    <!-- جيب الكانجرو -->
    <path d="M97 213 q23 9 46 0 l3 27 q-26 8 -52 0z" fill="#4b81d6"/>
    <path d="M97 213 q23 9 46 0 l.6 5 q-23 8 -46.6 0z" fill="#1c4488" opacity=".35"/>
    <path d="M94 238 q26 8 52 0" fill="none" stroke="#8fbcf9" stroke-width="1.4" opacity=".45"/>
    <!-- ثنيات القماش -->
    <g fill="none" stroke="#1c4488" stroke-width="2.2" opacity=".22" stroke-linecap="round">
      <path d="M92 186 q6 18 3 34"/>
      <path d="M150 190 q-4 16 -2 30"/>
      <path d="M108 172 q-3 12 -1 22"/>
    </g>
    <!-- الحزام السفلي المضلع -->
    <path d="M76 246 q44 12 88 0 l.6 8 q-45 12 -89.2 0z" fill="#2c5aa6"/>
    <g stroke="#1b4079" stroke-width=".9" opacity=".4">
      <path d="M84 248 v8 M94 250 v8 M104 251 v8 M114 252 v8 M126 252 v8 M136 251 v8 M146 250 v8 M156 248 v8"/>
    </g>
    <ellipse cx="120" cy="262" rx="46" ry="9" fill="#0b1f3d" opacity=".18"/>
    <!-- «تواصل» على الصدر -->
    <text x="120" y="201" text-anchor="middle" font-family="Tajawal, system-ui, sans-serif" font-size="15" font-weight="700" fill="#12305f" opacity=".35" letter-spacing=".5">تواصل</text>
    <text x="120" y="200" text-anchor="middle" font-family="Tajawal, system-ui, sans-serif" font-size="15" font-weight="700" fill="#f7fafd" letter-spacing=".5">تواصل</text>
  </g>

  ${armMarkup('l')}
  ${armMarkup('r')}

  <g data-part="head" transform="rotate(0 120 140)">
    <!-- رقبة -->
    <path d="M110 124 h20 v22 q-10 6 -20 0z" fill="#c1834f"/>
    <path d="M110 124 h20 v8 q-10 5 -20 0z" fill="#8f5527" opacity=".45"/>
    <!-- شعر ورا -->
    <path d="M120 42 C95 42 78 59 78 84 C78 93 80 100 83 105 C85 90 92 77 105 73 C119 69 135 71 145 79 C153 85 157 93 158 104 C161 98 162 90 162 83 C162 58 145 42 120 42 Z" fill="url(#hairG)"/>
    <g fill="url(#hairG)">
      <circle cx="93" cy="62" r="9.5"/><circle cx="105" cy="53" r="10.5"/><circle cx="120" cy="49" r="11"/>
      <circle cx="135" cy="53" r="10.5"/><circle cx="147" cy="62" r="9.5"/><circle cx="86" cy="75" r="8.5"/>
      <circle cx="154" cy="75" r="8.5"/><circle cx="99" cy="59" r="8"/><circle cx="141" cy="59" r="8"/>
    </g>
    <g fill="url(#hairHiG)" opacity=".7">
      <circle cx="106" cy="50" r="4.2"/><circle cx="118" cy="46" r="4.6"/><circle cx="130" cy="49" r="4.2"/>
    </g>
    <g fill="#0d0a09" opacity=".55">
      <circle cx="112" cy="47" r="2.6"/><circle cx="126" cy="48" r="2.4"/><circle cx="139" cy="57" r="2.2"/>
    </g>
    <!-- ودان -->
    <ellipse cx="86" cy="107" rx="5.8" ry="8.8" fill="#c1834f"/>
    <ellipse cx="86" cy="107" rx="3" ry="5" fill="#8f5527" opacity=".5"/>
    <ellipse cx="154" cy="107" rx="5.8" ry="8.8" fill="#c1834f"/>
    <ellipse cx="154" cy="107" rx="3" ry="5" fill="#8f5527" opacity=".5"/>
    <!-- الوش -->
    <path d="M120 54 C102 54 90 70 90 96 C90 120 100 142 120 144 C140 142 150 120 150 96 C150 70 138 54 120 54 Z" fill="url(#faceG)"/>
    <path d="M120 54 C102 54 90 70 90 96 C90 120 100 142 120 144 C140 142 150 120 150 96 C150 70 138 54 120 54 Z" fill="none" stroke="#a9683a" stroke-width=".8" opacity=".35"/>
    <path d="M120 144 C140 142 150 120 150 96 C150 84 148 74 144 66 q10 16 9 34 q-1 30 -33 44 z" fill="#a9683a" opacity=".28"/>
    <path d="M96 74 q10 -10 24 -10 q-14 4 -22 16 z" fill="#f6cba4" opacity=".5"/>
    <!-- خط الشعر -->
    <path d="M91 84 C94 64 106 53 120 53 C134 53 146 64 149 84 C142 72 133 68 120 68 C107 68 98 72 91 84 Z" fill="url(#hairG)"/>
    <g fill="url(#hairG)">
      <path d="M93 82 q9 -14 24 -17 q-7 7 -9 14 q-8 1 -15 3z"/>
      <path d="M147 82 q-9 -14 -24 -17 q7 7 9 14 q8 1 15 3z"/>
      <path d="M110 66 q7 -6 15 -4 q-7 3 -10 9z"/>
    </g>
    <g fill="url(#hairHiG)" opacity=".8"><path d="M104 66 q7 -6 15 -8 q-6 4 -10 10z"/><path d="M130 63 q6 4 9 9 q-5 -5 -10 -8z"/></g>
    <!-- حواجب -->
    <g class="brows">
      <path d="M98 90 q8 -5 16 -1" fill="none" stroke="#231a15" stroke-width="3.9" stroke-linecap="round"/>
      <path d="M126 89 q9 -4 16 1" fill="none" stroke="#231a15" stroke-width="3.9" stroke-linecap="round"/>
      <path d="M99 88 q7 -3 14 -1" fill="none" stroke="#4a3a30" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>
    </g>
    <!-- عيون -->
    <g class="eyes">
      <ellipse cx="106" cy="104" rx="8.4" ry="9.3" fill="#fffdfa"/>
      <ellipse cx="134" cy="104" rx="8.4" ry="9.3" fill="#fffdfa"/>
      <path d="M97 101 q9 -7 18 0 q-3 -9 -9 -9 q-7 0 -9 9z" fill="#6b4a30" opacity=".18"/>
      <circle cx="106" cy="105" r="6.4" fill="url(#irisG)"/>
      <circle cx="134" cy="105" r="6.4" fill="url(#irisG)"/>
      <circle cx="106" cy="105" r="2.5" fill="#1a1109"/>
      <circle cx="134" cy="105" r="2.5" fill="#1a1109"/>
      <circle cx="108.4" cy="102.2" r="1.9" fill="#fff"/>
      <circle cx="136.4" cy="102.2" r="1.9" fill="#fff"/>
      <circle cx="104" cy="108" r="1" fill="#fff" opacity=".55"/>
      <circle cx="132" cy="108" r="1" fill="#fff" opacity=".55"/>
      <path d="M97.5 99.5 q8.5 -6.5 17 0" fill="none" stroke="#231a15" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M125.5 99.5 q8.5 -6.5 17 0" fill="none" stroke="#231a15" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <!-- خدود -->
    <ellipse cx="98" cy="120" rx="10" ry="6.5" fill="url(#blushG)" opacity=".6"/>
    <ellipse cx="142" cy="120" rx="10" ry="6.5" fill="url(#blushG)" opacity=".45"/>
    <!-- مناخير -->
    <path d="M112 112 q4 9 8 9 q4 0 8 -9" fill="none" stroke="#a9683a" stroke-width="2.2" stroke-linecap="round"/>
    
    <!-- بق -->
    <path d="M109 127 q11 -4 22 0 q-5 10 -11 10 q-6 0 -11 -10z" fill="#a3543f"/>
    <path d="M110 127 q10 -3 20 0 q-10 3 -20 0z" fill="#7d3a2a"/>
    <path d="M114 132 q6 2 12 0" fill="none" stroke="#f0a58c" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
    <path d="M112 136 q8 3 16 0" fill="none" stroke="#8a4a37" stroke-width="1" stroke-linecap="round" opacity=".5"/>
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
    parts.armL.setAttribute('transform', `translate(88,170) rotate(${p.lu.toFixed(2)})`);
    parts.armR.setAttribute('transform', `translate(152,170) rotate(${(-p.ru).toFixed(2)})`);
    parts.foreL.setAttribute('transform', `translate(0,42) rotate(${p.lf.toFixed(2)})`);
    parts.foreR.setAttribute('transform', `translate(0,42) rotate(${(-p.rf).toFixed(2)})`);
    parts.handL.setAttribute('transform', `translate(0,36) rotate(${p.lh.toFixed(2)}) scale(1.08)`);
    parts.handR.setAttribute('transform', `translate(0,36) rotate(${(-p.rh).toFixed(2)}) scale(1.08)`);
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
