(() => {
  'use strict';

  let context, musicBus, effectBus, beatTimer, nextBeat, beatIndex = 0;
  let music = false, speechJob = null, mic = null;
  const musicSources = new Set();
  const STEP = 60 / 96 / 2;
  // Eight gentle bars, with space between melodic phrases.
  const chords = [[60,64,67],[55,59,62],[57,60,64],[53,57,60],
                  [60,64,67],[52,55,59],[53,57,60],[55,59,62]];
  const tune = [[76,0,0,74,72,0,0,0], [71,0,74,0,0,0,0,0],
                [72,0,0,76,79,0,76,0], [77,0,0,0,0,0,0,0],
                [76,0,79,0,0,76,0,0], [74,0,0,71,0,0,0,0],
                [69,0,72,0,77,0,0,0], [74,0,0,71,0,0,0,0]];

  function soundContext() {
    if (!context) {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) return null;
      context = new AudioEngine();
      musicBus = context.createGain();
      effectBus = context.createGain();
      musicBus.gain.value = 0;
      effectBus.gain.value = 0.17;
      musicBus.connect(context.destination);
      effectBus.connect(context.destination);
    }
    return context;
  }

  function volume() {
    if (!context) return;
    const amount = music && !document.hidden && !mic ? (speechJob ? 0.013 : 0.105) : 0;
    const now = context.currentTime;
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setTargetAtTime(amount, now, 0.045);
  }

  function note(bus, key, start, duration, strength, wave) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = 440 * 2 ** ((key - 69) / 12);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(strength, start + 0.018);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(bus);
    if (bus === musicBus) musicSources.add(oscillator);
    oscillator.onended = () => {
      musicSources.delete(oscillator);
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(start + duration + 0.01);
  }

  function scheduleBeats() {
    if (context.state !== 'running') return;
    const now = context.currentTime;
    if (nextBeat < now) nextBeat = now + 0.02;
    while (nextBeat < now + 0.2) {
      const bar = Math.floor(beatIndex / 8) % chords.length;
      const step = beatIndex % 8;
      const chord = chords[bar];
      if (step === 0 || step === 4) {
        note(musicBus, chord[0] - 12, nextBeat, 1.08, 0.29, 'sine');
      }
      if (step === 0 || step === 3 || step === 6) {
        note(musicBus, chord[step / 3], nextBeat, 0.66, 0.22, 'triangle');
      }
      const melody = tune[bar][step];
      if (melody) note(musicBus, melody, nextBeat, 0.77, 0.36, 'sine');
      beatIndex = (beatIndex + 1) % 64;
      nextBeat += STEP;
    }
  }

  function pauseScore() {
    clearInterval(beatTimer);
    beatTimer = null;
    for (const source of musicSources) {
      try { source.stop(); } catch (_) { /* Already finished. */ }
    }
    musicSources.clear();
    volume();
  }

  async function playScore() {
    if (!music || mic || document.hidden || beatTimer) return;
    const ctx = soundContext();
    if (!ctx) throw new Error('audio unavailable');
    if (ctx.state !== 'running') await ctx.resume();
    if (!music || mic || document.hidden || beatTimer) return;
    nextBeat = ctx.currentTime + 0.035;
    volume();
    scheduleBeats();
    beatTimer = setInterval(scheduleBeats, 85);
  }

  async function toggleMusic() {
    music = !music;
    if (music) {
      try { await playScore(); } catch (_) { music = false; }
    } else {
      pauseScore();
    }
    return music;
  }

  function effect(kind) {
    if (mic || speechJob || document.hidden) return;
    const notes = {correct:[72,79], wrong:[65,64], finish:[72,76,79,84]}[kind];
    if (!notes) return;
    try {
      const ctx = soundContext();
      if (!ctx) return;
      const chime = () => {
        if (mic || speechJob || document.hidden) return;
        notes.forEach((n,i) => note(effectBus, n, ctx.currentTime + 0.012 + i * 0.105, 0.24, 0.23, 'sine'));
      };
      if (ctx.state === 'running') chime();
      else ctx.resume().then(chime).catch(() => {});
    } catch (_) { /* Sound effects are optional. */ }
  }

  const keyFor = text => String(text).trim().toLowerCase().replace(/\s+/g, ' ');
  function finishJob(job, started, completed = started) {
    if (job !== speechJob) return;
    clearTimeout(job.timeout);
    job.resolve(job.waitForEnd ? completed : started);
    speechJob = null;
    volume();
  }
  function stopSpeech() {
    const job = speechJob;
    if (!job) return;
    finishJob(job, true, false);
    if (job.clip) {
      job.clip.onended = null;
      job.clip.onerror = null;
      job.clip.pause();
      job.clip.removeAttribute('src');
      job.clip.load();
    }
    if (job.synth) {
      try { job.synth.cancel(); } catch (_) {}
    }
  }

  function fallback(job, text, slow) {
    if (speechJob !== job || job.synth) return;
    const synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') {
      finishJob(job, false);
      return;
    }
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      job.synth = synth;
      job.utterance = utterance;
      const voices = synth.getVoices();
      const voice = voices.find(v => /^en-US$/i.test(v.lang)) || voices.find(v => /^en\b/i.test(v.lang));
      if (voice) utterance.voice = voice;
      utterance.lang = 'en-US';
      utterance.rate = slow ? 0.70 : 0.92;
      utterance.onstart = () => {
        clearTimeout(job.timeout);
        if (!job.waitForEnd) job.resolve(true);
      };
      utterance.onend = () => finishJob(job, true);
      utterance.onerror = () => finishJob(job, false);
      job.timeout = setTimeout(() => {
        if (speechJob === job) {
          finishJob(job, false);
          synth.cancel();
        }
      }, 3800);
      synth.speak(utterance);
    } catch (_) { finishJob(job, false); }
  }

  function speak(text, slow = false, waitForEnd = false) {
    stopSpeech();
    const phrase = String(text || '').trim();
    if (!phrase || document.hidden || mic?.recording || mic?.requesting) return Promise.resolve(false);
    if (mic?.playback) mic.playback.pause();
    return new Promise(resolve => {
      const job = speechJob = {resolve, waitForEnd};
      volume();
      const key = keyFor(phrase);
      const slowTake = slow && window.ISLAND_SLOW_VOICES?.[key];
      const url = slowTake || window.ISLAND_VOICES?.[key];
      if (!url) return fallback(job, phrase, slow);
      try {
        const clip = job.clip = new Audio(url);
        clip.playbackRate = slow && !slowTake ? 0.84 : 1;
        clip.preservesPitch = true;
        clip.onended = () => finishJob(job, true);
        clip.onerror = () => fallback(job, phrase, slow);
        const playing = clip.play();
        if (playing) playing.then(() => { if (!waitForEnd) resolve(true); }).catch(error => {
          if (error.name === 'NotAllowedError') finishJob(job, false);
          else fallback(job, phrase, slow);
        });
        else clip.onplaying = () => { if (!waitForEnd) resolve(true); };
      } catch (_) { fallback(job, phrase, slow); }
    });
  }

  const symbols = {
    mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8"/>',
    volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    play:'<path d="m8 4 12 8-12 8z"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+symbols[name]+'</svg>';
  }
  function release(stream) { stream?.getTracks().forEach(track => track.stop()); }
  function clearRecording(s) {
    s.playback?.pause();
    s.playback = null;
    if (s.url) URL.revokeObjectURL(s.url);
    s.url = null;
  }
  function closeMic() {
    const s = mic;
    if (!s) return;
    mic = null;
    stopSpeech();
    clearInterval(s.timer);
    if (s.recorder?.state === 'recording') s.recorder.stop();
    release(s.stream);
    clearRecording(s);
    if (s.dialog.open) s.dialog.close();
    s.dialog.remove();
    if (s.opener?.isConnected) s.opener.focus({preventScroll:true});
    if (!document.hidden) playScore().catch(() => {});
  }

  const micCopy = {
    title: ['Voice studio', '跟讀錄音室'],
    close: ['Close the studio', '關閉錄音室'],
    reference: ['Hear the word', '聽示範'],
    record: ['Record my voice', '開始錄音'],
    again: ['Record again', '重新錄音'],
    stop: ['Stop recording', '停止錄音'],
    listen: ['Play my recording', '聽我的錄音'],
    guide: ['Hear this in English', '聽英文指引'],
    privacy: ['Your recording stays on this device. Closing the studio clears it.', '錄音只留在這裡，關閉錄音室後就會清除。']
  };
  const micPrompts = {
    start: ['Listen to the word. Then record your voice. You have eight seconds.', '先聽示範，再按錄音跟著唸。每次最多八秒。'],
    unsupported: ['This browser cannot record. Open the game in Safari or Chrome and allow the microphone.', '這個瀏覽器目前無法錄音。請用最新版 Safari 或 Chrome 開啟遊戲，並允許使用麥克風。'],
    allow: ['Allow the microphone to record your voice.', '請允許使用麥克風。'],
    recording: ['Say the word now.', '錄音中，請唸出這個單字。'],
    saved: ['Your recording is ready. Listen and compare it with the example.', '錄好了！聽聽你的發音，再和示範比一比。'],
    empty: ['The microphone did not record your voice. Check it and try again.', '這次沒有收到錄音，請檢查麥克風後再試一次。'],
    denied: ['Allow the microphone in your browser, then try again.', '目前沒有麥克風權限。請在瀏覽器允許麥克風後重試。'],
    device: ['Check that your microphone is connected. Then try again.', '無法開啟麥克風。請確認裝置已連接，再試一次。'],
    afterWord: ['Now record yourself saying the word.', '聽完示範後，可以錄下你的發音。'],
    retryWord: ['Tap the speaker to try the word again.', '示範音暫時無法播放，請再試一次。'],
    playing: ['Listen to your recording.', '正在播放你的錄音。'],
    retry: ['Listen to the example again, or try a new recording.', '可以再聽示範，或重新錄一次。'],
    failed: ['The recording did not play. Try recording again.', '無法播放錄音，請重新錄一次。'],
    guideFailed: ['Tap the speaker to try the instructions again.', '請再按一次喇叭，重新播放指引。']
  };

  function caption(key) {
    const pair = micCopy[key];
    return window.Guide?.html(...pair) ?? pair[0];
  }
  function showPair(element, pair) {
    if (window.Guide) window.Guide.text(element, ...pair);
    else element.textContent = pair[0];
  }

  function openMic(entry) {
    const word = String(typeof entry === 'string' ? entry : entry?.word || '').trim();
    if (!word) return;
    closeMic();
    stopSpeech();
    const dialog = document.createElement('dialog');
    const s = mic = {dialog, word, opener:document.activeElement};
    pauseScore();
    dialog.className = 'radio-dialog';
    dialog.setAttribute('aria-labelledby', 'radio-mic-title');
    dialog.innerHTML = `
      <div class="radio-panel">
        <button type="button" class="radio-close">${icon('close')}<span class="radio-sr-text">${caption('close')}</span></button>
        <div class="radio-icon">${icon('mic')}</div>
        <h2 id="radio-mic-title">${caption('title')}</h2>
        <p class="radio-word" lang="en"></p>
        <div class="radio-select-language">${window.Guide?.controls() ?? ''}</div>
        <div class="radio-actions">
          <button type="button" data-act="reference">${icon('volume')}<span>${caption('reference')}</span></button>
          <button type="button" data-act="record">${icon('mic')}<span class="radio-record-label"></span><span class="radio-seconds" aria-hidden="true"></span></button>
          <button type="button" data-act="listen" disabled>${icon('play')}<span>${caption('listen')}</span></button>
        </div>
        <div class="radio-help"><p class="radio-status" role="status"></p>
          <button type="button" data-act="guide" class="radio-guide-replay">${icon('volume')}<span class="radio-sr-text">${caption('guide')}</span></button>
        </div>
        <p class="radio-privacy">${caption('privacy')}</p>
      </div>`;
    dialog.querySelector('.radio-word').textContent = word;
    const status = dialog.querySelector('.radio-status');
    const reference = dialog.querySelector('[data-act="reference"]');
    const record = dialog.querySelector('[data-act="record"]');
    const recordLabel = dialog.querySelector('.radio-record-label');
    const countdown = dialog.querySelector('.radio-seconds');
    const listen = dialog.querySelector('[data-act="listen"]');
    const guide = dialog.querySelector('[data-act="guide"]');
    const support = navigator.mediaDevices?.getUserMedia && window.MediaRecorder;

    function prompt(key) {
      s.prompt = key;
      showPair(status, micPrompts[key]);
    }
    function ready() {
      s.recording = false;
      s.requesting = false;
      record.disabled = !support;
      reference.disabled = false;
      listen.disabled = !s.url;
      guide.disabled = false;
      countdown.textContent = '';
      showPair(recordLabel, s.url ? micCopy.again : micCopy.record);
      record.classList.remove('radio-recording');
    }
    ready();
    prompt(support ? 'start' : 'unsupported');

    async function recordOrStop() {
      if (s.recording) {
        if (s.recorder?.state === 'recording') s.recorder.stop();
        return;
      }
      if (!support || s.requesting) return;
      s.requesting = true;
      stopSpeech();
      s.playback?.pause();
      record.disabled = true;
      reference.disabled = true;
      listen.disabled = true;
      guide.disabled = true;
      prompt('allow');
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({audio:true});
        if (mic !== s) { release(stream); return; }
        s.stream = stream;
        const recorder = s.recorder = new MediaRecorder(stream);
        const chunks = [];
        recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        recorder.onstop = () => {
          clearInterval(s.timer);
          release(stream);
          s.stream = null;
          if (mic !== s) return;
          if (chunks.length && !s.recordError) {
            const blob = new Blob(chunks,{type:recorder.mimeType || chunks[0].type});
            clearRecording(s);
            s.url = URL.createObjectURL(blob);
            prompt('saved');
          } else {
            prompt('empty');
          }
          ready();
        };
        recorder.onerror = () => {
          s.recordError = true;
          if (recorder.state !== 'inactive') recorder.stop();
        };
        s.recordError = false;
        recorder.start();
        s.requesting = false;
        s.recording = true;
        record.disabled = false;
        record.classList.add('radio-recording');
        showPair(recordLabel, micCopy.stop);
        countdown.textContent = '8';
        prompt('recording');
        const start = performance.now();
        s.timer = setInterval(() => {
          const remaining = Math.max(0,8-Math.floor((performance.now()-start)/1000));
          countdown.textContent = String(remaining);
          if (!remaining && recorder.state !== 'inactive') recorder.stop();
        }, 250);
      } catch (error) {
        release(stream);
        if (mic !== s) return;
        s.stream = null;
        const denied = error.name === 'NotAllowedError' || error.name === 'SecurityError';
        prompt(denied ? 'denied' : 'device');
        ready();
      }
    }

    reference.onclick = async () => {
      const ok = await speak(word);
      if (mic === s && !s.recording && !s.requesting) prompt(ok ? 'afterWord' : 'retryWord');
    };
    guide.onclick = async () => {
      const ok = await speak(micPrompts[s.prompt][0]);
      if (!ok && mic === s) prompt('guideFailed');
    };
    record.onclick = recordOrStop;
    listen.onclick = async () => {
      if (!s.url) return;
      stopSpeech();
      s.playback?.pause();
      const audio = s.playback = new Audio(s.url);
      try {
        await audio.play();
        if (mic === s) prompt('playing');
        audio.onended = () => {
          if (mic === s) prompt('retry');
        };
      } catch (_) {
        if (mic === s) prompt('failed');
      }
    };
    dialog.querySelector('.radio-close').onclick = closeMic;
    dialog.addEventListener('click', e => { if (e.target === dialog) closeMic(); });
    dialog.addEventListener('cancel', e => { e.preventDefault(); closeMic(); });
    dialog.addEventListener('close', () => { if (s === mic) closeMic(); });
    document.body.append(dialog);
    dialog.showModal();
    reference.focus();
  }

  function quiet() {
    stopSpeech();
    if (mic) closeMic();
    pauseScore();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) quiet();
    else playScore().catch(() => {});
  });
  window.addEventListener('pagehide', quiet);
  window.addEventListener('pageshow', () => playScore().catch(() => {}));
  window.Radio = {speak, speakToEnd: (text,slow=false) => speak(text,slow,true), stopSpeech, getMusic:() => music, toggleMusic, effect, openMic, closeMic, guideLines:Object.values(micPrompts).map(pair => pair[0])};
})();
