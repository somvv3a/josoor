// تواصل — منطق الواجهة: تعرّف الكلام، الأفاتار، وضع المكالمة، الكاميرا.
import { SIGNS } from './signs.js?v=20261223-2308';
import { planFor, DICTIONARY } from './dictionary.js?v=20261223-2308';
import { replyFor, DEFAULT_REPLY, REPLY_SIGNS } from './replies.js?v=20261223-2308';
import { ESL_LABELS } from './esl-labels.js?v=20261223-2308';
import { normalise as normaliseVec, addSampleChunks, taughtSigns, removeSign, taughtCount, trainingRows, trainForest, predictForest, saveForest, loadForest, measure } from './personal.js?v=20261223-2308';
import { loadClips, clipUrl } from './clips.js?v=20261223-2308';
import { createAvatar, ANIMATIONS, animationDuration } from './avatar.js?v=20261223-2308';

const $ = (id) => document.getElementById(id);

const canvas = $('avatarCanvas');
const avatar = createAvatar(canvas);
if (!avatar) {
  const hint = $('avatarHint');
  hint.hidden = false;
  hint.textContent = 'المتصفح ده مش قادر يعرض الشخصية. جرّب كروم على تليفون أو لابتوب.';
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
  // إعادة تشغيل حركة الظهور مع كل جملة جديدة
  captionText.classList.remove('swap');
  void captionText.offsetWidth;
  captionText.classList.add('swap');
}

function showSignLabel(label) {
  captionSign.hidden = false;
  captionSign.textContent = `الشخصية بتشير: ${label}`;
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

let seqTimer = null;

/**
 * خطة الإشارة: جملة كاملة لو موجودة، وإلا كلمة كلمة بترتيب الكلام.
 * مفيش قواعد لغة إشارة هنا، والكلمات اللي مش في القاموس بتتكتب بس.
 */
function playPlan(plan) {
  if (!plan || !plan.items || !plan.items.length) return;
  if (plan.phrase) {
    playSign(plan.phrase);
    return;
  }
  clearTimeout(seqTimer);
  const items = plan.items;
  let i = 0;
  const stepOnce = () => {
    if (i >= items.length) {
      seqTimer = setTimeout(() => { captionSign.hidden = true; }, 1500);
      return;
    }
    const item = items[i++];
    avatar.play(item.sign);
    showSignLabel(items.length > 1 ? `${item.label} · ${i}/${items.length}` : item.label);
    const dur = Math.min(2600, (animationDuration(item.sign) || 900) + 240);
    seqTimer = setTimeout(stepOnce, dur);
  };
  stepOnce();
}

function handleText(text, opts = {}) {
  if (!text || !text.trim()) return;
  if (opts.caption !== false) setCaption(text);
  playPlan(planFor(text));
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
    playPlan(planFor(text));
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
    if (selfview.dataset.state !== 'on') startCamera();
  }
}

/* ------------------------------------------------------------------ */
/* الكاميرا                                                            */
/* ------------------------------------------------------------------ */

let camStream = null;
let camBusy = false;
let camAskTimer = null;

const CAM_TILE = {
  idle: 'دوس<br/>لتشغيل<br/>الكاميرا',
  asking: 'بنجهّز<br/>الكاميرا…',
  denied: 'الكاميرا<br/>مرفوضة',
  error: 'الكاميرا<br/>مش شغالة',
};

const CAM_ERRORS = {
  NotAllowedError: 'الكاميرا مرفوضة. دوس على علامة القفل جنب اللينك في المتصفح، اسمح بالكاميرا، وبعدين دوس على المربع تاني.',
  PermissionDeniedError: 'الكاميرا مرفوضة. دوس على علامة القفل جنب اللينك في المتصفح، اسمح بالكاميرا، وبعدين دوس على المربع تاني.',
  NotFoundError: 'مفيش كاميرا متاحة على الجهاز ده.',
  DevicesNotFoundError: 'مفيش كاميرا متاحة على الجهاز ده.',
  NotReadableError: 'الكاميرا مشغولة بتطبيق تاني. اقفل التطبيقات اللي بتستخدمها وجرب تاني.',
  TrackStartError: 'الكاميرا مشغولة بتطبيق تاني. اقفل التطبيقات اللي بتستخدمها وجرب تاني.',
  OverconstrainedError: 'الكاميرا مش بتدعم الإعدادات المطلوبة.',
  SecurityError: 'المتصفح منع الكاميرا على الصفحة دي.',
  AbortError: 'المتصفح وقف تشغيل الكاميرا.',
};

const CAM_ASKING = 'بنسأل على إذن الكاميرا… دوس "سماح" لما المتصفح يسألك.';

function setIdleCaption() {
  setCaption(
    state.mode === 'call'
      ? 'المكالمة بتبدأ. الطرف التاني هيتسمع هنا، وانت بتختار جملة تتقال بصوت عالي.'
      : 'اضغط الميكروفون واتكلم… الكلام هيظهر هنا.',
    'idle'
  );
}

/** رسالة الكاميرا: في وضع المكالمة بتتحط في شريط المكالمة، عشان الكابشن يفضل لكلام المكالمة. */
function camNote(message) {
  if (!message) return;
  if (state.mode === 'call') {
    callbar.hidden = false;
    callbarText.textContent = message;
  } else {
    setCaption(message, 'idle');
  }
}

function setCamState(next, message) {
  if (next === 'on') {
    if (captionText.textContent === CAM_ASKING) setIdleCaption();
    if (state.mode === 'call' && callbarText.textContent.indexOf('الكاميرا') === 0) {
      callbarText.textContent = 'المكالمة على سبيكر تليفونك — التطبيق مساعد جنبها';
    }
  }
  selfview.dataset.state = next;
  selfview.setAttribute('aria-busy', next === 'asking' ? 'true' : 'false');
  const label = camBtn.querySelector('span');
  if (label) label.innerHTML = CAM_TILE[next] || CAM_TILE.error;
  setRecogVisible(next === 'on' && state.mode !== 'call');
  updateGuide({ ok: false });
  if (next === 'on' && state.mode !== 'call') startSignRecognition();
  else if (next !== 'on') stopSignRecognition();
  camNote(message);
}

function camFail(kind, err) {
  const name = (err && (err.name || err.code)) || 'unknown';
  const text = CAM_ERRORS[name] || 'حصل خطأ في تشغيل الكاميرا.';
  setCamState(kind);
  camNote(text);
}

function detachCam() {
  stopSignRecognition();
  if (camStream) {
    camStream.getTracks().forEach((t) => { try { t.stop(); } catch (e) { /* ignore */ } });
    camStream = null;
  }
  try { selfcam.srcObject = null; } catch (e) { /* ignore */ }
}

async function startCamera() {
  if (camBusy) return;
  if (selfview.dataset.state === 'on') {
    if (selfcam.paused) { const p = selfcam.play(); if (p && p.catch) p.catch(() => {}); }
    return;
  }
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    setCamState('error', 'المتصفح ده مش بيدعم الكاميرا جوه الصفحة. افتح اللينك في كروم أو سفاري. (mediaDevices غير متاح)');
    return;
  }
  camBusy = true;
  detachCam();
  setCamState('asking', CAM_ASKING);
  clearTimeout(camAskTimer);
  camAskTimer = setTimeout(() => {
    if (selfview.dataset.state === 'asking') {
      setCaption('لسه مستنيين إذن الكاميرا. لو مفيش رسالة ظهرت، دوس على المربع تاني أو افتح إعدادات الموقع من علامة القفل.', 'idle');
    }
  }, 12000);
  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
  } catch (err) {
    if (err && (err.name === 'OverconstrainedError' || err.name === 'NotFoundError')) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } catch (err2) {
        camBusy = false;
        camFail(err2 && err2.name === 'NotAllowedError' ? 'denied' : 'error', err2);
        return;
      }
    } else {
      camBusy = false;
      camFail(err && err.name === 'NotAllowedError' ? 'denied' : 'error', err);
      return;
    }
  }
  camBusy = false;
  await attachCam(stream);
}

async function attachCam(stream) {
  camStream = stream;
  selfcam.muted = true;
  selfcam.setAttribute('muted', '');
  selfcam.setAttribute('playsinline', '');
  selfcam.setAttribute('webkit-playsinline', '');
  selfcam.setAttribute('autoplay', '');
  selfcam.srcObject = stream;
  setCamState('on');                       // show the video element first
  const tryPlay = () => {
    const p = selfcam.play();
    if (p && p.catch) p.catch(() => {});
  };
  selfcam.onloadedmetadata = tryPlay;
  tryPlay();
  // never tear the stream down on a slow device: just keep nudging play()
  const started = Date.now();
  const check = () => {
    if (selfcam.readyState >= 2 && !selfcam.paused) return;
    tryPlay();
    if (Date.now() - started > 3000) {
      setCaption('لو مربع الكاميرا لسه أسود، دوس عليه تاني. (الصورة مش بتتقدّم)', 'idle');
      return;
    }
    setTimeout(check, 400);
  };
  setTimeout(check, 400);
  stream.getVideoTracks().forEach((track) => {
    track.addEventListener('ended', () => {
      detachCam();
      setCamState('idle');
      setCaption('الكاميرا اتقفلت.', 'idle');
    });
  });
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

/* ------------------------------------------------------------------ */
/* الكاميرا → إشارة → رد الشخصية                                       */
/* ------------------------------------------------------------------ */

const recogNote = $('recogNote');
const speakToggle = $('speakToggle');
const frameGuide = $('frameGuide');
const seeBadge = $('seeBadge');
const recogStrip = $('recogStrip');

function signById(id) {
  return DICTIONARY.find((e) => e.sign === id) || null;
}

function findSign(raw) {
  if (!raw) return null;
  const key = String(raw).trim().toLowerCase();
  return (
    DICTIONARY.find((e) => e.sign === key) ||
    DICTIONARY.find((e) => e.label === String(raw).trim()) ||
    null
  );
}

/**
 * نص واحد بيدخل من الكاميرا (أو من شريط المحاكاة): إشارة اتشافت.
 * الشخصية بترد عليها بالإشارة، والرد بيتكتب في الكابشن.
 */
function onSignRecognised(raw, confidence = 1) {
  const entry = findSign(raw);
  const reply = entry ? replyFor(entry.sign) : null;
  const text = reply ? reply.text : DEFAULT_REPLY.text;

  captionYou.hidden = false;
  captionYou.textContent = entry
    ? `الكاميرا شافت: ${entry.label}`
    : 'الكاميرا شافت إشارة مش في القاموس';
  setCaption(text);
  playPlan(planFor(text));
  if (navigator.vibrate) navigator.vibrate(10);
  return { sign: entry ? entry.sign : null, text, confidence };
}

/* --- التعرف الحقيقي: كاميرا → MediaPipe → الموديل → إشارة --- */

let eslModel = null;
let eslSession = null;
let eslBusy = false;

/* --- نطق الرد: صوت عربي مصري، مع كتم --- */

let replyMuted = false;

function arabicVoices() {
  return voices.filter((v) => /^ar/i.test(v.lang || ''));
}

/** أفضل صوت عربي متاح: ar-EG الأول، وبعده أي ar-EG، وبعده أي عربي. */
function bestArabicVoice() {
  const list = arabicVoices();
  if (!list.length) return null;
  return (
    list.find((v) => /^ar[-_]EG$/i.test(v.lang)) ||
    list.find((v) => /^ar[-_]eg/i.test(v.lang)) ||
    list.find((v) => /^ar/i.test(v.lang)) ||
    null
  );
}

function speakReply(text) {
  const clean = String(text || '').trim();
  if (!clean || replyMuted || !synth) return false;
  const voice = bestArabicVoice();
  // مفيش صوت عربي على الجهاز: منقراش عربي بصوت إنجليزي، بنسيب المكتوب وبس
  if (!voice && !arabicVoices().length) return false;
  try {
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(spellDigits(clean));
    if (voice) utter.voice = voice;
    utter.lang = 'ar-EG';
    utter.rate = 0.95;
    utter.pitch = 1;
    synth.speak(utter);
    return true;
  } catch (e) {
    return false;   // النطق مش متاح؟ الرد مكتوب وبيتشير عادي
  }
}

function setReplyMuted(muted) {
  replyMuted = muted;
  if (muted && synth) synth.cancel();
  if (speakToggle) {
    speakToggle.setAttribute('aria-pressed', String(!muted));
    speakToggle.textContent = muted ? 'صامت — الرد مكتوب بس' : 'الرد بصوت';
    speakToggle.dataset.muted = muted ? '1' : '0';
  }
}

/* --- دليل التأطير: بنوريه لحد ما الكتفين والإيدين يبانوا --- */

function updateGuide(cover) {
  const ok = !!(cover && cover.ok);
  if (frameGuide) frameGuide.hidden = ok || selfview.dataset.state !== 'on';
  if (seeBadge) {
    if (selfview.dataset.state !== 'on') {
      seeBadge.hidden = true;
    } else {
      seeBadge.hidden = false;
      seeBadge.dataset.ok = ok ? '1' : '0';
      seeBadge.textContent = ok ? 'شايف إيديك ✓' : 'مش شايف إيديك';
    }
  }
}

function setRecogStatus(message) {
  if (!recogNote) return;
  recogNote.hidden = !message;
  recogNote.textContent = message || '';
}

async function startSignRecognition() {
  if (eslSession || eslBusy) return;
  if (selfview.dataset.state !== 'on') return;
  eslBusy = true;
  setRecogStatus('بنجهّز التعرف على الإشارة… أول مرة بتاخد ثواني.');
  try {
    const esl = await import('./esl.js?v=20261223-2308');
    if (!eslModel) eslModel = await esl.loadModel('./model/esl_forest_small.bin?v=20261223-2308');
    eslSession = await esl.createSignSession({
      video: selfcam,
      onStatus: setRecogStatus,
      onSign: handleCameraSign,
      blend: blendWithPersonal,
      onNear: ({ candidates }) => {
        const names = (candidates || [])
          .map((c) => ESL_LABELS[c.classIndex])
          .filter(Boolean)
          .map((m) => m.ar);
        if (names.length >= 2) {
          setRecogStatus(`مش متأكد: ${names[0]} ولا ${names[1]}؟ قرّب إيدك وثبّت إشارتك ثانيتين.`);
        } else if (names.length === 1) {
          setRecogStatus(`يمكن ${names[0]}؟ قرّب إيدك ووريني تاني.`);
        } else {
          setRecogStatus('قرّب إيدك ووريني إيديك تاني.');
        }
      },
      onTick: ({ frames, cover }) => {
        updateGuide(cover);
        if (frames === 1) setRecogStatus('جاري التعرف… كمّل إشارتك.');
      },
      onCoverage: (c) => updateGuide(c),
    });
    await eslSession.start(eslModel);
  } catch (err) {
    setRecogStatus('متصفحك مش قادر يشغّل التعرف على الإشارة. جرّب كروم أو سفاري الحديث، أو اكتب الجملة تحت.');
  } finally {
    eslBusy = false;
  }
}

function stopSignRecognition() {
  if (eslSession) eslSession.stop();
  eslSession = null;
}

// المطابقة الشخصية (أقرب عيّنة) متوقفة عن قصد لحد ما الموديل الشخصي يوصل:
// القياس عليها كان ٤٩.٨٪ بعيّنة واحدة و٦٣.٤٪ بخمس، ومش عايزين نستبدل نتيجة الموديل بنتيجة أضعف.
// العيّنات بتتخزن زي ما هي، والتفعيل سطر واحد لما توصل المواصفات الجديدة.
function handleCameraSign(result) {
  let meta = ESL_LABELS[result.classIndex] || null;
  let conf = result.confidence || 0;
  // الغابة الشخصية بتدخل في القرار عن طريق blendWithPersonal قبل كده،
  // فمش بنستبدل نتيجة القرار هنا تاني (عشان قواعد الثقة تفضل هي الحاكمة).
  const pct = Math.round((conf || 0) * 100);
  const entry = meta && meta.sign ? signById(meta.sign) : null;
  const reply = entry ? replyFor(entry.sign) : null;
  const text = reply
    ? reply.text
    : meta
      ? `شفت إشارتك: ${meta.ar}. ممكن تكتبها هنا؟`
      : DEFAULT_REPLY.text;

  captionYou.hidden = false;
  const pctAr = String(pct).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) + '٪';
  captionYou.textContent = meta ? `الكاميرا شافت: ${meta.ar} · ${pctAr}` : `الكاميرا شافت إشارة · ${pctAr}`;
  setCaption(text);
  // الرد: مقطع حقيقي لو الإشارة ليها مقطع، وإلا الشخصية المرسومة بتشير الرد
  const clipWanted = entry ? entry.sign : null;
  if (clipWanted) {
    playReplyClip(clipWanted).then((played) => { if (!played) playPlan(planFor(text)); });
  } else {
    playPlan(planFor(text));
  }
  speakReply(text);
  if (navigator.vibrate) navigator.vibrate(12);
  setRecogStatus(meta ? `آخر إشارة: ${meta.ar} · ${pctAr}` : '');
}
/* --- مقطع الإشارة الحقيقي (لو موجود) بدل الشخصية المرسومة --- */

const replyClip = $('replyClip');
const creditLine = $('creditLine');
let clipMap = null;

async function ensureClips() {
  if (!clipMap) {
    clipMap = await loadClips();
    if (clipMap.size && creditLine) creditLine.hidden = false;
  }
  return clipMap;
}

async function playReplyClip(signId) {
  if (!replyClip || !signId) return false;
  const map = await ensureClips();
  const item = map.get(signId);
  if (!item) return false;
  replyClip.src = clipUrl(item);
  replyClip.hidden = false;
  if (canvas) canvas.classList.add('covered');
  const restore = () => {
    replyClip.hidden = true;
    replyClip.removeAttribute('src');
    if (canvas) canvas.classList.remove('covered');
  };
  replyClip.onended = restore;
  replyClip.onerror = restore;
  try { await replyClip.play(); } catch (e) { restore(); return false; }
  clearTimeout(playReplyClip.timer);
  playReplyClip.timer = setTimeout(restore, Math.max(1500, (Number(item.seconds) || 3) * 1000 + 500));
  return true;
}

/* ------------------------------------------------------------------ */
/* علّمني إشاراتك: عيّنات منه هو، على الجهاز                            */
/* ------------------------------------------------------------------ */

const teachPanel = $('teachPanel');
const teachList = $('teachList');
const teachProgress = $('teachProgress');
const teachHint = $('teachHint');
const teachBtn = $('teachBtn');
const teachTrainBtn = $('teachTrain');
let teaching = false;

function refreshTeachProgress() {
  const n = taughtCount();
  if (teachProgress) {
    let line = n ? `علّمتني ${n} من ${ESL_LABELS.length} إشارة.` : 'لسه ما علّمتنيش حاجة.';
    if (lastTrain && lastTrain.acc != null) {
      line += ` دقة تقديرية ${Math.round(lastTrain.acc * 100)}٪.`;
    }
    teachProgress.textContent = line;
  }
  if (!teachList) return;
  const mine = new Map(taughtSigns().map((t) => [t.id, t.samples]));
  for (const row of teachList.querySelectorAll('.teach-row')) {
    const id = row.dataset.sign;
    const n = mine.get(id) || 0;
    row.dataset.done = n ? '1' : '0';
    const small = row.querySelector('small');
    if (small) small.textContent = n ? `${n} عيّنة` : 'مش متعلّمة';
  }
}

function buildTeachList() {
  if (!teachList) return;
  const frag = document.createDocumentFragment();
  for (const label of ESL_LABELS) {
    const row = document.createElement('div');
    row.className = 'teach-row';
    row.dataset.sign = String(label.id);
    row.dataset.done = '0';
    row.innerHTML = `<strong></strong><small>مش متعلّمة</small><button type="button" data-act="rec">علّم</button><button type="button" data-act="del">امسح</button>`;
    row.querySelector('strong').textContent = label.ar;
    row.querySelector('[data-act="rec"]').addEventListener('click', () => teachSign(row, label));
    row.querySelector('[data-act="del"]').addEventListener('click', () => {
      removeSign(String(label.id));
      refreshTeachProgress();
    });
    frag.appendChild(row);
  }
  teachList.appendChild(frag);
  refreshTeachProgress();
}

/* --- تدريب الموديل الشخصي في المتصفح --- */

let personalForest = null;
let lastTrain = null;

function personalReadyCounts() {
  const counts = {};
  for (const t of taughtSigns()) counts[String(t.id)] = t.samples;
  return counts;
}

async function trainPersonal({ measureNow = false } = {}) {
  const rows = trainingRows();
  if (rows.length < 8) { lastTrain = { rows: rows.length, skipped: true }; return lastTrain; }
  teachHint.textContent = 'بجهّز الموديل…';
  await new Promise((r) => setTimeout(r, 30));      // نخلي الشاشة ترسم الحالة الأول
  const t0 = performance.now();
  const forest = trainForest(rows);
  const ms = Math.round(performance.now() - t0);
  saveForest(forest);
  personalForest = forest;
  const acc = measureNow ? measure(rows, 12) : null;
  lastTrain = { rows: rows.length, trees: forest.trees.length, ms, acc };
  refreshTeachProgress();
  return lastTrain;
}

function personalGuess(chunks) {
  if (!personalForest || !chunks || !chunks.length) return null;
  const counts = personalReadyCounts();
  const votes = {};
  for (const c of chunks) {
    const g = predictForest(personalForest, normaliseVec(c));
    if (g && g.label) votes[g.label] = (votes[g.label] || 0) + g.score;
  }
  let best = null;
  for (const k in votes) if (!best || votes[k] > votes[best]) best = k;
  if (!best) return null;
  const score = votes[best] / chunks.length;
  if ((counts[best] || 0) < 2) return null;      // أقل من عيّنتين = منعتمدش عليه
  if (score < 0.6) return null;
  return { signId: best, score };
}

/**
 * خلط احتمالات الموديل الجاهز مع الغابة الشخصية بتاعته.
 * وزنه ٠.٦ لو الفئة اللي رشّحها عنده عيّنتين على الأقل؛ غير كده الموديل الجاهز لوحده.
 * بيرجّع توزيع احتمالي بنفس الطول عشان قواعد الثقة تشتغل زي ما هي.
 */
function blendWithPersonal(corpusScores, chunkTops, chunks) {
  const out = Float32Array.from(corpusScores);
  if (!personalForest || !chunks || !chunks.length) return out;
  const counts = personalReadyCounts();
  const votes = new Float32Array(out.length);
  for (const c of chunks) {
    const g = predictForest(personalForest, normaliseVec(c));
    if (!g || !g.label) continue;
    const i = Number(g.label);
    if (Number.isFinite(i) && i >= 0 && i < out.length) votes[i] += (g.score || 0) / chunks.length;
  }
  let best = -1;
  for (let i = 0; i < votes.length; i++) if (votes[i] > 0 && (best < 0 || votes[i] > votes[best])) best = i;
  if (best < 0 || (counts[String(best)] || 0) < 2) return out;
  const w = 0.6;
  for (let i = 0; i < out.length; i++) out[i] = (1 - w) * out[i] + w * votes[i];
  return out;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function teachSign(row, label) {
  if (teaching) return;
  if (!eslSession || selfview.dataset.state !== 'on') {
    teachHint.textContent = 'شغّل الكاميرا الأول من مربع الكاميرا، وبعدين علّمني.';
    return;
  }
  teaching = true;
  row.dataset.recording = '1';
  const btn = row.querySelector('[data-act="rec"]');
  const old = btn.textContent;
  btn.disabled = true;
  try {
    for (let i = 1; i <= 3; i++) {
      for (const n of [3, 2, 1]) {
        teachHint.textContent = `استعد… ${n}`;
        await wait(700);
      }
      teachHint.textContent = `إشير دلوقتي — عيّنة ${i} من ٣`;
      const rec = await eslSession.record();
      if (!rec.coverage.ok) {
        const why = rec.coverage.reason;
        teachHint.textContent =
          why === 'edge' ? 'إيدك طالعة بره الكادر — خلّي كفك كله باين جوّه الإطار، وهنعيد العيّنة.'
          : why === 'far' ? 'إيدك بعيدة عن الكاميرا — قرّب شوية، وهنعيد العيّنة.'
          : why === 'nohands' ? 'مش شايف إيديك — بيّن كفك للكاميرا، وهنعيد العيّنة.'
          : 'كتفك مش باين — ابعد الموبايل شوية، وهنعيد العيّنة.';
        i -= 1;
        await wait(1400);
        continue;
      }
      addSampleChunks(String(label.id), label.ar, rec.chunks);
      teachHint.textContent = `تم ✓ (${i} من ٣)`;
      refreshTeachProgress();
      await wait(500);
    }
    teachHint.textContent = `خلصت «${label.ar}». بجهّز الموديل…`;
    await trainPersonal();
    teachHint.textContent = `خلصت «${label.ar}». جرّبها في الكاميرا.`;
  } catch (e) {
    teachHint.textContent = 'حصلت مشكلة في التسجيل. جرّب تاني.';
  } finally {
    row.dataset.recording = '0';
    btn.disabled = false;
    btn.textContent = old;
    teaching = false;
  }
}

if (teachBtn && teachPanel) {
  teachBtn.addEventListener('click', () => {
    teachPanel.hidden = false;
    if (!teachList.childElementCount) buildTeachList();
    else refreshTeachProgress();
  });
}
if (teachTrainBtn) teachTrainBtn.addEventListener('click', () => { trainPersonal({ measureNow: true }); });
const teachClose = $('teachClose');
if (teachClose) teachClose.addEventListener('click', () => { teachPanel.hidden = true; });
if (teachPanel) teachPanel.addEventListener('click', (e) => { if (e.target === teachPanel) teachPanel.hidden = true; });

function setRecogVisible(on) {
  if (recogNote) recogNote.hidden = !on;
  if (recogStrip) recogStrip.hidden = !on;
  // والكاميرا شغالة، شريط الإشارات بيحل محل شرائح الجمل عشان مفيش سطرين متكررين
  if (chips) chips.hidden = on || state.mode === 'call';
}

function renderRecogStrip() {
  if (!recogStrip) return;
  const frag = document.createDocumentFragment();
  for (const id of REPLY_SIGNS) {
    const sign = signById(id);
    if (!sign) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip recog-chip';
    b.textContent = sign.label;
    b.dataset.sign = id;
    b.addEventListener('click', () => onSignRecognised(id));
    frag.appendChild(b);
  }
  recogStrip.appendChild(frag);
}

// الواجهة اللي موديل التعرف (ESL-55) بينادي عليها لما يتوصل.
window.JosoorSigns = {
  push: onSignRecognised,
  vocabulary: () => REPLY_SIGNS.slice(),
};

function setMode(mode) {
  state.mode = mode;
  document.documentElement.dataset.mode = mode;
  const isCall = mode === 'call';
  modeTalk.setAttribute('aria-selected', String(!isCall));
  modeCall.setAttribute('aria-selected', String(isCall));
  callbar.hidden = !isCall;
  chips.hidden = isCall;
  setRecogVisible(selfview.dataset.state === 'on' && !isCall);
  callBoard.hidden = !isCall;
  footnote.textContent = isCall
    ? 'نسخة تجريبية: المكالمة على تليفونك، والتطبيق بيكتب وينطق ويشير من قايمة جمل محددة.'
    : 'نسخة تجريبية: الشخصية بتشير قاموس محدود من الكلمات والجمل، ومش ترجمة إشارة كاملة.';
  if (isCall) {
    captionYou.hidden = captionYou.hidden || !captionYou.textContent;
    setCaption('المكالمة بتبدأ. الطرف التاني هيتسمع هنا، وانت بتختار جملة تتقال بصوت عالي.', 'idle');
    if (!state.wantListen) startRecognition({ silent: true });
    if (selfview.dataset.state !== 'on') startCamera();
  } else {
    setCaption('اضغط الميكروفون واتكلم… الكلام هيظهر هنا.', 'idle');
  }
}

/* ------------------------------------------------------------------ */
/* ربط الأحداث                                                         */
/* ------------------------------------------------------------------ */

if (speakToggle) {
  speakToggle.addEventListener('click', () => setReplyMuted(!replyMuted));
}
micBtn.addEventListener('click', toggleMic);
modeTalk.addEventListener('click', () => setMode('talk'));
modeCall.addEventListener('click', () => setMode('call'));
selfview.addEventListener('click', (event) => { event.preventDefault(); startCamera(); });

typeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = typeInput.value.trim();
  if (!text) return;
  typeInput.value = '';
  if (state.mode === 'call') {
    speak(text);
    playPlan(planFor(text));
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
renderRecogStrip();
personalForest = loadForest();

/* ------------------------------------------------------------------ */
/* أزرار الشريط السفلي                                                 */
/* ------------------------------------------------------------------ */

const voiceBtn = $('voiceBtn');
if (voiceBtn) {
  voiceBtn.addEventListener('click', () => {
    const text = captionText.textContent.trim();
    if (text) speak(text);
  });
}

const signsBtn = $('signsBtn');
if (signsBtn) {
  signsBtn.addEventListener('click', () => {
    const isCall = state.mode === 'call';
    const strip = isCall ? callBoard : chips;
    // لو الكاميرا شغالة شرائح الجمل بتكون مخفية — الزر بيرجّعها
    if (!isCall && chips) chips.hidden = false;
    if (strip && strip.scrollIntoView) {
      strip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
    // وبيشير أول جملة على طول، عشان الزرار يعمل حاجة ظاهرة مش بس يمرّر
    if (!isCall && chips) {
      const first = chips.querySelector('.chip');
      if (first) first.click();
    }
  });
}

const cameraBtn = $('cameraBtn');
if (cameraBtn) cameraBtn.addEventListener('click', () => { startCamera(); });

const menuBtn = $('menuBtn');
if (menuBtn) menuBtn.addEventListener('click', () => { sheet.hidden = false; });

function fakeCam() {
  const c = document.createElement('canvas');
  c.width = 320; c.height = 426;
  const g = c.getContext('2d');
  let n = 0;
  setInterval(() => {
    n += 6;
    g.fillStyle = '#0e3b46'; g.fillRect(0, 0, 320, 426);
    g.fillStyle = '#f2c14e'; g.beginPath();
    g.arc(160 + Math.sin(n / 20) * 60, 200, 46, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.font = '28px sans-serif'; g.textAlign = 'center';
    g.fillText('TEST CAM', 160, 330);
  }, 50);
  attachCam(c.captureStream(15));
}

/* ------------------------------------------------------------------ */
/* أدوات اختبار (مش جزء من واجهة المستخدم)                             */
/* ------------------------------------------------------------------ */

window.__josoor = {
  setMode,
  cameraSign: (index, confidence = 0.8) => handleCameraSign({ classIndex: index, confidence }),
  trainPersonal: (m) => trainPersonal({ measureNow: !!m }),
  personalStats: () => lastTrain,
  personalGuessFor: (chunks) => personalGuess(chunks),
  signInfo: (id) => REPLY_SIGNS.indexOf(id),
  playSign: (id) => playSign(SIGNS.find((s) => s.id === id)),
  setCaption,
  speak,
};

const test = new URLSearchParams(location.search).get('test');
if (test) {
  setTimeout(() => {
    const [kind, value] = test.split(':');
    if (kind === 'reply') {
      onSignRecognised(value || 'hello');
    } else if (kind === 'sign') {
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
    } else if (kind === 'tapcamera') {
      document.getElementById('selfview').click();
    } else if (kind === 'fakecam') {
      fakeCam();
    } else if (kind === 'flow') {
      fakeCam();
      setTimeout(() => onSignRecognised(value || 'moya'), 1200);
    } else if (kind === 'seqdemo') {
      const demo = 'انا عايز مياه لو سمحت';
      setCaption(demo);
      playPlan(planFor(demo));
    } else if (kind === 'seq') {
      setCaption(value || '');
      playPlan(planFor(value || ''));
    } else if (kind === 'speak') {
      setMode('call');
      captionYou.hidden = false;
      captionYou.textContent = 'أنت: أنا أصم، ممكن نتكلم بالكتابة؟';
      setCaption('أهلاً، أنا أصم وبستخدم التطبيق ده عشان أتكلم معاك.');
    }
  }, 500);
}
