import { LANG_CONFIG } from './i18n.js';
import { parseCommand } from './commands.js';
import {
  isSpeechRecognitionSupported,
  speak,
  startListening,
  stopSpeaking
} from './speech.js';
import { DEMO_SCRIPTS } from './demo.js';

const state = {
  step: 0, // 0=Lang, 1=Problem, 2=Dept, 3=Period, 4=Name, 5=Address, 6=Confirm, 7=Result
  language: 'en',
  problem: '',
  departmentId: '',
  departmentName: '',
  period: '',
  name: '',
  address: '',
  authorities: [],
  draftResult: null,
  listening: false,
  readingLetter: false,
  activeRec: null,
  demoRunning: false,
  returnToConfirmAfterEdit: false
};

// DOM elements
const els = {
  tagline: document.getElementById('tagline'),
  aiBadge: document.getElementById('ai-badge'),
  demoLangSelect: document.getElementById('demo-lang-select'),
  demoBtn: document.getElementById('demo-btn'),
  browserBanner: document.getElementById('browser-banner'),
  progressSteps: document.getElementById('progress-steps'),
  alertBox: document.getElementById('alert-box'),
  stepLanguage: document.getElementById('step-language'),
  stepVoice: document.getElementById('step-voice'),
  stepResult: document.getElementById('step-result'),
  stepPill: document.getElementById('step-pill'),
  stepTitle: document.getElementById('step-title'),
  promptText: document.getElementById('prompt-text'),
  waveform: document.getElementById('waveform'),
  micBtn: document.getElementById('mic-btn'),
  micStatus: document.getElementById('mic-status'),
  rerecordBtn: document.getElementById('rerecord-btn'),
  transcriptText: document.getElementById('transcript-text'),
  deptPanel: document.getElementById('dept-panel'),
  deptSelect: document.getElementById('dept-select'),
  confirmDeptBtn: document.getElementById('confirm-dept-btn'),
  confirmPanel: document.getElementById('confirm-panel'),
  confirmSummary: document.getElementById('confirm-summary'),
  confirmYesBtn: document.getElementById('confirm-yes-btn'),
  editProblemBtn: document.getElementById('edit-problem-btn'),
  editNameBtn: document.getElementById('edit-name-btn'),
  editAddressBtn: document.getElementById('edit-address-btn'),
  typedForm: document.getElementById('typed-form'),
  typedInput: document.getElementById('typed-input'),
  typedSubmitBtn: document.getElementById('typed-submit-btn'),
  skipBtn: document.getElementById('skip-btn'),
  listenBtn: document.getElementById('listen-btn'),
  pdfBtn: document.getElementById('pdf-btn'),
  copyBtn: document.getElementById('copy-btn'),
  startOverBtn: document.getElementById('start-over-btn'),
  summaryHeading: document.getElementById('summary-heading'),
  plainSummary: document.getElementById('plain-summary'),
  letterHeading: document.getElementById('letter-heading'),
  rtiLetterText: document.getElementById('rti-letter-text'),
  nextStepsTitle: document.getElementById('next-steps-title'),
  nextStepsList: document.getElementById('next-steps-list'),
  feeDisclaimer: document.getElementById('fee-disclaimer'),
  privacyNote: document.getElementById('privacy-note')
};

function cfg() {
  return LANG_CONFIG[state.language] || LANG_CONFIG.en;
}

function showError(msg) {
  if (!msg) {
    els.alertBox.classList.add('hidden');
    els.alertBox.textContent = '';
    return;
  }
  els.alertBox.textContent = msg;
  els.alertBox.classList.remove('hidden');
}

function renderProgress() {
  const labels = cfg().stepLabels;
  els.progressSteps.innerHTML = '';
  labels.forEach((label, idx) => {
    const li = document.createElement('li');
    li.className = 'progress-step';
    if (idx < state.step) li.classList.add('done');
    if (idx === state.step) li.classList.add('active');
    li.textContent = `${idx}. ${label}`;
    els.progressSteps.appendChild(li);
  });
}

function applyLocaleUi() {
  const ui = cfg().ui;
  els.tagline.textContent = ui.tagline;
  els.browserBanner.textContent = ui.browserBanner;
  els.demoBtn.textContent = ui.demoBtn;
  els.rerecordBtn.textContent = ui.reRecord;
  els.typedInput.placeholder = ui.typePlaceholder;
  els.typedSubmitBtn.textContent = ui.submitTyped;
  els.skipBtn.textContent = ui.skipBtn;
  els.confirmDeptBtn.textContent = ui.confirmDeptBtn;
  els.confirmYesBtn.textContent = ui.confirmBtn;
  els.editProblemBtn.textContent = ui.changeProblemBtn;
  els.editNameBtn.textContent = ui.changeNameBtn;
  els.editAddressBtn.textContent = ui.changeAddressBtn;
  els.listenBtn.textContent = state.readingLetter ? ui.stopAudioBtn : ui.listenBtn;
  els.pdfBtn.textContent = ui.pdfBtn;
  els.copyBtn.textContent = ui.copyBtn;
  els.startOverBtn.textContent = ui.startOverBtn;
  els.summaryHeading.textContent = ui.summaryHeading;
  els.letterHeading.textContent = ui.letterHeading;
  els.privacyNote.textContent = ui.privacyNote;
  els.feeDisclaimer.textContent = ui.feeDisclaimer;
  els.micStatus.textContent = state.listening ? ui.listening : ui.tapToSpeak;
  refreshStatusBadge();
}

async function refreshStatusBadge() {
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    const ui = cfg().ui;
    if (data.llmKeySet) {
      els.aiBadge.textContent = ui.aiOn;
      els.aiBadge.className = 'badge badge-on';
    } else {
      els.aiBadge.textContent = ui.aiOff;
      els.aiBadge.className = 'badge badge-muted';
    }
  } catch {
    els.aiBadge.textContent = cfg().ui.aiOff;
  }
}

async function loadAuthorities() {
  try {
    const res = await fetch('/api/authorities');
    const data = await res.json();
    state.authorities = data.authorities || [];
    populateDeptDropdown();
  } catch {
    state.authorities = [];
  }
}

function populateDeptDropdown() {
  els.deptSelect.innerHTML = '';
  for (const auth of state.authorities) {
    const opt = document.createElement('option');
    opt.value = auth.id;
    opt.textContent = auth.names?.[state.language] || auth.names?.en || auth.id;
    els.deptSelect.appendChild(opt);
  }
  if (state.departmentId) {
    els.deptSelect.value = state.departmentId;
  }
}

function setListeningUi(active) {
  state.listening = active;
  els.micBtn.classList.toggle('listening', active);
  els.micBtn.setAttribute('aria-pressed', String(active));
  els.waveform.classList.toggle('active', active);
  els.micStatus.textContent = active ? cfg().ui.listening : cfg().ui.tapToSpeak;
}

function stopListening() {
  if (state.activeRec) {
    state.activeRec.abort();
    state.activeRec = null;
  }
  setListeningUi(false);
}

async function goToStep(step, { speakPrompt = true } = {}) {
  stopListening();
  stopSpeaking();
  showError('');
  state.step = step;
  renderProgress();

  els.stepLanguage.classList.toggle('hidden', step !== 0);
  els.stepVoice.classList.toggle('hidden', step === 0 || step === 7);
  els.stepResult.classList.toggle('hidden', step !== 7);

  if (step === 0 || step === 7) return;

  const c = cfg();
  els.stepPill.textContent = `Step ${step} of 6`;
  els.stepTitle.textContent = c.stepLabels[step] || '';
  els.deptPanel.classList.toggle('hidden', step !== 2);
  els.confirmPanel.classList.toggle('hidden', step !== 6);
  els.skipBtn.classList.toggle('hidden', step !== 3);
  els.rerecordBtn.classList.toggle('hidden', step !== 1 || !state.problem);
  els.typedInput.value = '';

  let prompt = '';
  if (step === 2) {
    prompt = c.prompts[2](state.departmentName);
    populateDeptDropdown();
  } else if (step === 6) {
    renderConfirmSummary();
    prompt = c.prompts[6]({
      problem: state.problem,
      deptName: state.departmentName,
      period: state.period,
      name: state.name,
      address: state.address
    });
  } else {
    prompt = c.prompts[step];
  }

  els.promptText.textContent = prompt;
  els.transcriptText.textContent = getStepCurrentValue(step) || '—';

  if (speakPrompt && !state.demoRunning) {
    await speak(prompt, c.code);
  }
}

function getStepCurrentValue(step) {
  switch (step) {
    case 1: return state.problem;
    case 2: return state.departmentName;
    case 3: return state.period;
    case 4: return state.name;
    case 5: return state.address;
    default: return '';
  }
}

function renderConfirmSummary() {
  const items = [
    ['Problem', state.problem],
    ['Department', state.departmentName],
    ['Period', state.period || 'Not specified'],
    ['Name', state.name],
    ['Address', state.address]
  ];
  els.confirmSummary.innerHTML = items
    .map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`)
    .join('');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function selectLanguage(lang, { speakGreeting = true } = {}) {
  state.language = lang;
  applyLocaleUi();
  populateDeptDropdown();
  renderProgress();
  if (speakGreeting) {
    await speak(cfg().greeting, cfg().code);
  }
  await goToStep(1, { speakPrompt: speakGreeting });
}

async function matchDepartmentForProblem(problemText) {
  try {
    const res = await fetch('/api/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: problemText, language: state.language })
    });
    const data = await res.json();
    const auth = data.authority;
    if (auth) {
      state.departmentId = auth.id;
      state.departmentName = auth.names?.[state.language] || auth.names?.en || auth.id;
      return;
    }
  } catch {
    // fallback below
  }
  state.departmentId = 'general';
  state.departmentName = 'District Collectorate / General Administration';
}

async function handleUserInput(rawText, { isDemo = false } = {}) {
  const text = String(rawText || '').trim();
  if (!text) return;

  els.transcriptText.textContent = text;
  const cmd = parseCommand(text);

  if (state.step === 1) {
    state.problem = text;
    if (state.returnToConfirmAfterEdit) {
      state.returnToConfirmAfterEdit = false;
      await matchDepartmentForProblem(text);
      await goToStep(6, { speakPrompt: !isDemo });
      return;
    }
    await matchDepartmentForProblem(text);
    await goToStep(2, { speakPrompt: !isDemo });
    return;
  }

  if (state.step === 2) {
    if (cmd === 'yes') {
      await goToStep(3, { speakPrompt: !isDemo });
      return;
    }
    // Check if user spoke a department name
    const lower = text.toLowerCase();
    const matched = state.authorities.find((a) => {
      const names = Object.values(a.names || {}).map((n) => n.toLowerCase());
      const kws = [...(a.keywords?.en || []), ...(a.keywords?.hi || []), ...(a.keywords?.ml || [])].map((k) =>
        k.toLowerCase()
      );
      return names.some((n) => n.includes(lower) || lower.includes(n)) || kws.some((k) => lower.includes(k));
    });

    if (matched) {
      state.departmentId = matched.id;
      state.departmentName = matched.names?.[state.language] || matched.names?.en;
    } else {
      state.departmentId = text;
      state.departmentName = text;
    }
    await goToStep(3, { speakPrompt: !isDemo });
    return;
  }

  if (state.step === 3) {
    state.period = cmd === 'skip' ? '' : text;
    await goToStep(4, { speakPrompt: !isDemo });
    return;
  }

  if (state.step === 4) {
    state.name = text;
    if (state.returnToConfirmAfterEdit) {
      state.returnToConfirmAfterEdit = false;
      await goToStep(6, { speakPrompt: !isDemo });
      return;
    }
    await goToStep(5, { speakPrompt: !isDemo });
    return;
  }

  if (state.step === 5) {
    state.address = text;
    state.returnToConfirmAfterEdit = false;
    await goToStep(6, { speakPrompt: !isDemo });
    return;
  }

  if (state.step === 6) {
    if (cmd === 'change_name') {
      state.returnToConfirmAfterEdit = true;
      await goToStep(4, { speakPrompt: !isDemo });
      return;
    }
    if (cmd === 'change_address') {
      state.returnToConfirmAfterEdit = true;
      await goToStep(5, { speakPrompt: !isDemo });
      return;
    }
    if (cmd === 'change_problem') {
      state.returnToConfirmAfterEdit = true;
      await goToStep(1, { speakPrompt: !isDemo });
      return;
    }
    if (cmd === 'confirm' || cmd === 'yes') {
      await generateLetter({ isDemo });
    }
  }
}

async function generateLetter({ isDemo = false } = {}) {
  try {
    const res = await fetch('/api/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript: state.problem,
        language: state.language,
        department: state.departmentId || state.departmentName,
        name: state.name,
        address: state.address,
        period: state.period
      })
    });
    if (!res.ok) throw new Error('Drafting failed');
    const data = await res.json();
    state.draftResult = data;

    els.plainSummary.textContent = data.summary || '';
    els.rtiLetterText.textContent = data.letterText || '';

    els.nextStepsTitle.textContent = data.nextSteps?.title || 'What happens next';
    els.nextStepsList.innerHTML = '';
    for (const item of data.nextSteps?.items || []) {
      const li = document.createElement('li');
      li.textContent = item;
      els.nextStepsList.appendChild(li);
    }
    els.feeDisclaimer.textContent = data.nextSteps?.note || cfg().ui.feeDisclaimer;

    await goToStep(7, { speakPrompt: false });
    if (!isDemo) {
      await speak(cfg().prompts[7], cfg().code);
    }
  } catch {
    showError(cfg().errors.generic);
  }
}

async function onMicClick() {
  if (state.listening) {
    stopListening();
    return;
  }

  if (!isSpeechRecognitionSupported()) {
    showError(cfg().ui.browserBanner);
    return;
  }

  stopSpeaking();
  showError('');
  setListeningUi(true);

  const handle = startListening({
    langCode: cfg().code,
    onInterim: (interimText) => {
      els.transcriptText.textContent = interimText || '…';
    },
    onNoSpeechRetry: () => {
      showError(cfg().errors.noSpeech);
      speak(cfg().errors.noSpeech, cfg().code);
    }
  });
  state.activeRec = handle;

  try {
    const finalText = await handle.promise;
    setListeningUi(false);
    state.activeRec = null;
    await handleUserInput(finalText);
  } catch (err) {
    setListeningUi(false);
    state.activeRec = null;
    if (err.code === 'aborted') return;

    const errs = cfg().errors;
    let msg = errs.generic;
    if (err.code === 'not-allowed' || err.code === 'service-not-allowed') {
      msg = errs.micDenied;
    } else if (err.code === 'no-speech') {
      msg = errs.noSpeech;
    } else if (err.code === 'network') {
      msg = errs.network;
    }
    showError(msg);
    await speak(msg, cfg().code);
  }
}

async function runDemoMode() {
  if (state.demoRunning) return;
  const demoLang = els.demoLangSelect.value || 'ml';
  const script = DEMO_SCRIPTS[demoLang] || DEMO_SCRIPTS.ml;

  state.demoRunning = true;
  els.demoBtn.disabled = true;

  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  try {
    resetState();
    await selectLanguage(script.language, { speakGreeting: false });
    await pause(250);

    await handleUserInput(script.problem, { isDemo: true });
    await pause(300);

    await handleUserInput(script.deptReply, { isDemo: true });
    await pause(300);

    await handleUserInput(script.period, { isDemo: true });
    await pause(250);

    await handleUserInput(script.name, { isDemo: true });
    await pause(250);

    await handleUserInput(script.address, { isDemo: true });
    await pause(300);

    await handleUserInput(script.confirmReply, { isDemo: true });
  } finally {
    state.demoRunning = false;
    els.demoBtn.disabled = false;
  }
}

function resetState() {
  stopListening();
  stopSpeaking();
  state.step = 0;
  state.problem = '';
  state.departmentId = '';
  state.departmentName = '';
  state.period = '';
  state.name = '';
  state.address = '';
  state.draftResult = null;
  state.readingLetter = false;
  state.returnToConfirmAfterEdit = false;
  showError('');
}

// Event Listeners
document.querySelectorAll('.btn-lang').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectLanguage(btn.dataset.lang, { speakGreeting: true });
  });
});

els.micBtn.addEventListener('click', onMicClick);

els.rerecordBtn.addEventListener('click', () => {
  state.problem = '';
  els.transcriptText.textContent = '—';
  onMicClick();
});

els.typedForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = els.typedInput.value.trim();
  if (val) {
    els.typedInput.value = '';
    handleUserInput(val);
  }
});

els.skipBtn.addEventListener('click', () => {
  handleUserInput('skip');
});

els.confirmDeptBtn.addEventListener('click', () => {
  const selectedId = els.deptSelect.value;
  const auth = state.authorities.find((a) => a.id === selectedId);
  if (auth) {
    state.departmentId = auth.id;
    state.departmentName = auth.names?.[state.language] || auth.names?.en;
  }
  goToStep(3);
});

els.confirmYesBtn.addEventListener('click', () => handleUserInput('confirm'));
els.editProblemBtn.addEventListener('click', () => {
  state.returnToConfirmAfterEdit = true;
  goToStep(1);
});
els.editNameBtn.addEventListener('click', () => {
  state.returnToConfirmAfterEdit = true;
  goToStep(4);
});
els.editAddressBtn.addEventListener('click', () => {
  state.returnToConfirmAfterEdit = true;
  goToStep(5);
});

els.listenBtn.addEventListener('click', async () => {
  if (state.readingLetter) {
    stopSpeaking();
    state.readingLetter = false;
    els.listenBtn.textContent = cfg().ui.listenBtn;
    return;
  }
  state.readingLetter = true;
  els.listenBtn.textContent = cfg().ui.stopAudioBtn;
  await speak(state.draftResult?.summary || '', cfg().code);
  if (state.readingLetter) {
    await speak(state.draftResult?.letterText || '', 'en-IN');
  }
  state.readingLetter = false;
  els.listenBtn.textContent = cfg().ui.listenBtn;
});

els.pdfBtn.addEventListener('click', () => {
  window.print();
});

els.copyBtn.addEventListener('click', async () => {
  const text = state.draftResult?.letterText || els.rtiLetterText.textContent;
  try {
    await navigator.clipboard.writeText(text);
    els.copyBtn.textContent = cfg().ui.copiedBtn;
    setTimeout(() => {
      els.copyBtn.textContent = cfg().ui.copyBtn;
    }, 2000);
  } catch {
    showError('Copy failed. Please select and copy the text manually.');
  }
});

els.startOverBtn.addEventListener('click', () => {
  resetState();
  goToStep(0, { speakPrompt: false });
});

els.demoBtn.addEventListener('click', runDemoMode);

// Initialize
(async function init() {
  if (!isSpeechRecognitionSupported()) {
    els.browserBanner.classList.remove('hidden');
  }
  applyLocaleUi();
  renderProgress();
  await loadAuthorities();
  await refreshStatusBadge();
})();
