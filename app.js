// جسور — منطق الواجهة: تعرّف الكلام، الأفاتار، وضع المكالمة، الكاميرا.
import { SIGNS, matchPhrase } from './signs.js?v=2';
import { createAvatar, ANIMATIONS } from './avatar.js?v=2';

const $ = (id) => document.getElementById(id);

const canvas = $('avatarCanvas');
const avatar = createAvatar(canvas);
if (!avatar) {
  const hint = $('avatarHint');
  hint.hidden = false;
  hint.textContent = 'المتصفح ده مش قادر يعرض الشخصية ثلاثية الأبعاد. جرّب كروم على تليفون أو لابتوب.';
}

/* ------------------------------------------------------------------ */
/* جمل المكالمة                                                        */
/* ------------------------------------------------------------------ */

const CALL_PHRASES = [
  { text: 'أهلاً، أنا أصم وبستخدم التطبيق ده عشان أتكلم معاك.', sign: 'hello' },
  { text: 'أنا أصم، ممكن نتكلم بالكتابة؟', sign: 'deaf' },
  { text: 'ممكن أعرف اسم حضرتك؟', sign: null },
  { text: 'ممكن تعيد اللي قلته تاني؟', sign: null },
  { text: 'ممكن تتكلم أبطأ شوية؟', sign: null },
  { text: 'استنى لحظة من فضلك.', sign: 'wait' },
  { text: 'الرقم بتاعي:', sign: null, digits: true },
  { text: 'شكرًا، مع السلامة.', sign: 'bye' },
];

/* ------------------------------------------------------------------ */
/* عناصر الصفحة                                                        */
/* ------------------------------------------------------------------ */

const caption = $('caption');
const captionText = $('captionText');
const captionSign = $('captionSign');
const captionYou = $('captionYou');
const micBtn = $('micBtn');
const typeForm = $('typeForm');
const typeInput = $('typeInput');
const chips = $('chips');
const callBoard = $('callBoard');
const footnote = $('footnote');
const callbar = $('callbar');
const callbarText = $('callbarText');
const modeTalk = $('modeTalk');
const modeCall = $('modeCall');
const selfview = $('selfview');
const selfcam = $('selfcam');
const camBtn = $('camBtn');

const state = {
  mode: 'talk',
  listening: false,
  wantListen: false,
  speaking: false,
  lastSignId: null,
  lastSignAt: 0,
};

/* ------------------------------------------------------------------ */
/* الكابشن والأفاتار                                                   */
/* ------------------------------------------------------------------ */

let signTimer = null;

function setCaption(text, kind = 'final') {
  captionText.textContent = text;
  caption.dataset.state = kind;
}

function showSignLabel(label) {
  captionSign.hidden = false;
  captionSign.textContent = `الأفاتار بيشير: ${label}`;
  clearTimeout(signTimer);
  signTimer = setTimeout(() => {
    captionSign.hidden = true;
  }, 5200);
}

function playSign(sign, opts = {}) {
  if (!sign || !avatar) return;
  const now = Date.now();
  if (state.lastSignId === sign.id && now - state.lastSignAt < 3200) return;
  state.lastSignId = sign.id;
  state.lastSignAt = now;
  avatar.play(sign.id);
  showSignLabel(sign.label);
  if (opts.caption) setCaption(opts.caption);
}

function handleText(text, opts = {}) {
  if (!text || !text.trim()) return;
  if (opts.caption !== false) setCaption(text);
  const sign = matchPhrase(text);
  if (sign) playSign(sign);
}

/* ------------------------------------------------------------------ */
/* صوت التطبيق (النطق)                                                 */
/* ------------------------------------------------------------------ */

const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
let voices = [];

function loadVoices() {
  if (!synth) return;
  voices = synth.getVoices() || [];
}

if (synth) {
  loadVoices();
  synth.addEventListener?.('voiceschanged', loadVoices);
  if (!synth.addEventListener) synth.onvoiceschanged = loadVoices;
}

function arabicVoice() {
  return voices.find((v) => /^ar/i.test(v.lang)) || null;
}

// الأرقام بتتقرا واحد واحد لما بينفصلوا بمسافات
function spellDigits(text) {
  return text.replace(/(\d)/g, ' $1 ').replace(/\s+/g, ' ').trim();
}

function speak(text) {
  if (!synth) {
    setCaption('الجهاز ده مش بيدعم النطق الصوتي. الكلام ظاهر على الشاشة بس.');
    return false;
  }
  const clean = String(text || '').trim();
  if (!clean) return false;

  synth.cancel();
  const utter = new SpeechSynthesisUtterance(spellDigits(clean));
  const voice = arabicVoice();
  if (voice) utter.voice = voice;
  utter.lang = voice ? voice.lang : 'ar-EG';
  utter.rate = 0.95;
  utter.pitch = 1;

  state.speaking = true;
  captionYou.hidden = false;
  captionYou.textContent = `أنت: ${clean}`;
  callbarText.textContent = 'بيتكلم بصوت عالي…';

  // بنوقف السماع لحظة النطق عشان التطبيق ما يسمعش نفسه
  if (state.listening) stopRecognition({ keepWant: true });

  utter.onend = utter.onerror = () => {
    state.speaking = false;
    callbarText.textContent = 'المكالمة على سبيكر تليفونك — التطبيق مساعد جنبها';
    if (state.wantListen && !state.listening) startRecognition({ silent: true });
  };

  try {
    synth.speak(utter);
  } catch (err) {
    state.speaking = false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* تعرّف الكلام                                                        */
/* ------------------------------------------------------------------ */

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let recog = null;
let restartTimer = null;
let errorCount = 0;

function buildRecognizer() {
  if (!SR) return null;
  const r = new SR();
  r.lang = 'ar-EG';
  r.continuous = true;
  r.interimResults = true;
  r.maxAlternatives = 1;

  r.onresult = (event) => {
    errorCount = 0;
    let interim = '';
    let finalText = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const chunk = result[0] ? result[0].transcript : '';
      if (result.isFinal) finalText += chunk;
      else interim += chunk;
    }
    const text = (finalText || interim).trim();
    if (!text) return;
    setCaption(text, finalText ? 'final' : 'interim');
    const sign = matchPhrase(text);
    if (sign) playSign(sign);
  };

  r.onerror = (event) => {
    const code = event.error;
    if (code === 'no-speech' || code === 'aborted') return;
    errorCount += 1;
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      state.wantListen = false;
      setCaption('الميكروفون مرفوض. اسمح للموقع بالميكروفون من إعدادات المتصفح، أو اكتب الجملة تحت.');
      updateMicUi(false);
    } else if (code === 'audio-capture') {
      state.wantListen = false;
      setCaption('مفيش ميكروفون متاح على الجهاز ده.');
      updateMicUi(false);
    } else if (errorCount >= 3) {
      state.wantListen = false;
      updateMicUi(false);
      setCaption('تعرّف الكلام وقف. دوس الميكروفون تاني، أو اكتب الجملة تحت.');
    }
  };

  r.onend = () => {
    state.listening = false;
    updateMicUi(state.wantListen);
    if (state.wantListen && !state.speaking) {
      clearTimeout(restartTimer);
      restartTimer = setTimeout(() => startRecognition({ silent: true }), 400);
    }
  };

  return r;
}

function updateMicUi(on) {
  micBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  micBtn.setAttribute('aria-label', on ? 'إيقاف الميكروفون' : 'تشغيل الميكروفون');
}

function startRecognition({ silent = false } = {}) {
  if (!SR) {
    if (!silent) setCaption('المتصفح ده مش بيدعم تعرّف الكلام. استخدم كروم، أو اكتب الجملة تحت.');
    return;
  }
  if (!recog) recog = buildRecognizer();
  state.wantListen = true;
  try {
    recog.start();
    state.listening = true;
    updateMicUi(true);
    if (!silent) {
      setCaption('بسمع… اتكلم عادي.', 'idle');
      caption.dataset.state = 'idle';
    }
  } catch (err) {
    // start() بيرمي لو شغال أصلاً — ده طبيعي
    state.listening = true;
    updateMicUi(true);
  }
}

function stopRecognition({ keepWant = false } = {}) {
  if (!keepWant) state.wantListen = false;
  clearTimeout(restartTimer);
  if (recog) {
    try { recog.stop(); } catch (err) { /* ignore */ }
  }
  state.listening = false;
  updateMicUi(state.wantListen);
}

function toggleMic() {
  if (state.wantListen) {
    stopRecognition();
    setCaption('الميكروفون اتقفل.', 'idle');
  } else {
    startRecognition();
    if (selfview.dataset.state === 'off') startCamera();
  }
}

/* ------------------------------------------------------------------ */
/* الكاميرا                                                            */
/* ------------------------------------------------------------------ */

let camStream = null;

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    selfview.dataset.state = 'error';
    return;
  }
  try {
    camStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
    selfcam.srcObject = camStream;
    await selfcam.play().catch(() => {});
    selfview.dataset.state = 'on';
  } catch (err) {
    selfview.dataset.state = 'error';
    camBtn.querySelector('span').innerHTML = 'الكاميرا<br/>مش متاحة';
  }
}

/* ------------------------------------------------------------------ */
/* الأزرار والجمل                                                      */
/* ------------------------------------------------------------------ */

function renderChips() {
  const frag = document.createDocumentFragment();
  for (const sign of SIGNS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = sign.label;
    b.addEventListener('click', () => {
      playSign(sign, { caption: sign.label });
      captionYou.hidden = true;
      if (navigator.vibrate) navigator.vibrate(8);
    });
    frag.appendChild(b);
  }
  chips.appendChild(frag);
}

function renderCallBoard() {
  const frag = document.createDocumentFragment();
  for (const phrase of CALL_PHRASES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip call-chip';
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l4 3.5v-11L7 10z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span></span>`;
    b.querySelector('span').textContent = phrase.text;
    b.addEventListener('click', () => {
      if (phrase.digits) {
        typeInput.value = `${phrase.text} `;
        typeInput.focus();
        return;
      }
      speak(phrase.text);
      if (phrase.sign) {
        const sign = SIGNS.find((s) => s.id === phrase.sign);
        playSign(sign, { caption: phrase.text });
      } else {
        setCaption(phrase.text);
      }
      if (navigator.vibrate) navigator.vibrate(8);
    });
    frag.appendChild(b);
  }
  callBoard.appendChild(frag);
}

function setMode(mode) {
  state.mode = mode;
  const isCall = mode === 'call';
  modeTalk.setAttribute('aria-selected', String(!isCall));
  modeCall.setAttribute('aria-selected', String(isCall));
  callbar.hidden = !isCall;
  chips.hidden = isCall;
  callBoard.hidden = !isCall;
  footnote.textContent = isCall
    ? 'نسخة تجريبية: المكالمة على تليفونك، والتطبيق بيكتب وينطق ويشير من قايمة جمل محددة.'
    : 'نسخة تجريبية للعرض: الأفاتار بيشير ١٠ جمل محددة بس، مش ترجمة إشارة كاملة.';
  if (isCall) {
    captionYou.hidden = captionYou.hidden || !captionYou.textContent;
    setCaption('المكالمة بتبدأ. الطرف التاني هيتسمع هنا، وانت بتختار جملة تتقال بصوت عالي.', 'idle');
    if (!state.wantListen) startRecognition({ silent: true });
    if (selfview.dataset.state === 'off') startCamera();
  } else {
    setCaption('اضغط الميكروفون واتكلم… الكلام هيظهر هنا.', 'idle');
  }
}

/* ------------------------------------------------------------------ */
/* ربط الأحداث                                                         */
/* ------------------------------------------------------------------ */

micBtn.addEventListener('click', toggleMic);
modeTalk.addEventListener('click', () => setMode('talk'));
modeCall.addEventListener('click', () => setMode('call'));
camBtn.addEventListener('click', startCamera);

typeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = typeInput.value.trim();
  if (!text) return;
  typeInput.value = '';
  if (state.mode === 'call') {
    speak(text);
    const sign = matchPhrase(text);
    if (sign) playSign(sign, { caption: text });
    else setCaption(text);
  } else {
    handleText(text);
  }
  typeInput.blur();
});

const sheet = $('sheet');
$('aboutBtn').addEventListener('click', () => {
  sheet.hidden = false;
});
$('sheetClose').addEventListener('click', () => {
  sheet.hidden = true;
});
sheet.addEventListener('click', (event) => {
  if (event.target === sheet) sheet.hidden = true;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') sheet.hidden = true;
});

renderChips();
renderCallBoard();

/* ------------------------------------------------------------------ */
/* أدوات اختبار (مش جزء من واجهة المستخدم)                             */
/* ------------------------------------------------------------------ */

window.__josoor = {
  setMode,
  playSign: (id) => playSign(SIGNS.find((s) => s.id === id)),
  setCaption,
  speak,
};

const test = new URLSearchParams(location.search).get('test');
if (test) {
  setTimeout(() => {
    const [kind, value] = test.split(':');
    if (kind === 'sign') {
      const sign = SIGNS.find((s) => s.id === value);
      if (sign) playSign(sign, { caption: sign.label });
    } else if (kind === 'listening') {
      startRecognition({ silent: true });
      setCaption('أهلاً، إزيك؟ أنا اسمي محمود وكنت بستفسر عن الميعاد.', 'interim');
    } else if (kind === 'call') {
      setMode('call');
    } else if (kind === 'pose') {
      const [id, index] = String(value || '').split('.');
      const anim = ANIMATIONS[id];
      if (anim) {
        const stepIndex = Math.min(anim.length - 1, Number(index) || 0);
        avatar.showPose(anim[stepIndex].to);
      }
    } else if (kind === 'camera') {
      startCamera();
    } else if (kind === 'speak') {
      setMode('call');
      captionYou.hidden = false;
      captionYou.textContent = 'أنت: أنا أصم، ممكن نتكلم بالكتابة؟';
      setCaption('أهلاً، أنا أصم وبستخدم التطبيق ده عشان أتكلم معاك.');
    }
  }, 500);
}
