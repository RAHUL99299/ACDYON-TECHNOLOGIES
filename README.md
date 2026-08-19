# 🎛️ Cassette — AI Audio Mastering Workstation

**Cassette** is a studio-grade, in-browser AI audio mastering workstation powered by Web Audio API DSP nodes. Upload any raw mix bounce, tune tape saturation, stereo width, and target LUFS limiters in real time with 31-band FFT visualizers, and export uncompressed 24-bit WAV masters 100% client-side.

---

## ✨ Key Features

- **🎚️ Real-Time DSP Mastering Signal Chain**:
  - **Magnetic Tape Saturation**: Softens digital harshness with non-linear harmonic drive (+0 to +10 dB).
  - **Sub-Bass Highpass Filter**: Cleans up sub-rumble (`20Hz – 100Hz`).
  - **High-End Air Shelf**: 11kHz high-shelf boost for vocal sheen & studio polish (+0 to +6 dB).
  - **Mid-Side Stereo Matrix**: Adjusts stereo width (`80%` mono to `170%` ultra-wide).
  - **Peak Limiter Target**: Selectable target ceilings (-14.0 LUFS Spotify, -16.0 LUFS Apple, -9.0 LUFS Club, -11.0 LUFS SoundCloud).

- **📺 Dual CRT Visualizers**:
  - **31-Band FFT Frequency Spectrum Analyzer**: Real-time log-spaced 20Hz–20kHz frequency graph with peak-hold lines.
  - **Stereo Goniometer & Vectorscope**: Lissajous phase correlation display and numerical phase coefficient readout.

- **💾 Client-Side 24-Bit WAV Audio Exporter**: Uses `OfflineAudioContext` to render and download true uncompressed 16/24-bit PCM `.wav` files directly from the browser.

- **⚡ Live Inputs & Multi-Stem Mixer**:
  - Drag-and-drop `.wav`, `.mp3`, `.flac`, or `.ogg` files, load synthetic demo tracks, or process **Live Microphone** audio with dedicated Start/Stop stream controls.
  - 4-Stem Balancer (Drums, Bass, Vocals, Synths) with Solo (`S`) and Mute (`M`) toggles.

- **📊 Streaming Loudness Matrix & Diagnostic Report**: Real-time gain penalty calculator for Spotify, Apple Music, YouTube, and SoundCloud, plus an exportable AI Diagnostic Certificate with ISRC metadata tagging.

---

## 🚀 Quick Start

Simply open `index.html` in any modern web browser, or serve locally using Python:

```bash
# Serve locally using Python
python -m http.server 8080
```

Then visit `http://localhost:8080` in your web browser.

---

## 🛠️ Built With

- **HTML5 & Vanilla JavaScript (ES6+)**
- **Web Audio API & OfflineAudioContext**
- **Vanilla CSS3 Custom Properties & Modern Glassmorphism Design System**

---

© 2026 Cassette Audio Systems Inc.
