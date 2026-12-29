(() => {
  'use strict';
  let ctx, bus, volume, sounds, active = false, change = 0;
  const voices = new Set();
  const noise = () => Math.random() * 2 - 1;
  const rate = 24000;

  // Prepare short stereo samples once. The animation then only starts voices.
  function sample(kind) {
    const boom = kind === 'burst', hiss = kind === 'launch';
    const n = Math.round(rate * (boom ? 3.2 : hiss ? 0.85 : 1.15));
    const buffer = ctx.createBuffer(2, n, rate);
    const dry = new Float32Array(n);
    let bass = 0, body = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const t = i / rate, white = noise(), high = white - last;
      last = white;
      // Air blast, a short sharp report and a slower low-frequency rumble.
      if (boom) {
        body += 0.12 * (white - body);
        bass += 0.024 * (body - bass);
        dry[i] = Math.min(1, t * 850) * (0.42 * white * Math.exp(-55 * t)
          + 1.7 * body * Math.exp(-13 * t) + 4.2 * bass * Math.exp(-4.8 * t));
      } else if (hiss) {
        body += (0.12 + 0.39 * t) * (white - body);
        dry[i] = (body * 0.27 + high * 0.04) * Math.sin(Math.PI * i / n) * Math.exp(-2.2 * t);
      }
    }
    for (let ch = 0; ch < 2; ch++) {
      const out = buffer.getChannelData(ch);
      out.set(dry);
      // Scattered, individually decaying sparks.
      for (let k = 0; k < (boom ? 96 : hiss ? 20 : 54); k++) {
        const pos = Math.floor(rate * ((boom ? 0.19 : 0.015) + Math.random() * (boom ? 1.28 : 0.56)));
        let amp = (hiss ? 0.04 : 0.22) * Math.random() ** 2 * Math.exp(-pos / rate);
        const decay = 0.973 + Math.random() * 0.021;
        for (let i = pos; i < n && amp > 0.0001; i++, amp *= decay) out[i] += noise() * amp;
      }
      // Diffuse reflections with slightly different arrival times at each ear.
      for (const delay of [0.081, 0.147, 0.239, 0.331]) {
        const lag = Math.floor(rate * (delay + noise() * 0.014));
        let echo = 0;
        for (let i = lag; i < n; i++) {
          echo += 0.34 * (out[i - lag] - echo);
          out[i] += echo * (boom ? 0.235 : 0.09);
        }
      }
      for (let i = 0; i < 1200; i++) out[n - i - 1] *= i / 1200;
    }
    return buffer;
  }

  function play(buffer, pan, gain) {
    if (!active || ctx.state !== 'running' || voices.size >= 32) return;
    const source = ctx.createBufferSource(), level = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = 1 + noise() * 0.115;
    level.gain.value = gain;
    source.connect(level);
    const stereo = ctx.createStereoPanner?.();
    if (stereo) {
      stereo.pan.value = Math.max(-1, Math.min(1, pan)) * 0.8;
      level.connect(stereo);
    }
    (stereo || level).connect(bus);
    voices.add(source);
    source.onended = () => {
      voices.delete(source);
      source.disconnect();
      level.disconnect();
      stereo?.disconnect();
    };
    source.start();
  }

  async function enable() {
    const id = ++change;
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        bus = ctx.createDynamicsCompressor();
        bus.threshold.value = -15;
        bus.knee.value = 5;
        bus.ratio.value = 20;
        bus.attack.value = 0.002;
        bus.release.value = 0.22;
        volume = ctx.createGain();
        volume.gain.value = 0;
        bus.connect(volume);
        volume.connect(ctx.destination);
      }
      await ctx.resume();
      if (id !== change || ctx.state !== 'running') return false;
      sounds ??= { sparks: sample('sparks'), hiss: sample('launch'),
        bursts: [sample('burst'), sample('burst'), sample('burst')] };
      active = true;
      volume.gain.setTargetAtTime(0.58, ctx.currentTime, 0.008);
      play(sounds.sparks, 0, 0.88);
      return true;
    } catch { active = false; return false; }
  }

  function disable() {
    active = false;
    const id = ++change;
    if (!ctx || ctx.state === 'closed') return;
    volume.gain.setTargetAtTime(0, ctx.currentTime, 0.007);
    for (const source of voices) source.stop(ctx.currentTime + 0.04);
    setTimeout(() => {
      if (id === change && ctx.state === 'running') ctx.suspend().catch(() => {});
    }, 60);
  }

  window.pyroSound = {
    enable, disable,
    launch(pan = 0) { if (active) play(sounds.hiss, pan, 0.86); },
    burst(pan = 0, power = 1) {
      if (active) play(sounds.bursts[Math.floor(Math.random() * 3)], pan,
        0.7 * Math.max(0.3, Math.min(1, power)));
    }
  };
})();
