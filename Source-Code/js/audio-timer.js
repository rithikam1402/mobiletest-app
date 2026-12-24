// ColourCalm — Web Audio API Ambient Soundscapes & Mindful-Minute Timer
import { loadPrefs, savePrefs, recordActivity } from "./storage.js";
import { showToast } from "./app.js";

const SOUND_TRACKS = [
  { id: "rain", label: "Soft Rain", desc: "Gentle filtered rainfall", type: "pink" },
  { id: "ocean", label: "Ocean Waves", desc: "Slow rhythmic tide", type: "waves" },
  { id: "drone", label: "Warm Harmonics", desc: "432 Hz pastel pad", type: "drone" },
  { id: "chimes", label: "Wind Chimes", desc: "Soft pentatonic bells", type: "chimes" }
];

export function initAudioTimer() {
  const root = document.getElementById("mindful-root");
  if (!root) return;

  root.className = "mindful-grid";
  root.innerHTML = `
    <div class="card" style="text-align: center;">
      <h3>Mindful-Minute Timer</h3>
      <p class="muted">Set a calm breathing or colouring interval. Completed minutes log automatically.</p>

      <div class="timer-ring" id="timer-ring">
        <div class="timer-inner">
          <div class="timer-display" id="timer-display">05:00</div>
          <span class="muted" id="timer-status">Ready</span>
        </div>
      </div>

      <div class="preset-row">
        <button class="btn btn-soft btn-sm preset-btn" data-mins="1" type="button">1 min</button>
        <button class="btn btn-soft btn-sm preset-btn" data-mins="3" type="button">3 min</button>
        <button class="btn btn-soft btn-sm preset-btn" data-mins="5" type="button">5 min</button>
        <button class="btn btn-soft btn-sm preset-btn" data-mins="10" type="button">10 min</button>
      </div>

      <div class="action-group" style="justify-content: center;">
        <button id="btn-timer-start" class="btn btn-primary" type="button">Start Session</button>
        <button id="btn-timer-reset" class="btn btn-soft" type="button">Reset</button>
      </div>
    </div>

    <div class="card">
      <h3>Relaxing Background Sounds</h3>
      <p class="muted">Synthesized locally via Web Audio API — works 100% offline.</p>

      <div class="sound-list" id="sound-list"></div>

      <div class="volume-row">
        <span class="muted">Volume</span>
        <input id="sound-volume" type="range" min="0" max="1" step="0.05" value="0.45" aria-label="Sound volume" />
        <button id="btn-sound-stop" class="btn btn-soft btn-sm" type="button">Mute</button>
      </div>
    </div>
  `;

  // Timer state
  let totalSeconds = 300;
  let remainingSeconds = 300;
  let timerInterval = null;

  const displayEl = document.getElementById("timer-display");
  const statusEl = document.getElementById("timer-status");
  const ringEl = document.getElementById("timer-ring");
  const startBtn = document.getElementById("btn-timer-start");

  function renderTimer() {
    const m = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
    const s = String(remainingSeconds % 60).padStart(2, "0");
    displayEl.textContent = `${m}:${s}`;
    const pct = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;
    ringEl.style.setProperty("--progress", `${pct}%`);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    startBtn.textContent = "Start Session";
  }

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopTimer();
      const mins = Number(btn.dataset.mins);
      totalSeconds = mins * 60;
      remainingSeconds = totalSeconds;
      statusEl.textContent = `${mins} min preset`;
      renderTimer();
    });
  });

  startBtn.addEventListener("click", () => {
    if (timerInterval) {
      stopTimer();
      statusEl.textContent = "Paused";
      return;
    }
    if (remainingSeconds <= 0) remainingSeconds = totalSeconds;
    statusEl.textContent = "Breathe & colour...";
    startBtn.textContent = "Pause";
    timerInterval = setInterval(() => {
      remainingSeconds--;
      renderTimer();
      if (remainingSeconds <= 0) {
        stopTimer();
        statusEl.textContent = "Session complete!";
        const loggedMins = Math.max(1, Math.round(totalSeconds / 60));
        recordActivity({ mindfulMinutes: loggedMins });
        showToast(`Logged ${loggedMins} mindful minute${loggedMins > 1 ? "s" : ""}!`);
      }
    }, 1000);
  });

  document.getElementById("btn-timer-reset").addEventListener("click", () => {
    stopTimer();
    remainingSeconds = totalSeconds;
    statusEl.textContent = "Ready";
    renderTimer();
  });

  // Web Audio Synthesizer
  const prefs = loadPrefs();
  let audioCtx = null;
  let masterGain = null;
  let activeCleanup = null;
  let activeTrackId = null;

  const soundListEl = document.getElementById("sound-list");
  const volumeEl = document.getElementById("sound-volume");
  volumeEl.value = String(prefs.soundSettings?.volume ?? 0.45);

  function stopSound() {
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }
    activeTrackId = null;
    renderSoundCards();
  }

  function startTrack(track) {
    if (activeTrackId === track.id) {
      stopSound();
      return;
    }
    stopSound();

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      showToast("Web Audio API is not supported in this browser");
      return;
    }
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = Number(volumeEl.value);
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();

    if (track.type === "pink" || track.type === "waves") {
      const bufferSize = audioCtx.sampleRate * 2;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.4;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = track.type === "rain" ? 1100 : 520;

      const trackGain = audioCtx.createGain();
      trackGain.gain.value = 0.7;

      let lfo = null;
      if (track.type === "waves") {
        lfo = audioCtx.createOscillator();
        const lfoGain = audioCtx.createGain();
        lfo.frequency.value = 0.14;
        lfoGain.gain.value = 0.28;
        lfo.connect(lfoGain);
        lfoGain.connect(trackGain.gain);
        lfo.start();
      }

      src.connect(filter);
      filter.connect(trackGain);
      trackGain.connect(masterGain);
      src.start();

      activeCleanup = () => {
        try { src.stop(); } catch {}
        if (lfo) try { lfo.stop(); } catch {}
      };
    } else if (track.type === "drone") {
      const freqs = [216, 324, 432];
      const oscs = freqs.map((f) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        g.gain.value = 0.09;
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        return osc;
      });
      activeCleanup = () => oscs.forEach((o) => { try { o.stop(); } catch {} });
    } else {
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
      const chimeInterval = setInterval(() => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
        const now = audioCtx.currentTime;
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.14, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 2.3);
      }, 1800);
      activeCleanup = () => clearInterval(chimeInterval);
    }

    activeTrackId = track.id;
    renderSoundCards();
  }

  function renderSoundCards() {
    soundListEl.innerHTML = "";
    SOUND_TRACKS.forEach((track) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sound-card" + (activeTrackId === track.id ? " is-playing" : "");
      btn.innerHTML = `<strong>${track.label}</strong><span class="muted">${track.desc}</span>`;
      btn.addEventListener("click", () => startTrack(track));
      soundListEl.appendChild(btn);
    });
  }

  volumeEl.addEventListener("input", (e) => {
    const val = Number(e.target.value);
    if (masterGain) masterGain.gain.value = val;
    const latest = loadPrefs();
    latest.soundSettings.volume = val;
    savePrefs(latest);
  });

  document.getElementById("btn-sound-stop").addEventListener("click", stopSound);

  renderTimer();
  renderSoundCards();
}
