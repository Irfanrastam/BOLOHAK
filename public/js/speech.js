/**
 * Browser Web Speech API wrapper (SpeechRecognition + speechSynthesis).
 */

const SpeechRecognitionCtor =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition || null
    : null;

export function isSpeechRecognitionSupported() {
  return Boolean(SpeechRecognitionCtor);
}

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Pick the best available voice for a BCP-47 language code (e.g. 'en-IN', 'hi-IN', 'ml-IN').
 */
function pickVoice(langCode) {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;

  const exact = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase());
  if (exact) return exact;

  const prefix = langCode.split('-')[0].toLowerCase();
  const byPrefix = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  return byPrefix || null;
}

export function stopSpeaking() {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Speak text aloud with speechSynthesis. Resolves safely even if TTS is unavailable or muted.
 * @param {string} text
 * @param {string} langCode
 * @returns {Promise<void>}
 */
export function speak(text, langCode = 'en-IN') {
  return new Promise((resolve) => {
    if (!isSpeechSynthesisSupported() || !text) {
      resolve();
      return;
    }

    stopSpeaking();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    utterance.rate = 0.98;

    const voice = pickVoice(langCode);
    if (voice) utterance.voice = voice;

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    utterance.onend = done;
    utterance.onerror = done;

    // Safety timeout in case browser TTS stalls in headless environments
    const maxMs = Math.min(18000, Math.max(3000, text.length * 90));
    setTimeout(done, maxMs);

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      done();
    }
  });
}

/**
 * Start a single-utterance SpeechRecognition session.
 * Automatically retries once on 'no-speech' if retryOnNoSpeech is true.
 */
export function startListening({
  langCode = 'en-IN',
  onInterim,
  onNoSpeechRetry,
  retryOnNoSpeech = true
}) {
  if (!SpeechRecognitionCtor) {
    return {
      promise: Promise.reject(Object.assign(new Error('Unsupported'), { code: 'unsupported' })),
      abort: () => {}
    };
  }

  let currentRec = null;
  let abortedByCaller = false;

  const runAttempt = (allowRetry) =>
    new Promise((resolve, reject) => {
      const rec = new SpeechRecognitionCtor();
      currentRec = rec;
      rec.lang = langCode;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      let finalTranscript = '';

      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalTranscript += (finalTranscript ? ' ' : '') + piece;
          } else {
            interim += piece;
          }
        }
        if (onInterim) {
          onInterim((finalTranscript + ' ' + interim).trim());
        }
      };

      rec.onerror = (event) => {
        if (abortedByCaller) {
          reject(Object.assign(new Error('Aborted'), { code: 'aborted' }));
          return;
        }
        const errCode = event.error || 'generic';
        if (errCode === 'no-speech' && allowRetry) {
          if (onNoSpeechRetry) onNoSpeechRetry();
          runAttempt(false).then(resolve, reject);
          return;
        }
        reject(Object.assign(new Error(errCode), { code: errCode }));
      };

      rec.onend = () => {
        if (abortedByCaller) {
          reject(Object.assign(new Error('Aborted'), { code: 'aborted' }));
          return;
        }
        const trimmed = finalTranscript.trim();
        if (trimmed) {
          resolve(trimmed);
        } else if (allowRetry) {
          if (onNoSpeechRetry) onNoSpeechRetry();
          runAttempt(false).then(resolve, reject);
        } else {
          reject(Object.assign(new Error('no-speech'), { code: 'no-speech' }));
        }
      };

      try {
        rec.start();
      } catch (err) {
        reject(Object.assign(err, { code: 'generic' }));
      }
    });

  return {
    promise: runAttempt(retryOnNoSpeech),
    abort: () => {
      abortedByCaller = true;
      try {
        currentRec?.abort();
      } catch {
        // ignore
      }
    }
  };
}
