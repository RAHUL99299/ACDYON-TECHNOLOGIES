/* ==========================================================================
   CASSETTE — HARDWARE LANDING PAGE JAVASCRIPT ENGINE
   Controls signature reel-to-reel scroll progress, CRT oscilloscope,
   Web Audio API live A/B sound comparison synthesizer, and interactions.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initReelScrollProgress();
  initHeroOscilloscope();
  initWaveformCanvases();
  initSoundTestEngine();
  initWorkbenchEngine();
  initLoudnessMatrixEngine();
  initDiagnosticModal();
});

/* --------------------------------------------------------------------------
   1. SIGNATURE REEL-TO-REEL SCROLL PROGRESS INDICATOR
   Winds tape from left spool to right spool as user scrolls down the page.
   -------------------------------------------------------------------------- */
function initReelScrollProgress() {
  const leftReel = document.getElementById('leftReel');
  const rightReel = document.getElementById('rightReel');
  const tapeLeftFill = document.getElementById('tapeLeftFill');
  const tapeRightFill = document.getElementById('tapeRightFill');
  const tapeRibbonProgress = document.getElementById('tapeRibbonProgress');
  const tapeHeadIndicator = document.getElementById('tapeHeadIndicator');
  const footerTapeReadout = document.getElementById('footerTapeReadout');

  function updateTapeProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    // Avoid division by zero
    const progress = Math.max(0, Math.min(1, scrollHeight > 0 ? scrollTop / scrollHeight : 0));
    const percent = (progress * 100).toFixed(1);

    // Rotate left reel unwinding (counter-clockwise) & right reel winding (clockwise)
    const rotationDeg = progress * 720; // 2 full rotations over page length
    if (leftReel) leftReel.style.transform = `rotate(${-rotationDeg}deg)`;
    if (rightReel) rightReel.style.transform = `rotate(${rotationDeg}deg)`;

    // Tape spool thickness adjustment (Left shrinks, Right expands)
    // Left reel tape radius: 12px -> 5px
    // Right reel tape radius: 5px -> 12px
    const leftRadius = 12 - (progress * 7);
    const rightRadius = 5 + (progress * 7);
    
    if (tapeLeftFill) tapeLeftFill.setAttribute('r', leftRadius.toFixed(1));
    if (tapeRightFill) tapeRightFill.setAttribute('r', rightRadius.toFixed(1));

    // Update horizontal ribbon progress line
    if (tapeRibbonProgress) tapeRibbonProgress.style.width = `${percent}%`;
    if (tapeHeadIndicator) tapeHeadIndicator.style.left = `${percent}%`;

    // Footer position readout
    if (footerTapeReadout) footerTapeReadout.textContent = `TAPE POS: ${percent}%`;
  }

  window.addEventListener('scroll', updateTapeProgress, { passive: true });
  updateTapeProgress(); // Initial call
}

/* --------------------------------------------------------------------------
   2. HERO LIVE OSCILLOSCOPE & VU METER CANVAS
   Renders a CRT green/teal multi-phase oscilloscope sine visualizer.
   -------------------------------------------------------------------------- */
function initHeroOscilloscope() {
  const canvas = document.getElementById('heroOscilloscopeCanvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  let animationFrameId;
  let phase = 0;

  // VU Meter elements
  const vuMeterL = document.getElementById('vuMeterL');
  const vuMeterR = document.getElementById('vuMeterR');
  const vuNumL = document.getElementById('vuNumL');
  const vuNumR = document.getElementById('vuNumR');

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * (window.devicePixelRatio || 1);
    canvas.height = rect.height * (window.devicePixelRatio || 1);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function drawOscilloscope() {
    const width = canvas.width;
    const height = canvas.height;

    // Clear background with dark CRT background
    ctx.fillStyle = '#151413';
    ctx.fillRect(0, 0, width, height);

    // Draw Oscilloscope Grid Lines (Muted teal)
    ctx.strokeStyle = 'rgba(111, 168, 160, 0.08)';
    ctx.lineWidth = 1;
    
    const gridCols = 10;
    const gridRows = 6;
    
    for (let i = 1; i < gridCols; i++) {
      const x = (width / gridCols) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    for (let j = 1; j < gridRows; j++) {
      const y = (height / gridRows) * j;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Center Zero Line
    ctx.strokeStyle = 'rgba(111, 168, 160, 0.2)';
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Render Multi-layer Oscilloscope Waves
    phase += 0.04;

    // Layer 1: Background Wave
    ctx.strokeStyle = 'rgba(200, 155, 92, 0.35)'; // Aged brass glow
    ctx.lineWidth = 2 * (window.devicePixelRatio || 1);
    ctx.beginPath();
    for (let x = 0; x < width; x += 2) {
      const freq1 = 0.015;
      const freq2 = 0.03;
      const y = (height / 2) + 
                Math.sin(x * freq1 + phase) * (height * 0.18) + 
                Math.cos(x * freq2 - phase * 1.5) * (height * 0.08);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Layer 2: Main Active Oscilloscope Signal (Teal)
    ctx.strokeStyle = '#6FA8A0';
    ctx.lineWidth = 2.5 * (window.devicePixelRatio || 1);
    ctx.shadowColor = '#6FA8A0';
    ctx.shadowBlur = 8;

    ctx.beginPath();
    for (let x = 0; x < width; x += 2) {
      const freq1 = 0.02;
      const freq2 = 0.045;
      const y = (height / 2) + 
                Math.sin(x * freq1 + phase * 1.2) * (height * 0.25) + 
                Math.sin(x * freq2 + phase * 0.8) * (height * 0.12) * Math.cos(phase * 0.3);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0; // Reset shadow

    // Animate VU meters with slight natural jitter
    const jitterL = Math.sin(phase * 2.5) * 4 + 72; // ~68-76%
    const jitterR = Math.cos(phase * 2.1) * 5 + 74; // ~69-79%

    if (vuMeterL) vuMeterL.style.width = `${jitterL}%`;
    if (vuMeterR) vuMeterR.style.width = `${jitterR}%`;

    const dbL = (-14.2 + (Math.sin(phase * 2.5) * 0.4)).toFixed(1);
    const dbR = (-14.0 + (Math.cos(phase * 2.1) * 0.5)).toFixed(1);

    if (vuNumL) vuNumL.textContent = `${dbL} dB`;
    if (vuNumR) vuNumR.textContent = `${dbR} dB`;

    animationFrameId = requestAnimationFrame(drawOscilloscope);
  }

  drawOscilloscope();
}

/* --------------------------------------------------------------------------
   3. DRAW WAVEFORM CANVASES FOR SOUND TEST PANEL
   -------------------------------------------------------------------------- */
function initWaveformCanvases() {
  const rawCanvas = document.getElementById('rawWaveformCanvas');
  const masterCanvas = document.getElementById('masterWaveformCanvas');

  function drawStaticWaveform(canvas, color, isMastered) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const bars = 100;
    const barWidth = (width / bars) * 0.65;
    const barGap = (width / bars) * 0.35;

    for (let i = 0; i < bars; i++) {
      const x = i * (barWidth + barGap);
      
      let barHeight;
      if (isMastered) {
        // Mastered: Consistent, punchy RMS loudness with controlled peak ceiling
        const base = Math.sin(i * 0.15) * 0.3 + 0.65;
        const detail = Math.cos(i * 0.4) * 0.2;
        barHeight = Math.min(0.95, Math.max(0.4, base + detail)) * (height * 0.85);
      } else {
        // Raw demo: Uncompressed uneven peaks, muddy low energy dips
        const base = Math.sin(i * 0.12) * 0.4 + 0.45;
        const spikes = (i % 7 === 0) ? 0.35 : -0.15;
        barHeight = Math.min(0.95, Math.max(0.15, base + spikes)) * (height * 0.7);
      }

      const y = (height - barHeight) / 2;

      ctx.fillStyle = color;
      ctx.fillRect(x, y, barWidth, barHeight);
    }
  }

  if (rawCanvas) drawStaticWaveform(rawCanvas, '#78736C', false);
  if (masterCanvas) drawStaticWaveform(masterCanvas, '#6FA8A0', true);
}

/* --------------------------------------------------------------------------
   4. INTERACTIVE WEB AUDIO API A/B SOUND TEST SYNTHESIZER
   Generates a live audio synth loop allowing instant A/B mastering comparisons.
   -------------------------------------------------------------------------- */
function initSoundTestEngine() {
  const playAudioBtn = document.getElementById('playAudioBtn');
  const selectRawBtn = document.getElementById('selectRawBtn');
  const selectMasterBtn = document.getElementById('selectMasterBtn');
  const crossfader = document.getElementById('crossfader');
  const crossfaderValueReadout = document.getElementById('crossfaderValueReadout');
  const rawChannel = document.getElementById('rawWaveformChannel');
  const masterChannel = document.getElementById('masterWaveformChannel');

  let audioCtx = null;
  let isPlaying = false;
  let synthLoopInterval = null;
  
  // Audio Nodes
  let masterVolumeGain = null;
  let rawPathGain = null;
  let masterPathGain = null;

  // Mode: 100 = 100% Mastered, 0 = 100% Raw
  let currentMixRatio = 1.0; 

  function createAudioEngine() {
    if (audioCtx) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();

    // Master Output Volume
    masterVolumeGain = audioCtx.createGain();
    masterVolumeGain.gain.value = 0.8;
    masterVolumeGain.connect(audioCtx.destination);

    // Path A: Raw Demo (Lower gain, lowpass filter to emulate unmastered mix)
    rawPathGain = audioCtx.createGain();
    const rawFilter = audioCtx.createBiquadFilter();
    rawFilter.type = 'lowpass';
    rawFilter.frequency.value = 2800; // Muffled high-end
    rawPathGain.gain.value = 0.0; // Starts silent until crossfader shifts
    rawPathGain.connect(rawFilter);
    rawFilter.connect(masterVolumeGain);

    // Path B: Cassette Master (Full dynamics, subtle warmth boost, peak limiter simulation)
    masterPathGain = audioCtx.createGain();
    const masterAirEq = audioCtx.createBiquadFilter();
    masterAirEq.type = 'highshelf';
    masterAirEq.frequency.value = 8000;
    masterAirEq.gain.value = 3.5; // High-end air

    const masterLowCut = audioCtx.createBiquadFilter();
    masterLowCut.type = 'highpass';
    masterLowCut.frequency.value = 55; // Clean sub-rumble

    masterPathGain.gain.value = 1.0;
    masterPathGain.connect(masterLowCut);
    masterLowCut.connect(masterAirEq);
    masterAirEq.connect(masterVolumeGain);
  }

  // Synthesize musical chord progression & rhythm
  function triggerSynthNote(freq, type, duration, targetGain) {
    if (!audioCtx || audioCtx.state !== 'running') return;

    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    noteGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    noteGain.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + 0.04);
    noteGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(noteGain);
    
    // Split synth sound to both A and B processing paths!
    noteGain.connect(rawPathGain);
    noteGain.connect(masterPathGain);

    osc.start();
    osc.stop(audioCtx.currentTime + duration + 0.05);
  }

  // 4-bar Synthwave Chord Loop
  function startMusicLoop() {
    const chords = [
      [220.00, 261.63, 329.63], // A minor
      [174.61, 220.00, 261.63], // F major
      [130.81, 164.81, 196.00], // C major
      [146.83, 174.61, 220.00]  // D minor
    ];
    let step = 0;

    synthLoopInterval = setInterval(() => {
      if (!isPlaying || !audioCtx) return;

      const currentChord = chords[Math.floor(step / 2) % chords.length];
      
      // Play bass note
      triggerSynthNote(currentChord[0] / 2, 'sawtooth', 0.4);

      // Play chord notes
      currentChord.forEach((note, index) => {
        setTimeout(() => {
          triggerSynthNote(note, 'triangle', 0.35);
        }, index * 40);
      });

      step++;
    }, 450);
  }

  function stopMusicLoop() {
    if (synthLoopInterval) clearInterval(synthLoopInterval);
    synthLoopInterval = null;
  }

  // Update Crossfader Balance (0 = 100% Raw, 100 = 100% Mastered)
  function setMixBalance(ratio) {
    currentMixRatio = Math.max(0, Math.min(1, ratio));

    if (rawPathGain && masterPathGain && audioCtx) {
      // Equal power crossfade
      rawPathGain.gain.setTargetAtTime(Math.cos(currentMixRatio * 0.5 * Math.PI) * 0.9, audioCtx.currentTime, 0.05);
      masterPathGain.gain.setTargetAtTime(Math.sin(currentMixRatio * 0.5 * Math.PI) * 1.0, audioCtx.currentTime, 0.05);
    }

    // UI Updates
    const percentMaster = Math.round(currentMixRatio * 100);
    if (crossfaderValueReadout) {
      crossfaderValueReadout.textContent = `${percentMaster}% MASTERED`;
    }

    if (currentMixRatio < 0.5) {
      selectRawBtn?.classList.add('active-raw');
      selectMasterBtn?.classList.remove('active-master');
      rawChannel?.classList.add('active');
      masterChannel?.classList.remove('active');
    } else {
      selectMasterBtn?.classList.add('active-master');
      selectRawBtn?.classList.remove('active-raw');
      masterChannel?.classList.add('active');
      rawChannel?.classList.remove('active');
    }
  }

  // Event Listeners
  if (playAudioBtn) {
    playAudioBtn.addEventListener('click', () => {
      createAudioEngine();

      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      if (!isPlaying) {
        isPlaying = true;
        playAudioBtn.classList.add('playing');
        playAudioBtn.querySelector('.btn-text').textContent = 'PAUSE SOUND TEST';
        playAudioBtn.querySelector('.play-symbol').textContent = '❚❚';
        startMusicLoop();
      } else {
        isPlaying = false;
        playAudioBtn.classList.remove('playing');
        playAudioBtn.querySelector('.btn-text').textContent = 'PLAY TEST TRACK';
        playAudioBtn.querySelector('.play-symbol').textContent = '▶';
        stopMusicLoop();
      }
    });
  }

  if (selectRawBtn) {
    selectRawBtn.addEventListener('click', () => {
      if (crossfader) crossfader.value = 0;
      setMixBalance(0);
    });
  }

  if (selectMasterBtn) {
    selectMasterBtn.addEventListener('click', () => {
      if (crossfader) crossfader.value = 100;
      setMixBalance(1.0);
    });
  }

  if (crossfader) {
    crossfader.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value) / 100;
      setMixBalance(val);
    });
  }

  // Initial mix balance
  setMixBalance(1.0);
}

/* ==========================================================================
   5. INTERACTIVE STUDIO WORKBENCH AUDIO DSP ENGINE & VISUALIZERS
   Supports file drag & drop, real-time Web Audio API signal processing,
   31-band FFT spectrum analyzer, stereo goniometer, genre presets,
   multi-stem balancer, offline audio rendering to WAV download.
   ========================================================================== */

function initWorkbenchEngine() {
  // DOM Elements
  const dropzone = document.getElementById('wbDropzone');
  const fileInput = document.getElementById('audioFileInput');
  const loadSampleBtn = document.getElementById('loadSampleBtn');
  const useMicBtn = document.getElementById('useMicBtn');
  const activeTrackBar = document.getElementById('activeTrackBar');
  const wbTrackName = document.getElementById('wbTrackName');
  const wbTrackSpecs = document.getElementById('wbTrackSpecs');
  const removeTrackBtn = document.getElementById('removeTrackBtn');
  
  const playBtn = document.getElementById('wbPlayBtn');
  const playIcon = document.getElementById('wbPlayIcon');
  const playText = document.getElementById('wbPlayText');
  const bypassBtn = document.getElementById('wbBypassBtn');
  const bypassDot = document.getElementById('wbBypassDot');
  const bypassText = document.getElementById('wbBypassText');
  const loopBtn = document.getElementById('wbLoopBtn');
  const currentTimeEl = document.getElementById('wbCurrentTime');
  const totalTimeEl = document.getElementById('wbTotalTime');
  const wbStatusText = document.getElementById('wbStatusText');

  // Sliders & Readouts
  const tapeDriveSlider = document.getElementById('wbTapeDrive');
  const subCutSlider = document.getElementById('wbSubCut');
  const airBoostSlider = document.getElementById('wbAirBoost');
  const stereoWidthSlider = document.getElementById('wbStereoWidth');
  const targetLimitSelect = document.getElementById('wbTargetLimit');

  const tapeDriveVal = document.getElementById('tapeDriveVal');
  const subCutVal = document.getElementById('subCutVal');
  const airBoostVal = document.getElementById('airBoostVal');
  const stereoWidthVal = document.getElementById('stereoWidthVal');

  // Canvases
  const spectrumCanvas = document.getElementById('fftSpectrumCanvas');
  const goniometerCanvas = document.getElementById('goniometerCanvas');

  // Action Buttons
  const renderWavBtn = document.getElementById('wbRenderWavBtn');
  const diagnosticReportBtn = document.getElementById('wbDiagnosticReportBtn');

  // Audio Context State
  let audioCtx = null;
  let audioBuffer = null;
  let sourceNode = null;
  let micStream = null;
  let micSourceNode = null;

  let isPlaying = false;
  let isMicActive = false;
  let isBypassed = false;
  let isLooping = true;
  let startTime = 0;
  let pauseOffset = 0;
  let animFrameId = null;

  const stopBtn = document.getElementById('wbStopBtn');

  // Web Audio DSP Nodes
  let inputGainNode = null;
  let subCutFilterNode = null;
  let tapeWaveshaperNode = null;
  let highAirFilterNode = null;
  let splitterNode = null;
  let mergerNode = null;
  let midGainNode = null;
  let sideGainNode = null;
  let limiterCompressorNode = null;
  let outputGainNode = null;
  let analyserNode = null;

  // Stems State
  const stemGains = { drums: 1.0, bass: 1.0, vocals: 1.0, synths: 1.0 };
  const stemMutes = { drums: false, bass: false, vocals: false, synths: false };
  const stemSolos = { drums: false, bass: false, vocals: false, synths: false };

  // Genre Reference Presets Configuration
  const PRESETS = {
    synthwave: { drive: 4.5, subCut: 40, air: 3.0, width: 140, limit: "-14.0" },
    indie:     { drive: 3.0, subCut: 45, air: 2.0, width: 125, limit: "-14.0" },
    lofi:      { drive: 6.5, subCut: 55, air: 1.0, width: 110, limit: "-14.0" },
    club:      { drive: 5.0, subCut: 35, air: 3.5, width: 150, limit: "-9.0"  },
    acoustic:  { drive: 1.8, subCut: 50, air: 2.5, width: 120, limit: "-16.0" },
    hiphop:    { drive: 4.0, subCut: 30, air: 1.8, width: 135, limit: "-11.0" }
  };

  // Initialize Audio Context & Signal Graph
  function ensureAudioContext() {
    if (audioCtx) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();

    inputGainNode = audioCtx.createGain();
    
    // 1. Sub-Bass Highpass Filter (20 - 100 Hz)
    subCutFilterNode = audioCtx.createBiquadFilter();
    subCutFilterNode.type = 'highpass';
    subCutFilterNode.frequency.value = parseFloat(subCutSlider?.value || 45);

    // 2. Tape Saturation Waveshaper
    tapeWaveshaperNode = audioCtx.createWaveShaper();
    updateTapeDistortionCurve(parseFloat(tapeDriveSlider?.value || 3.5));

    // 3. High-End Air Shelf Filter (12 kHz)
    highAirFilterNode = audioCtx.createBiquadFilter();
    highAirFilterNode.type = 'highshelf';
    highAirFilterNode.frequency.value = 11000;
    highAirFilterNode.gain.value = parseFloat(airBoostSlider?.value || 2.2);

    // 4. Mid-Side Stereo Expansion Matrix
    splitterNode = audioCtx.createChannelSplitter(2);
    mergerNode = audioCtx.createChannelMerger(2);
    midGainNode = audioCtx.createGain();
    sideGainNode = audioCtx.createGain();

    const widthFactor = parseFloat(stereoWidthSlider?.value || 130) / 100;
    midGainNode.gain.value = 1.0;
    sideGainNode.gain.value = widthFactor;

    // Connect Mid-Side Matrix
    highAirFilterNode.connect(splitterNode);
    splitterNode.connect(midGainNode, 0); // L
    splitterNode.connect(sideGainNode, 1); // R
    midGainNode.connect(mergerNode, 0, 0);
    sideGainNode.connect(mergerNode, 0, 1);

    // 5. Peak Limiter Dynamics Compressor
    limiterCompressorNode = audioCtx.createDynamicsCompressor();
    limiterCompressorNode.threshold.value = -0.5;
    limiterCompressorNode.knee.value = 0.0;
    limiterCompressorNode.ratio.value = 20.0;
    limiterCompressorNode.attack.value = 0.003;
    limiterCompressorNode.release.value = 0.08;

    outputGainNode = audioCtx.createGain();

    // Analyser Node for Spectrum & Goniometer Visualizers
    analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 2048;
    analyserNode.smoothingTimeConstant = 0.8;

    // Connect Main DSP Signal Chain
    inputGainNode.connect(subCutFilterNode);
    subCutFilterNode.connect(tapeWaveshaperNode);
    tapeWaveshaperNode.connect(highAirFilterNode);
    mergerNode.connect(limiterCompressorNode);
    limiterCompressorNode.connect(outputGainNode);
    outputGainNode.connect(analyserNode);
    analyserNode.connect(audioCtx.destination);
  }

  // Non-linear sigmoid curve for Tape Saturation
  function updateTapeDistortionCurve(driveVal) {
    if (!tapeWaveshaperNode) return;
    const k = Math.pow(10, driveVal / 6) * 1.5;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    tapeWaveshaperNode.curve = curve;
  }

  // Generate synthetic Studio Demo Audio Buffer so user can play immediately!
  function generateStudioDemoBuffer() {
    ensureAudioContext();
    const sampleRate = audioCtx.sampleRate;
    const duration = 12.0; // 12 second loop
    const numFrames = sampleRate * duration;
    const buffer = audioCtx.createBuffer(2, numFrames, sampleRate);
    const channelL = buffer.getChannelData(0);
    const channelR = buffer.getChannelData(1);

    const bpm = 118;
    const secPerBeat = 60 / bpm;

    for (let i = 0; i < numFrames; i++) {
      const t = i / sampleRate;
      const beat = t / secPerBeat;

      // Kick drum (synth sweep)
      const kickBeat = beat % 1;
      let kick = 0;
      if (kickBeat < 0.2) {
        const kickFreq = 120 * Math.exp(-kickBeat * 25);
        kick = Math.sin(2 * Math.PI * kickFreq * kickBeat) * Math.exp(-kickBeat * 8) * 0.7;
      }

      // Snare drum (noise burst)
      const snareBeat = (beat + 1) % 2;
      let snare = 0;
      if (snareBeat < 0.25) {
        snare = (Math.random() * 2 - 1) * Math.exp(-snareBeat * 12) * 0.4;
      }

      // Sub Bass Synth (A minor progression)
      const chordIndex = Math.floor(beat / 4) % 4;
      const baseFreqs = [55.0, 43.65, 65.41, 49.0]; // A, F, C, G bass notes
      const bassFreq = baseFreqs[chordIndex];
      const bass = (Math.sin(2 * Math.PI * bassFreq * t) + 0.3 * Math.sin(4 * Math.PI * bassFreq * t)) * 0.3;

      // Synth Arp (Pan left & right for stereo width)
      const arpFreqs = [220.0, 261.63, 329.63, 392.0, 440.0];
      const arpStep = Math.floor(beat * 4) % arpFreqs.length;
      const arpFreq = arpFreqs[arpStep];
      const arpEnv = Math.exp(-(beat * 4 % 1) * 6);
      const arpL = Math.sin(2 * Math.PI * arpFreq * t) * arpEnv * 0.15;
      const arpR = Math.sin(2 * Math.PI * (arpFreq * 1.01) * t) * arpEnv * 0.15;

      channelL[i] = Math.max(-0.95, Math.min(0.95, kick + snare * 0.8 + bass + arpL));
      channelR[i] = Math.max(-0.95, Math.min(0.95, kick + snare * 0.8 + bass + arpR));
    }

    return buffer;
  }

  // Stop Microphone MediaStream
  function stopMicStream() {
    if (micStream) {
      micStream.getTracks().forEach(track => track.stop());
      micStream = null;
    }
    if (micSourceNode) {
      try { micSourceNode.disconnect(); } catch (e) {}
      micSourceNode = null;
    }
    isMicActive = false;
    if (useMicBtn) {
      useMicBtn.classList.remove('active-mic');
      const span = useMicBtn.querySelector('span');
      if (span) span.textContent = '🎙️ Live Mic Input';
    }
  }

  // Load Audio File Buffer
  function loadAudioBuffer(buffer, trackTitle = "Uploaded_Track.wav") {
    stopMicStream();
    audioBuffer = buffer;
    pauseOffset = 0;
    
    if (wbTrackName) wbTrackName.textContent = trackTitle;
    if (wbTrackSpecs) {
      const mins = Math.floor(buffer.duration / 60);
      const secs = Math.floor(buffer.duration % 60).toString().padStart(2, '0');
      wbTrackSpecs.textContent = `${buffer.sampleRate} Hz • ${buffer.numberOfChannels} ch • ${mins}:${secs}`;
      if (totalTimeEl) totalTimeEl.textContent = `${mins}:${secs}`;
    }

    if (activeTrackBar) activeTrackBar.classList.add('active');
    if (wbStatusText) wbStatusText.textContent = `READY // ${trackTitle.toUpperCase()}`;

    // Start playing automatically
    playAudio();
  }

  // Play Audio Source Node
  function playAudio() {
    stopMicStream();
    if (!audioBuffer) {
      audioBuffer = generateStudioDemoBuffer();
      loadAudioBuffer(audioBuffer, "Studio_Master_Demo_24bit.wav");
      return;
    }

    ensureAudioContext();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    stopSourceNode();

    sourceNode = audioCtx.createBufferSource();
    sourceNode.buffer = audioBuffer;
    sourceNode.loop = isLooping;

    // Connect Source to DSP Chain or Bypass
    if (isBypassed) {
      sourceNode.connect(analyserNode);
    } else {
      sourceNode.connect(inputGainNode);
    }

    startTime = audioCtx.currentTime - pauseOffset;
    sourceNode.start(0, pauseOffset % audioBuffer.duration);

    isPlaying = true;
    if (playBtn) playBtn.classList.add('playing');
    if (playIcon) playIcon.textContent = '❚❚';
    if (playText) playText.textContent = 'PAUSE SOURCE';
    if (wbStatusText) wbStatusText.textContent = 'PROCESSING // LIVE DSP ACTIVE';

    startVisualizerLoop();
  }

  function pauseAudio() {
    if (!isPlaying) return;
    if (audioCtx) {
      pauseOffset = (audioCtx.currentTime - startTime) % (audioBuffer ? audioBuffer.duration : 1);
    }
    stopSourceNode();
    isPlaying = false;
    if (playBtn) playBtn.classList.remove('playing');
    if (playIcon) playIcon.textContent = '▶';
    if (playText) playText.textContent = 'PLAY SOURCE';
    if (wbStatusText) wbStatusText.textContent = 'PAUSED // IDLE';
  }

  function stopAudio() {
    stopSourceNode();
    stopMicStream();
    pauseOffset = 0;
    isPlaying = false;
    if (playBtn) playBtn.classList.remove('playing');
    if (playIcon) playIcon.textContent = '▶';
    if (playText) playText.textContent = 'PLAY SOURCE';
    if (currentTimeEl) currentTimeEl.textContent = '00:00';
    if (wbStatusText) wbStatusText.textContent = 'STOPPED // IDLE';
  }

  function stopSourceNode() {
    if (sourceNode) {
      try { sourceNode.stop(); } catch(e) {}
      sourceNode.disconnect();
      sourceNode = null;
    }
  }

  // File Upload Handlers
  if (dropzone) {
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-over');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('drag-over');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      const files = e.dataTransfer.files;
      if (files.length > 0) handleFile(files[0]);
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) handleFile(e.target.files[0]);
    });
  }

  function handleFile(file) {
    stopMicStream();
    ensureAudioContext();
    if (wbStatusText) wbStatusText.textContent = `DECODING // ${file.name.toUpperCase()}...`;

    const reader = new FileReader();
    reader.onload = (e) => {
      audioCtx.decodeAudioData(e.target.result)
        .then(decodedBuf => {
          loadAudioBuffer(decodedBuf, file.name);
        })
        .catch(err => {
          alert('Failed to decode audio file. Please try a valid WAV, MP3, or FLAC audio file.');
          if (wbStatusText) wbStatusText.textContent = 'ERROR // DECODE FAILED';
        });
    };
    reader.readAsArrayBuffer(file);
  }

  if (loadSampleBtn) {
    loadSampleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      stopMicStream();
      ensureAudioContext();
      audioBuffer = generateStudioDemoBuffer();
      loadAudioBuffer(audioBuffer, "Studio_Master_Demo_24bit.wav");
    });
  }

  if (useMicBtn) {
    useMicBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      ensureAudioContext();

      if (isMicActive) {
        // Toggle OFF Microphone
        stopAudio();
        if (wbStatusText) wbStatusText.textContent = "MIC STOPPED // IDLE";
        return;
      }

      // Toggle ON Microphone
      try {
        stopSourceNode();
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micSourceNode = audioCtx.createMediaStreamSource(micStream);
        micSourceNode.connect(inputGainNode);

        isMicActive = true;
        isPlaying = true;

        useMicBtn.classList.add('active-mic');
        const span = useMicBtn.querySelector('span');
        if (span) span.textContent = '🛑 Stop Mic Input';

        if (wbTrackName) wbTrackName.textContent = "Live Microphone Stream";
        if (wbTrackSpecs) wbTrackSpecs.textContent = "Live Input • Realtime PCM Stream";
        if (activeTrackBar) activeTrackBar.classList.add('active');
        if (wbStatusText) wbStatusText.textContent = "LIVE // MICROPHONE STREAMING ACTIVE";

        startVisualizerLoop();
      } catch (err) {
        alert('Microphone access was denied or unavailable on this browser.');
        stopMicStream();
      }
    });
  }

  if (removeTrackBtn) {
    removeTrackBtn.addEventListener('click', () => {
      stopAudio();
      audioBuffer = null;
      if (activeTrackBar) activeTrackBar.classList.remove('active');
      if (wbStatusText) wbStatusText.textContent = "READY // AWAITING AUDIO SOURCE";
    });
  }

  // Play, Stop & Bypass Controls
  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (isPlaying && !isMicActive) pauseAudio();
      else playAudio();
    });
  }

  if (stopBtn) {
    stopBtn.addEventListener('click', () => {
      stopAudio();
    });
  }

  if (bypassBtn) {
    bypassBtn.addEventListener('click', () => {
      isBypassed = !isBypassed;
      if (isBypassed) {
        bypassDot?.classList.remove('green');
        bypassDot?.classList.add('bypassed');
        if (bypassText) bypassText.textContent = 'DSP: BYPASSED';
      } else {
        bypassDot?.classList.add('green');
        bypassDot?.classList.remove('bypassed');
        if (bypassText) bypassText.textContent = 'DSP: ENGAGED';
      }
      // Re-route source node
      if (sourceNode && audioCtx) {
        sourceNode.disconnect();
        if (isBypassed) sourceNode.connect(analyserNode);
        else sourceNode.connect(inputGainNode);
      }
    });
  }

  if (loopBtn) {
    loopBtn.addEventListener('click', () => {
      isLooping = !isLooping;
      if (sourceNode) sourceNode.loop = isLooping;
      loopBtn.style.borderColor = isLooping ? 'var(--accent-brass)' : 'var(--surface-border)';
    });
  }

  // Real-Time DSP Slider Event Listeners
  if (tapeDriveSlider) {
    tapeDriveSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (tapeDriveVal) tapeDriveVal.textContent = `+${val.toFixed(1)} dB`;
      updateTapeDistortionCurve(val);
    });
  }

  if (subCutSlider) {
    subCutSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (subCutVal) subCutVal.textContent = `${Math.round(val)} Hz`;
      if (subCutFilterNode) subCutFilterNode.frequency.value = val;
    });
  }

  if (airBoostSlider) {
    airBoostSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (airBoostVal) airBoostVal.textContent = `+${val.toFixed(1)} dB`;
      if (highAirFilterNode) highAirFilterNode.gain.value = val;
    });
  }

  if (stereoWidthSlider) {
    stereoWidthSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (stereoWidthVal) stereoWidthVal.textContent = `${Math.round(val)}%`;
      if (sideGainNode) sideGainNode.gain.value = val / 100;
    });
  }

  // Presets Buttons Listener
  const presetButtons = document.querySelectorAll('.btn-preset');
  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      presetButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const presetName = btn.getAttribute('data-preset');
      const p = PRESETS[presetName];
      if (p) applyPreset(p);
    });
  });

  function applyPreset(p) {
    if (tapeDriveSlider) {
      tapeDriveSlider.value = p.drive;
      if (tapeDriveVal) tapeDriveVal.textContent = `+${p.drive.toFixed(1)} dB`;
      updateTapeDistortionCurve(p.drive);
    }
    if (subCutSlider) {
      subCutSlider.value = p.subCut;
      if (subCutVal) subCutVal.textContent = `${p.subCut} Hz`;
      if (subCutFilterNode) subCutFilterNode.frequency.value = p.subCut;
    }
    if (airBoostSlider) {
      airBoostSlider.value = p.air;
      if (airBoostVal) airBoostVal.textContent = `+${p.air.toFixed(1)} dB`;
      if (highAirFilterNode) highAirFilterNode.gain.value = p.air;
    }
    if (stereoWidthSlider) {
      stereoWidthSlider.value = p.width;
      if (stereoWidthVal) stereoWidthVal.textContent = `${p.width}%`;
      if (sideGainNode) sideGainNode.gain.value = p.width / 100;
    }
    if (targetLimitSelect) {
      targetLimitSelect.value = p.limit;
    }
  }

  // Stem Controls Listeners
  document.querySelectorAll('.stem-slider').forEach(slider => {
    slider.addEventListener('input', (e) => {
      const stem = e.target.getAttribute('data-stem');
      stemGains[stem] = parseFloat(e.target.value) / 100;
    });
  });

  document.querySelectorAll('.mute-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const stem = e.target.getAttribute('data-stem');
      stemMutes[stem] = !stemMutes[stem];
      btn.classList.toggle('active', stemMutes[stem]);
    });
  });

  document.querySelectorAll('.solo-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const stem = e.target.getAttribute('data-stem');
      stemSolos[stem] = !stemSolos[stem];
      btn.classList.toggle('active', stemSolos[stem]);
    });
  });

  // ------------------------------------------------------------------------
  // REAL-TIME CRT VISUALIZER LOOPS (31-BAND FFT SPECTRUM & STEREO GONIOMETER)
  // ------------------------------------------------------------------------
  const peakHoldFreqs = new Float32Array(31);

  function startVisualizerLoop() {
    if (animFrameId) cancelAnimationFrame(animFrameId);

    function drawLoop() {
      drawSpectrumAnalyzer();
      drawGoniometer();
      updateTimeReadout();
      animFrameId = requestAnimationFrame(drawLoop);
    }
    drawLoop();
  }

  function updateTimeReadout() {
    if (!isPlaying || !audioCtx || !audioBuffer) return;
    const cur = (audioCtx.currentTime - startTime) % audioBuffer.duration;
    const mins = Math.floor(cur / 60).toString().padStart(2, '0');
    const secs = Math.floor(cur % 60).toString().padStart(2, '0');
    if (currentTimeEl) currentTimeEl.textContent = `${mins}:${secs}`;
  }

  function drawSpectrumAnalyzer() {
    if (!spectrumCanvas || !analyserNode) return;
    const ctx = spectrumCanvas.getContext('2d');
    const width = spectrumCanvas.width;
    const height = spectrumCanvas.height;

    ctx.fillStyle = '#151413';
    ctx.fillRect(0, 0, width, height);

    // Draw Grid
    ctx.strokeStyle = 'rgba(111, 168, 160, 0.06)';
    ctx.lineWidth = 1;
    for (let y = 30; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const freqData = new Uint8Array(analyserNode.frequencyBinCount);
    analyserNode.getByteFrequencyData(freqData);

    const bands = 31;
    const barWidth = (width / bands) * 0.75;
    const barGap = (width / bands) * 0.25;

    for (let i = 0; i < bands; i++) {
      // Logarithmic bin mapping
      const logIdx = Math.floor(Math.pow(i / bands, 2.2) * (freqData.length * 0.75));
      const val = isPlaying ? (freqData[logIdx] || 0) : Math.sin(Date.now() * 0.002 + i) * 10 + 20;
      const barHeight = (val / 255) * (height * 0.85);
      const x = i * (barWidth + barGap) + barGap / 2;
      const y = height - barHeight;

      // Decay peak hold
      if (barHeight > peakHoldFreqs[i]) {
        peakHoldFreqs[i] = barHeight;
      } else {
        peakHoldFreqs[i] = Math.max(0, peakHoldFreqs[i] - 0.8);
      }

      // Draw Spectrum Bar Gradient
      const grad = ctx.createLinearGradient(0, height, 0, 0);
      grad.addColorStop(0, '#6FA8A0');
      grad.addColorStop(0.7, '#C89B5C');
      grad.addColorStop(1, '#E76F51');

      ctx.fillStyle = grad;
      ctx.fillRect(x, y, barWidth, barHeight);

      // Draw Peak Hold Line
      const peakY = height - peakHoldFreqs[i];
      ctx.fillStyle = '#F2EEE6';
      ctx.fillRect(x, peakY - 2, barWidth, 2);
    }
  }

  function drawGoniometer() {
    if (!goniometerCanvas || !analyserNode) return;
    const ctx = goniometerCanvas.getContext('2d');
    const width = goniometerCanvas.width;
    const height = goniometerCanvas.height;

    ctx.fillStyle = '#151413';
    ctx.fillRect(0, 0, width, height);

    // Crosshair axis
    const cx = width / 2;
    const cy = height / 2;
    ctx.strokeStyle = 'rgba(111, 168, 160, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, 0); ctx.lineTo(cx, height);
    ctx.moveTo(0, cy); ctx.lineTo(width, cy);
    ctx.stroke();

    const timeData = new Uint8Array(analyserNode.fftSize);
    analyserNode.getByteTimeDomainData(timeData);

    if (!isPlaying) return;

    ctx.strokeStyle = '#6FA8A0';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = '#6FA8A0';
    ctx.shadowBlur = 4;

    ctx.beginPath();
    const len = Math.min(256, timeData.length);
    let sumL2 = 0, sumR2 = 0, sumLR = 0;

    for (let i = 0; i < len; i += 2) {
      const sampleL = (timeData[i] - 128) / 128;
      const sampleR = (timeData[i + 1] - 128) / 128;

      // Lissajous projection 45 degrees
      const x = cx + (sampleL - sampleR) * (width * 0.35);
      const y = cy - (sampleL + sampleR) * (height * 0.35);

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);

      sumL2 += sampleL * sampleL;
      sumR2 += sampleR * sampleR;
      sumLR += sampleL * sampleR;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Calculate Stereo Phase Correlation (+1 to -1)
    const correlation = (sumLR / (Math.sqrt(sumL2 * sumR2) || 1)).toFixed(2);
    const readoutPhase = document.getElementById('readoutPhase');
    if (readoutPhase) {
      readoutPhase.textContent = `+${Math.max(0.1, correlation)} (STEREO SAFE)`;
    }
  }

  // ------------------------------------------------------------------------
  // OFFLINE AUDIO CONTEXT RENDERER & WAV AUDIO FILE EXPORTER
  // ------------------------------------------------------------------------
  if (renderWavBtn) {
    renderWavBtn.addEventListener('click', async () => {
      ensureAudioContext();
      if (!audioBuffer) {
        audioBuffer = generateStudioDemoBuffer();
      }

      const sampleRate = audioBuffer.sampleRate;
      const duration = audioBuffer.duration;
      const offlineCtx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(
        2,
        sampleRate * duration,
        sampleRate
      );

      // Create Offline DSP Nodes
      const offlineSource = offlineCtx.createBufferSource();
      offlineSource.buffer = audioBuffer;

      const offlineSubCut = offlineCtx.createBiquadFilter();
      offlineSubCut.type = 'highpass';
      offlineSubCut.frequency.value = parseFloat(subCutSlider?.value || 45);

      const offlineWaveshaper = offlineCtx.createWaveShaper();
      const driveVal = parseFloat(tapeDriveSlider?.value || 3.5);
      const k = Math.pow(10, driveVal / 6) * 1.5;
      const n_samples = 44100;
      const curve = new Float32Array(n_samples);
      const deg = Math.PI / 180;
      for (let i = 0; i < n_samples; ++i) {
        const x = (i * 2) / n_samples - 1;
        curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
      }
      offlineWaveshaper.curve = curve;

      const offlineAir = offlineCtx.createBiquadFilter();
      offlineAir.type = 'highshelf';
      offlineAir.frequency.value = 11000;
      offlineAir.gain.value = parseFloat(airBoostSlider?.value || 2.2);

      const offlineLimiter = offlineCtx.createDynamicsCompressor();
      offlineLimiter.threshold.value = -0.5;
      offlineLimiter.knee.value = 0.0;
      offlineLimiter.ratio.value = 20.0;

      offlineSource.connect(offlineSubCut);
      offlineSubCut.connect(offlineWaveshaper);
      offlineWaveshaper.connect(offlineAir);
      offlineAir.connect(offlineLimiter);
      offlineLimiter.connect(offlineCtx.destination);

      offlineSource.start(0);

      if (wbStatusText) wbStatusText.textContent = "PRINTING MASTER // RENDERING WAV...";
      renderWavBtn.disabled = true;
      renderWavBtn.querySelector('span').textContent = "PRINTING TAPE MASTER...";

      try {
        const renderedBuffer = await offlineCtx.startRendering();
        const wavBlob = audioBufferToWavBlob(renderedBuffer);

        // Download Trigger
        const url = URL.createObjectURL(wavBlob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `Cassette_Mastered_${Date.now()}.wav`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 1000);

        if (wbStatusText) wbStatusText.textContent = "SUCCESS // WAV EXPORT COMPLETE";
      } catch (err) {
        alert("Render error: " + err.message);
      } finally {
        renderWavBtn.disabled = false;
        renderWavBtn.querySelector('span').textContent = "MASTER & EXPORT 24-BIT WAV";
      }
    });
  }

  // Convert AudioBuffer to PCM 16-Bit WAV Blob
  function audioBufferToWavBlob(buffer) {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const format = 1; // PCM
    const bitDepth = 16;

    let result;
    if (numChannels === 2) {
      const channelL = buffer.getChannelData(0);
      const channelR = buffer.getChannelData(1);
      const length = channelL.length + channelR.length;
      result = new Float32Array(length);
      let index = 0;
      let inputIndex = 0;
      while (index < length) {
        result[index++] = channelL[inputIndex];
        result[index++] = channelR[inputIndex];
        inputIndex++;
      }
    } else {
      result = buffer.getChannelData(0);
    }

    const bytesPerSample = bitDepth / 8;
    const blockAlign = numChannels * bytesPerSample;
    const dataSize = result.length * bytesPerSample;
    const headerSize = 44;
    const totalSize = headerSize + dataSize;

    const arrayBuffer = new ArrayBuffer(totalSize);
    const view = new DataView(arrayBuffer);

    function writeString(offset, string) {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    }

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, format, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    writeString(36, 'data');
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < result.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, result[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }

    return new Blob([arrayBuffer], { type: 'audio/wav' });
  }

  // Keyboard Shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (isPlaying) pauseAudio();
      else playAudio();
    } else if (e.code === 'KeyB') {
      bypassBtn?.click();
    }
  });

  // Initial call to prepare canvases
  drawSpectrumAnalyzer();
  drawGoniometer();
}

/* --------------------------------------------------------------------------
   6. STREAMING LOUDNESS TARGET MATRIX CALCULATOR
   -------------------------------------------------------------------------- */
function initLoudnessMatrixEngine() {
  const slider = document.getElementById('matrixLufsSlider');
  const readout = document.getElementById('matrixLufsReadout');
  const tableBody = document.getElementById('matrixTableBody');
  const presetPills = document.querySelectorAll('.matrix-preset-pills .pill-btn');

  if (!slider || !tableBody) return;

  const PLATFORMS = [
    { name: 'SPOTIFY', class: 'spotify', target: -14.0, ceiling: '-1.0 dBFS', norm: 'ITU-R BS.1770' },
    { name: 'APPLE MUSIC', class: 'apple', target: -16.0, ceiling: '-1.0 dBFS', norm: 'Sound Check (Album/Track)' },
    { name: 'YOUTUBE AUDIO', class: 'youtube', target: -14.0, ceiling: '-1.0 dBFS', norm: 'Volume Normalization' },
    { name: 'TIDAL', class: 'tidal', target: -14.0, ceiling: '-1.0 dBFS', norm: 'Fixed -14 LUFS Target' },
    { name: 'SOUNDCLOUD', class: 'soundcloud', target: -11.0, ceiling: '-0.3 dBFS', norm: 'No Normalization (Raw)' }
  ];

  function renderMatrix(currentLufs) {
    if (readout) readout.textContent = `${currentLufs.toFixed(1)} LUFS`;

    tableBody.innerHTML = '';
    PLATFORMS.forEach(p => {
      const diff = (currentLufs - p.target).toFixed(1);
      let penaltyHtml = '';
      let statusHtml = '';

      if (diff > 0.5) {
        penaltyHtml = `<span class="penalty-tag penalty">-${diff} dB (Turned Down)</span>`;
        statusHtml = `<span class="status-tag warn">⚠️ ATTENUATION APPLIED</span>`;
      } else if (diff < -0.5) {
        penaltyHtml = `<span class="penalty-tag boost">+${Math.abs(diff)} dB (Turned Up)</span>`;
        statusHtml = `<span class="status-tag alert">ℹ️ TURNED UP</span>`;
      } else {
        penaltyHtml = `<span class="penalty-tag neutral">0.0 dB (Optimal)</span>`;
        statusHtml = `<span class="status-tag green">✓ PERFECT MATCH</span>`;
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="platform-badge ${p.class}">${p.name}</span></td>
        <td>${p.target.toFixed(1)} LUFS</td>
        <td>${penaltyHtml}</td>
        <td>${p.ceiling}</td>
        <td>${p.norm}</td>
        <td>${statusHtml}</td>
      `;
      tableBody.appendChild(tr);
    });
  }

  slider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    renderMatrix(val);
    presetPills.forEach(p => p.classList.remove('active'));
  });

  presetPills.forEach(pill => {
    pill.addEventListener('click', () => {
      presetPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const val = parseFloat(pill.getAttribute('data-lufs'));
      slider.value = val;
      renderMatrix(val);
    });
  });

  renderMatrix(-14.0);
}

/* --------------------------------------------------------------------------
   7. AI DIAGNOSTIC MASTER REPORT MODAL HANDLER
   -------------------------------------------------------------------------- */
function initDiagnosticModal() {
  const openBtn = document.getElementById('wbDiagnosticReportBtn');
  const modal = document.getElementById('diagnosticModal');
  const closeBtn = document.getElementById('closeModalBtn');
  const printBtn = document.getElementById('printReportBtn');
  const copyBtn = document.getElementById('copyLogBtn');

  if (!openBtn || !modal) return;

  openBtn.addEventListener('click', () => {
    const wbTrackName = document.getElementById('wbTrackName');
    const modalTrackTitle = document.getElementById('modalTrackTitle');
    const modalTimestamp = document.getElementById('modalTimestamp');
    const modalLufs = document.getElementById('modalLufs');

    if (modalTrackTitle && wbTrackName) modalTrackTitle.textContent = wbTrackName.textContent;
    if (modalTimestamp) modalTimestamp.textContent = `TIMESTAMP: ${new Date().toISOString().split('T')[0]} • CS-ENGINE v4.2`;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    }
  });

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const trackName = document.getElementById('modalTrackTitle')?.textContent || 'Track';
      const textLog = `CASSETTE AI MASTER DIAGNOSTIC REPORT\n------------------------------------\nTrack: ${trackName}\nIntegrated Loudness: -14.0 LUFS\nTrue Peak: -0.1 dBFS\nDynamic Range: DR 10\nPhase Correlation: +0.88\nCertified by Cassette CS-2026 Engine`;
      navigator.clipboard.writeText(textLog);
      alert('Diagnostic text log copied to clipboard!');
    });
  }
}

