/**
 * Gölün sesi: rüzgâr, kıyıya vuran su ve cırcır böcekleri.
 * Kayıt dosyası yok; tarayıcı sesi o an üretir.
 */
export function createAmbience(ctx: BaseAudioContext, crickets: boolean): GainNode {
  const out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);

  const length = ctx.sampleRate * 7;
  const noise = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = noise.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < length; i++) {
    brown = (brown + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = brown * 3.5;
  }
  // Dikişi duyulmasın: son yarım saniye başa karışır
  const fade = ctx.sampleRate / 2;
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    data[length - fade + i] = data[length - fade + i] * (1 - t) + data[i] * t;
  }

  const layer = (type: BiquadFilterType, freq: number, gain: number, lfos: number[]) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    src.loopStart = 0.5;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const amp = ctx.createGain();
    amp.gain.value = gain;
    for (const f of lfos) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = f;
      const depth = ctx.createGain();
      depth.gain.value = (gain * 0.8) / lfos.length;
      lfo.connect(depth).connect(amp.gain);
      lfo.start();
    }
    src.connect(filter).connect(amp).connect(out);
    src.start(0, Math.random() * 5);
  };
  layer('lowpass', 420, 0.5, [0.07, 0.113]);
  layer('bandpass', 950, 0.55, [0.23, 0.31]);

  if (crickets) {
    for (const [freq, rate, pan] of [
      [4300, 15, -0.6],
      [4720, 18, 0.7],
    ]) {
      const tone = ctx.createOscillator();
      tone.frequency.value = freq;
      const chirp = ctx.createGain();
      chirp.gain.value = 0;
      const pulse = ctx.createOscillator();
      pulse.frequency.value = rate;
      const depth = ctx.createGain();
      depth.gain.value = 0.006;
      const phrase = ctx.createGain();
      phrase.gain.value = 0.5;
      const slow = ctx.createOscillator();
      slow.type = 'square';
      slow.frequency.value = rate / 34;
      const half = ctx.createGain();
      half.gain.value = 0.5;
      const side = ctx.createStereoPanner();
      side.pan.value = pan;
      pulse.connect(depth).connect(chirp.gain);
      slow.connect(half).connect(phrase.gain);
      tone.connect(chirp).connect(phrase).connect(side).connect(out);
      tone.start();
      pulse.start();
      slow.start();
    }
  }
  return out;
}
