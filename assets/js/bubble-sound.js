/*!
 * bubble-sound.js — Touch Bubble Pop & Success Chime Audio Engine
 * Synthesizes dynamic bubble pops and a harmonic success chime tone using Web Audio API.
 */

(function () {
  'use strict';

  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  /**
   * Plays a clean procedural bubble pop sound.
   * @param {number} pitchMultiplier - Pitch modifier (default: 1.0)
   * @param {number} volume - Volume gain (default: 0.22)
   */
  function playBubblePop(pitchMultiplier = 1.0, volume = 0.22) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const jitter = (Math.random() - 0.5) * 60;
      const startFreq = Math.max(160, (320 + jitter) * pitchMultiplier);
      const endFreq = Math.max(300, startFreq * (2.1 + Math.random() * 0.5));
      const duration = 0.07 + Math.random() * 0.02;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.7);

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch (err) {
      // AudioContext fallback
    }
  }

  /**
   * Plays a distinct, rich harmonic success chime when form is submitted successfully.
   * C5 -> E5 -> G5 -> C6 ascending major arpeggio with shimmering bell decay.
   */
  function playSuccessChime() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

      notes.forEach((freq, index) => {
        const noteTime = now + index * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, noteTime);

        const isFinalNote = index === notes.length - 1;
        const duration = isFinalNote ? 0.65 : 0.25;
        const vol = isFinalNote ? 0.35 : 0.22;

        gain.gain.setValueAtTime(0.001, noteTime);
        gain.gain.linearRampToValueAtTime(vol, noteTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(noteTime);
        osc.stop(noteTime + duration + 0.02);
      });
    } catch (err) {
      // AudioContext fallback
    }
  }

  // Expose methods on window object
  window.playBubblePop = playBubblePop;
  window.playSuccessChime = playSuccessChime;

  // Trigger bubble pop on ANY touch or click anywhere on the webpage
  document.addEventListener('pointerdown', (e) => {
    let pitch = 1.0;
    const target = e.target.closest('.skill-chip, .btn, .btn-primary, .bento-card, .card, .contact-link, .nav-links a');
    if (target) {
      if (target.classList.contains('skill-chip')) pitch = 1.25 + Math.random() * 0.3;
      else if (target.classList.contains('btn') || target.classList.contains('btn-primary')) pitch = 1.1;
      else pitch = 0.95 + Math.random() * 0.2;
    } else {
      pitch = 0.85 + Math.random() * 0.4;
    }
    playBubblePop(pitch, 0.22);
  }, { passive: true });

})();
