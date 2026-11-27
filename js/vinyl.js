/* ============================================================
   AISHTHETIC PORTFOLIO - vinyl.js
   1. Intro "gate": a turntable. The visitor picks a record, clicks the
      vinyl, and the portfolio opens. Shown once per browser session.
   2. Mini player (bottom-left): play/pause, change song, mute, volume.
      Settings are remembered across pages.

   ---------------- THE RECORDS (edit TRACKS below) ----------------
   source 'ambient'  Music generated live in the browser (Web Audio API).
                     No file, nothing copyrighted.
   source 'youtube'  An official YouTube upload, played in YouTube's own
                     embedded player. That's the legal way to play a
                     commercial song on your site (hosting the MP3 yourself
                     isn't). Paste the video link or ID into `youtube`.
                     Use the official upload (label, composer or show
                     channel) and make sure embedding is allowed: on
                     YouTube, Share -> Embed should work.
   source 'file'     An audio file in the /audio folder (MP3 is safest).
                     Plays with no video at all, so it previews on the
                     intro too. Only use music you're allowed to put online:
                     royalty-free tracks (check the licence, add a credit in
                     `artist` if it asks for one) or your own recordings.
   A song with an empty `youtube` link or `file` is hidden from visitors.
   `label` is the colour of the record's centre label.
   ============================================================ */
(function () {
  'use strict';

  const TRACKS = [
    {
      id: 'linen', source: 'ambient', piece: 'linen',
      title: 'Linen Days', from: 'Ambient', artist: 'Ambient · generated live'
    },
    {
      id: 'lamplight', source: 'ambient', piece: 'waltz',
      title: 'Lamplight Waltz', from: 'Jazz piano', artist: 'Jazz waltz · generated live',
      label: '#3E4A8C'
    },
    // YouTube songs: `intro: false` keeps them off the intro vinyl. They're in
    // the mini player's song list, and play with the video in the footer.
    {
      id: 'mia-seb', source: 'youtube', youtube: 'https://youtu.be/KuqKrF5qQTs?list=RDKuqKrF5qQTs',
      title: 'Mia & Sebastian’s Theme', from: 'La La Land', artist: 'Justin Hurwitz · La La Land',
      label: '#5B4A9A', intro: false
    },
    {
      id: 'green-light', source: 'youtube', youtube: 'https://youtu.be/FikTn2EHmVA?list=RDFikTn2EHmVA',
      title: 'My Green Light', from: 'The Great Gatsby', artist: 'The Great Gatsby · Broadway cast',
      label: '#356B4A', intro: false,
      note: 'Aishley’s favorite musical'   // optional: a ♥ badge + legend line in the song list
    }
    // ---- Add your own audio files here (copy, fill in, remove the // ) ----
    // ,{
    //   id: 'my-song', source: 'file', file: 'audio/my-song.mp3',
    //   title: 'Song title', from: 'Short subtitle', artist: 'Artist · credit',
    //   label: '#7A4E8C'
    // }
  ];
  const DEFAULT_VOLUME = 0.5;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const html = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- helpers ----------
  function get(store, key) { try { return window[store].getItem(key); } catch (e) { return null; } }
  function set(store, key, val) { try { window[store].setItem(key, val); } catch (e) { /* not saved */ } }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
  function ytId(v) {
    if (!v) return '';
    const m = String(v).match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    if (m) return m[1];
    return /^[\w-]{11}$/.test(v) ? v : '';
  }

  const available = TRACKS.filter((t) => {
    if (t.source === 'ambient') return !!AudioCtx;
    if (t.source === 'file') return !!t.file;
    return !!ytId(t.youtube);
  });
  if (!available.length) { html.classList.remove('gate-pending'); return; }

  let current = available.find((t) => t.id === get('localStorage', 'vinyl-track')) || available[0];
  let playing = false;
  let volume = parseFloat(get('localStorage', 'vinyl-volume'));
  if (isNaN(volume) || volume < 0 || volume > 1) volume = DEFAULT_VOLUME;
  let muted = get('localStorage', 'vinyl-muted') === '1';

  // ======================== GENERATED PIECES ========================
  // Original music written as code. Each piece has init() (its running state)
  // and step(engine, time, state), which schedules one chunk and returns its length.
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const PIECES = {
    // "Linen Days": Fmaj7 - Em7 - Dm9 - Cmaj7, slow pads with soft bells.
    linen: {
      brightness: 1700,
      init() { return { i: 0 }; },
      step(e, t, s) {
        const L = 7.5;
        const chords = [
          { bass: 41, notes: [53, 57, 60, 64] },
          { bass: 40, notes: [52, 55, 59, 62] },
          { bass: 38, notes: [50, 53, 57, 60, 64] },
          { bass: 36, notes: [48, 52, 55, 59] }
        ];
        const chord = chords[s.i++ % chords.length];
        // Pad: two slightly detuned voices per note, long swell, overlapping release.
        chord.notes.forEach((n, i) => {
          const pan = (i / (chord.notes.length - 1) - 0.5) * 0.6;
          e.tone('triangle', n, t, 2.4, L - 2.4, 3.2, 0.028, -6, pan);
          e.tone('sine', n, t, 2.4, L - 2.4, 3.2, 0.03, 7, -pan);
        });
        e.tone('sine', chord.bass, t, 1.2, L - 1.2, 2.5, 0.09, 0, 0);
        // Bells: a few soft notes at loose, human-ish times.
        const bells = [72, 74, 76, 79, 81, 84].concat(chord.notes.map((n) => n + 12));
        const count = 1 + Math.floor(Math.random() * 3);
        for (let k = 0; k < count; k++) {
          if (Math.random() < 0.25) continue;
          const at = t + 0.8 + Math.random() * (L - 1.6);
          const pan = Math.random() * 0.8 - 0.4;
          const note = pick(bells);
          e.tone('sine', note, at, 0.012, 0.05, 2.8, 0.05, 0, pan);
          e.tone('sine', note + 12, at, 0.008, 0.02, 1.2, 0.012, 0, pan);
        }
        return L;
      }
    },

    // "Lamplight Waltz": an original jazz-piano waltz in F, 3/4 at about 88 bpm.
    // Bass on beat 1, soft chords on 2 and 3, a light brush, and a melody that
    // is improvised from the chord tones each time (so it never repeats exactly).
    waltz: {
      brightness: 3400,
      level: 3.2, // short piano notes sound quieter than long pads, so lift it
      init() { return { bar: 0, note: 72 }; },
      step(e, t, s) {
        const beat = 60 / 88;
        // 16-bar form of standard jazz changes (chord names are just labels here).
        const form = [
          { bass: 41, comp: [57, 60, 64], tones: [65, 69, 72, 76, 77] },      // Fmaj7
          { bass: 38, comp: [53, 57, 60, 64], tones: [65, 69, 72, 74, 77] },  // Dm9
          { bass: 43, comp: [58, 62, 65], tones: [65, 67, 70, 74, 77] },      // Gm7
          { bass: 36, comp: [58, 64, 69], tones: [64, 67, 70, 72, 76] },      // C13
          { bass: 45, comp: [55, 60, 64], tones: [64, 67, 69, 72, 76] },      // Am7
          { bass: 38, comp: [54, 60, 64], tones: [66, 69, 72, 74, 78] },      // D7(9)
          { bass: 43, comp: [58, 62, 65], tones: [65, 67, 70, 74, 77] },      // Gm7
          { bass: 36, comp: [58, 65, 67], tones: [65, 67, 70, 72, 77] },      // C7sus
          { bass: 46, comp: [57, 62, 65], tones: [65, 69, 70, 74, 77] },      // Bbmaj7
          { bass: 46, comp: [61, 65, 67], tones: [65, 67, 70, 73, 77] },      // Bbm6
          { bass: 45, comp: [55, 60, 64], tones: [64, 67, 69, 72, 76] },      // Am7
          { bass: 44, comp: [59, 62, 65], tones: [65, 68, 71, 74, 77] },      // Abdim7
          { bass: 43, comp: [58, 62, 65], tones: [65, 67, 70, 74, 77] },      // Gm7
          { bass: 36, comp: [58, 64, 69], tones: [64, 67, 70, 72, 76] },      // C13
          { bass: 41, comp: [57, 60, 64], tones: [65, 69, 72, 76, 77] },      // Fmaj7
          { bass: 36, comp: [58, 64, 67], tones: [64, 67, 70, 72, 76] }       // C7
        ];
        const i = s.bar % form.length;
        const chord = form[i];
        const next = form[(i + 1) % form.length];
        s.bar++;

        // Bass: root on 1; sometimes a walking note on 3 leading into the next bar.
        e.tone('sine', chord.bass, t, 0.01, 0.12, 1.1, 0.12, 0, 0);
        e.tone('triangle', chord.bass + 12, t, 0.01, 0.05, 0.6, 0.02, 0, 0);
        if (Math.random() < 0.5) {
          const approach = next.bass + (Math.random() < 0.5 ? -1 : 1);
          e.tone('sine', approach, t + beat * 2, 0.01, 0.08, 0.6, 0.08, 0, 0);
        }

        // Piano comping on 2 and 3 (now and then lay out on 3, for a lilt).
        [1, 2].forEach((b) => {
          if (b === 2 && Math.random() < 0.3) return;
          const at = t + beat * b + Math.random() * 0.015;
          chord.comp.forEach((n, k) => {
            e.tone('triangle', n, at, 0.006, 0.04, 0.55, 0.022, 0, (k - 1) * 0.25);
            e.tone('sine', n + 12, at, 0.004, 0.02, 0.3, 0.006, 0, (k - 1) * 0.25);
          });
          e.brush(at, b === 1 ? 0.035 : 0.022);
        });

        // Melody: a waltz rhythm ([start beat, length] pairs), each note stepping
        // to a nearby chord tone; every 4th bar ends the phrase on a long note.
        const phraseEnd = i % 4 === 3;
        const rhythm = phraseEnd ? [[0, 3]] : pick([
          [[0, 3]], [[0, 1], [1, 2]], [[0, 2], [2, 1]], [[0, 1], [1, 1], [2, 1]],
          [[1, 2]], [[1, 1], [2, 1]]   // these two rest on beat 1
        ]);
        rhythm.forEach(([start, len]) => {
          const nearby = chord.tones.slice().sort((a, b) => Math.abs(a - s.note) - Math.abs(b - s.note));
          let n = pick(nearby.slice(0, phraseEnd ? 2 : 3));
          if (n === s.note && Math.random() < 0.6) n = nearby[1];
          s.note = Math.max(64, Math.min(81, n));
          const at = t + start * beat + Math.random() * 0.02;
          const dur = len * beat;
          e.tone('triangle', s.note, at, 0.006, 0.05, Math.min(2.2, dur + 0.6), 0.05, 0, 0.1);
          e.tone('sine', s.note + 12, at, 0.004, 0.03, Math.min(1.2, dur), 0.012, 0, 0.1);
        });
        return beat * 3;
      }
    }
  };

  // ======================== SOURCE 1: GENERATED MUSIC ========================
  const ambient = {
    ctx: null, master: null, fade: null, bus: null, filter: null,
    timer: null, playing: false,

    build() {
      if (this.ctx || !AudioCtx) return !!this.ctx;
      const ctx = this.ctx = new AudioCtx();

      this.master = ctx.createGain();               // user volume + mute
      this.fade = ctx.createGain();                 // play/pause fades
      this.fade.gain.value = 0;
      const limiter = ctx.createDynamicsCompressor(); // safety net so loud settings never clip
      limiter.threshold.value = -6;
      limiter.ratio.value = 12;
      this.fade.connect(this.master).connect(limiter).connect(ctx.destination);
      this.applyVolume(true);

      // Music bus -> warm low-pass (slowly breathing) -> dry + reverb -> fade
      this.bus = ctx.createGain();
      this.filter = ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 1700;
      this.filter.Q.value = 0.4;
      const lfo = ctx.createOscillator();
      const lfoDepth = ctx.createGain();
      lfo.frequency.value = 0.04;
      lfoDepth.gain.value = 450;
      lfo.connect(lfoDepth).connect(this.filter.frequency);
      lfo.start();

      const dry = ctx.createGain(); dry.gain.value = 0.75;
      const wet = ctx.createGain(); wet.gain.value = 0.55;
      const reverb = ctx.createConvolver();
      reverb.buffer = this.impulse(3.8);
      this.bus.connect(this.filter);
      this.filter.connect(dry).connect(this.fade);
      this.filter.connect(reverb).connect(wet).connect(this.fade);

      this.crackle();
      return true;
    },

    // Decaying stereo noise = a soft room reverb, no file needed.
    impulse(seconds) {
      const ctx = this.ctx;
      const len = Math.floor(ctx.sampleRate * seconds);
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
      }
      return buf;
    },

    // Quiet hiss + random pops, looped, like a well-loved record.
    crackle() {
      const ctx = this.ctx;
      const len = ctx.sampleRate * 6;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let pop = 0;
      for (let i = 0; i < len; i++) {
        if (Math.random() < 0.00018) pop = (Math.random() * 0.6 + 0.2) * (Math.random() < 0.5 ? -1 : 1);
        d[i] = (Math.random() * 2 - 1) * 0.012 + pop;
        pop *= 0.82;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 2600;
      band.Q.value = 0.6;
      const g = ctx.createGain();
      g.gain.value = 0.32;
      src.connect(band).connect(g).connect(this.fade);
      src.start();
    },

    hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); },

    // Switch to another piece. Notes already scheduled for the old one fade
    // out on their own bus, so the two never pile up.
    piece: null,
    nextTime: 0,
    setPiece(name) {
      if (this.piece && this.piece.name === name) return;
      const def = PIECES[name] || PIECES.linen;
      this.piece = { name, def, state: def.init() };
      if (!this.ctx) return;
      const ctx = this.ctx;
      const old = this.bus;
      if (old) {
        old.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
        setTimeout(() => old.disconnect(), 2500);
      }
      this.bus = ctx.createGain();
      this.bus.gain.value = def.level || 1; // evens out loudness between pieces
      this.bus.connect(this.filter);
      this.filter.frequency.setTargetAtTime(def.brightness, ctx.currentTime, 0.4);
      this.nextTime = ctx.currentTime + 0.15;
    },

    // A short filtered-noise "brush" for the waltz.
    brush(start, peak) {
      const ctx = this.ctx;
      if (!this.noiseBuf) {
        const len = Math.floor(ctx.sampleRate * 0.4);
        this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5000;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(peak, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      src.connect(hp).connect(g).connect(this.fade); // skips the warm filter so it stays airy
      src.start(start);
      src.stop(start + 0.35);
    },

    tone(type, midi, start, attack, hold, release, peak, detune, pan) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = this.hz(midi);
      if (detune) osc.detune.value = detune;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(peak, start + attack);
      g.gain.setValueAtTime(peak, start + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, start + attack + hold + release);
      let out = g;
      if (pan && ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = pan;
        g.connect(p);
        out = p;
      }
      out.connect(this.bus);
      osc.connect(g);
      osc.start(start);
      osc.stop(start + attack + hold + release + 0.1);
    },

    // Schedule a few seconds ahead; each piece's step() writes one chunk
    // (a chord or a bar) and says how long it lasts.
    tick() {
      if (!this.ctx || this.ctx.state !== 'running' || !this.piece) return;
      const ahead = this.ctx.currentTime + 3;
      if (this.nextTime < this.ctx.currentTime) this.nextTime = this.ctx.currentTime + 0.1;
      while (this.nextTime < ahead) {
        this.nextTime += this.piece.def.step(this, this.nextTime, this.piece.state);
      }
    },

    applyVolume(instant) {
      if (!this.master) return;
      const target = muted ? 0 : 3 * volume * volume; // squared feels more even to the ear
      const g = this.master.gain;
      g.cancelScheduledValues(this.ctx.currentTime);
      if (instant) g.value = target;
      else g.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    },

    // Resolves true if sound actually started.
    play(track) {
      if (!this.build()) return Promise.resolve(false);
      this.setPiece((track && track.piece) || 'linen');
      const ctx = this.ctx;
      return ctx.resume().then(() => {
        if (ctx.state !== 'running') return false;
        this.playing = true;
        const g = this.fade.gain;
        g.cancelScheduledValues(ctx.currentTime);
        g.setValueAtTime(g.value, ctx.currentTime);
        g.linearRampToValueAtTime(1, ctx.currentTime + 2);
        if (!this.timer) {
          this.tick();
          this.timer = setInterval(() => this.tick(), 400);
        }
        return true;
      }, () => false);
    },

    pause() {
      if (!this.ctx) return;
      this.playing = false;
      const ctx = this.ctx;
      const g = this.fade.gain;
      g.cancelScheduledValues(ctx.currentTime);
      g.setValueAtTime(g.value, ctx.currentTime);
      g.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
      setTimeout(() => { if (!this.playing) ctx.suspend(); }, 550);
    }
  };

  // ======================== SOURCE 2: YOUTUBE ========================
  // YouTube's rules say the player has to stay visible (at least 200x200)
  // while it plays, so YouTube songs show in a small record-sleeve card.
  // It's already the smallest size YouTube allows; hiding it breaks their terms.
  const videoCard = document.createElement('div');
  videoCard.className = 'vinyl-video';
  videoCard.setAttribute('role', 'region');
  videoCard.setAttribute('aria-label', 'Now playing');
  videoCard.innerHTML = `
    <div class="vv-frame"></div>`;

  const yt = {
    api: null, player: null, ready: null, videoId: '', waiters: [], fadeTimer: null, playing: false,

    loadApi() {
      if (this.api) return this.api;
      this.api = new Promise((resolve) => {
        if (window.YT && window.YT.Player) { resolve(true); return; }
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => { if (prev) prev(); resolve(true); };
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.async = true;
        s.onerror = () => resolve(false);
        document.head.appendChild(s);
      });
      return this.api;
    },

    // Create the player (once) with this song cued, or cue a different song.
    prepare(track, startAt) {
      const id = ytId(track.youtube);
      if (!videoCard.isConnected) document.body.appendChild(videoCard);
      if (this.ready) {
        return this.ready.then((ok) => {
          if (ok && this.videoId !== id) {
            this.videoId = id;
            this.player.cueVideoById({ videoId: id, startSeconds: startAt || 0 });
          }
          return ok;
        });
      }
      this.videoId = id;
      this.ready = this.loadApi().then((ok) => {
        if (!ok) return false;
        return new Promise((resolve) => {
          const mount = document.createElement('div');
          videoCard.querySelector('.vv-frame').appendChild(mount);
          this.player = new window.YT.Player(mount, {
            host: 'https://www.youtube-nocookie.com',
            width: '100%', height: '100%', videoId: id,
            playerVars: { playsinline: 1, rel: 0, start: Math.floor(startAt || 0) },
            events: {
              onReady: () => resolve(true),
              onStateChange: (e) => this.onState(e.data),
              onError: (e) => this.onError(e.data)
            }
          });
        });
      });
      return this.ready;
    },

    target() { return muted ? 0 : Math.round(volume * 100); },

    fadeTo(to, ms, then) {
      clearInterval(this.fadeTimer);
      const from = this.player.getVolume();
      const steps = Math.max(1, Math.round(ms / 50));
      let i = 0;
      this.fadeTimer = setInterval(() => {
        i++;
        this.player.setVolume(Math.round(from + (to - from) * (i / steps)));
        if (i >= steps) { this.stopFade(); if (then) then(); }
      }, 50);
    },

    stopFade() { clearInterval(this.fadeTimer); this.fadeTimer = null; },

    // Resolves true once the song is actually playing (false if the browser blocked it).
    play(track) {
      const id = ytId(track.youtube);
      return (this.ready || this.prepare(track)).then((ok) => {
        if (!ok) return false;
        this.playing = true;
        this.stopFade();
        this.player.unMute();
        this.player.setVolume(0);
        // A different song: load it with autoplay in one step (calling
        // playVideo right after cueing a new video gets ignored by YouTube).
        const data = this.player.getVideoData ? this.player.getVideoData() : null;
        if (data && data.video_id && data.video_id !== id) {
          this.videoId = id;
          this.player.loadVideoById({ videoId: id });
        } else {
          this.player.playVideo();
        }
        return this.waitForPlaying(6000).then((started) => {
          if (!started) { this.playing = false; return false; }
          this.fadeTo(this.target(), 1500);
          return true;
        });
      });
    },

    pause() {
      if (!this.player) return;
      this.playing = false;
      this.fadeTo(0, 500, () => { if (!this.playing) this.player.pauseVideo(); });
    },

    applyVolume() {
      if (!this.player || !this.playing) return;
      this.stopFade();
      this.player.setVolume(this.target());
    },

    time() { return this.player && this.player.getCurrentTime ? this.player.getCurrentTime() : 0; },

    waitForPlaying(ms) {
      return new Promise((resolve) => {
        if (this.player.getPlayerState() === 1) { resolve(true); return; }
        const check = (s) => { if (s !== 1) return false; clearTimeout(timer); resolve(true); return true; };
        const timer = setTimeout(() => { this.waiters = this.waiters.filter((w) => w !== check); resolve(false); }, ms);
        this.waiters.push(check);
      });
    },

    onState(s) {
      this.waiters = this.waiters.filter((w) => !w(s));
      if (s === 0) { this.player.seekTo(0, true); this.player.playVideo(); return; } // loop the song
      // Keep the mini player in sync if someone uses YouTube's own controls.
      if (s === 2 && this.playing) { this.playing = false; syncFromYouTube(false); }
      if (s === 1 && !this.playing) { this.playing = true; this.player.setVolume(this.target()); syncFromYouTube(true); }
    },

    onError(code) {
      this.playing = false;
      onYouTubeError(code);
    }
  };
  // ======================== SOURCE 3: AUDIO FILES ========================
  // A plain <audio> element: no video, no player on screen.
  const fileSrc = {
    el: null, track: null, playing: false, fadeTimer: null, seekTo: 0,

    load(track) {
      if (!this.el) {
        this.el = new Audio();
        this.el.loop = true;
        this.el.preload = 'auto';
        this.el.addEventListener('error', () => { if (this.track) onFileError(this.track); });
        this.el.addEventListener('loadedmetadata', () => {
          if (this.seekTo) { try { this.el.currentTime = this.seekTo; } catch (e) { /* ignore */ } this.seekTo = 0; }
        });
      }
      if (this.track !== track) { this.track = track; this.el.src = track.file; }
    },

    target() { return muted ? 0 : volume * volume; }, // squared feels more even to the ear

    stopFade() { clearInterval(this.fadeTimer); this.fadeTimer = null; },
    fadeTo(to, ms, then) {
      this.stopFade();
      const from = this.el.volume;
      const steps = Math.max(1, Math.round(ms / 50));
      let i = 0;
      this.fadeTimer = setInterval(() => {
        i++;
        this.el.volume = Math.min(1, Math.max(0, from + (to - from) * (i / steps)));
        if (i >= steps) { this.stopFade(); if (then) then(); }
      }, 50);
    },

    // Resolves true once it's actually playing (false if the browser blocked it).
    play(track) {
      this.load(track);
      this.playing = true;
      this.stopFade();
      this.el.muted = muted; // iPhones ignore .volume, but do respect mute
      this.el.volume = 0;
      return this.el.play().then(() => { this.fadeTo(this.target(), 1500); return true; },
        () => { this.playing = false; return false; });
    },

    pause() {
      if (!this.el) return;
      this.playing = false;
      this.fadeTo(0, 500, () => { if (!this.playing) this.el.pause(); });
    },

    applyVolume() {
      if (!this.el) return;
      this.el.muted = muted;
      if (!this.playing) return;
      this.stopFade();
      this.el.volume = this.target();
    },

    time() { return this.el ? this.el.currentTime : 0; }
  };

  function sourceOf(t) {
    if (t.source === 'youtube') return yt;
    if (t.source === 'file') return fileSrc;
    return ambient;
  }

  // ======================== MINI PLAYER ========================
  const recordMarkup = (label) => `
    <span class="record" aria-hidden="true">
      <span class="record-label">${label}</span>
    </span>`;

  // A song with a `note` gets a small ♥ badge; one legend line explains it.
  const noteMarkup = (t) => (t.note
    ? `<span class="pick-heart" aria-hidden="true"><i class="fas fa-heart"></i></span><span class="visually-hidden"> (${esc(t.note)})</span>` : '');
  const noted = available.find((t) => t.note);
  const legendMarkup = noted
    ? `<p class="pick-legend"><i class="fas fa-heart" aria-hidden="true"></i> ${esc(noted.note)}</p>` : '';

  function paintLabel(el, track) {
    if (track.label) {
      el.style.setProperty('--label-bg', track.label);
      el.style.setProperty('--label-ink', '#FBF7F1');
    } else {
      el.style.removeProperty('--label-bg');
      el.style.removeProperty('--label-ink');
    }
  }

  const many = available.length > 1;
  const player = document.createElement('div');
  player.className = 'vinyl-player';
  player.setAttribute('role', 'region');
  player.setAttribute('aria-label', 'Music player');
  player.innerHTML = `
    <button type="button" class="vp-disc" aria-pressed="false" aria-label="Play music">
      ${recordMarkup('')}
      <span class="vp-state" aria-hidden="true"><i class="fas fa-play"></i></span>
    </button>
    <span class="vp-meta">
      <span class="vp-title"></span>
      <span class="vp-sub"></span>
    </span>
    ${many ? `<button type="button" class="vp-tracks" aria-expanded="false" aria-controls="vp-menu" aria-label="Change song">
      <i class="fas fa-list-ul" aria-hidden="true"></i></button>` : ''}
    <button type="button" class="vp-yt" aria-label="Show the YouTube player (in the footer)" hidden>
      <i class="fab fa-youtube" aria-hidden="true"></i></button>
    <button type="button" class="vp-mute" aria-pressed="false" aria-label="Mute">
      <i class="fas fa-volume-low" aria-hidden="true"></i>
    </button>
    <input type="range" class="vp-volume" min="0" max="100" step="1" aria-label="Volume" />
    ${many ? `<div class="vp-menu" id="vp-menu" hidden>
      <p class="vp-menu-title">Choose a record</p>
      <ul>${available.map((t) => `
        <li><button type="button" class="vp-pick" data-track="${t.id}" aria-pressed="false">
          <span class="pick-disc">${recordMarkup('')}</span>
          <span class="pick-text"><span class="pick-title">${esc(t.title)}</span><span class="pick-from">${esc(t.artist)}</span></span>${noteMarkup(t)}
        </button></li>`).join('')}
      </ul>
      ${legendMarkup}
    </div>` : ''}`;

  const discBtn = player.querySelector('.vp-disc');
  const muteBtn = player.querySelector('.vp-mute');
  const slider = player.querySelector('.vp-volume');
  const tracksBtn = player.querySelector('.vp-tracks');
  const menu = player.querySelector('.vp-menu');
  const ytBtn = player.querySelector('.vp-yt');

  // ---- Footer "Now playing" dock ----
  // During the intro preview the YouTube player floats; after that it sits in
  // a "Now playing" column in the footer, like any embedded video, so it never
  // covers page content. The footer stays put during soft navigation, and the
  // player is only positioned over the slot (never moved in the DOM), so the
  // song doesn't restart.
  const footerGrid = document.querySelector('.site-footer .footer-grid');
  let dockCol = null;
  let dockSlot = null;
  let docked = false;
  if (footerGrid && available.some((t) => t.source === 'youtube')) {
    dockCol = document.createElement('div');
    dockCol.className = 'footer-col footer-now';
    dockCol.hidden = true;
    dockCol.innerHTML = `
      <h2>Now playing</h2>
      <div class="vv-slot"></div>
      <div class="footer-now-credit">
        <a class="footer-now-link" href="#" target="_blank" rel="noopener"></a>
        <span class="footer-now-source"><i class="fab fa-youtube" aria-hidden="true"></i> Playing from YouTube</span>
      </div>`;
    footerGrid.appendChild(dockCol);
    dockSlot = dockCol.querySelector('.vv-slot');
  }

  function placeCard() {
    if (!docked || !dockSlot || dockCol.hidden) return;
    const r = dockSlot.getBoundingClientRect();
    videoCard.style.top = (r.top + window.scrollY) + 'px';
    videoCard.style.left = (r.left + window.scrollX) + 'px';
  }
  function dock() {
    if (docked || !dockCol) return;
    docked = true;
    inGate = false;
    videoCard.classList.remove('in-gate');
    videoCard.classList.add('docked');
    render();
  }

  // ---- On the intro: the player sits in the middle of the turntable's record ----
  // (full 200x200, nothing covering it; the vinyl keeps spinning around it)
  let inGate = false;
  let gateAnchor = null;
  function placeInGate() {
    if (!inGate || docked || !gateAnchor || leavingGate) return;
    const r = gateAnchor.getBoundingClientRect();
    videoCard.style.left = Math.round(r.left + r.width / 2 - 100) + 'px';
    videoCard.style.top = Math.round(r.top + r.height / 2 - 100) + 'px';
  }
  let leavingGate = false; // freeze it in place while the intro zooms away
  window.addEventListener('resize', placeInGate);
  if (dockCol) {
    window.addEventListener('resize', placeCard);
    if ('ResizeObserver' in window) new ResizeObserver(placeCard).observe(document.body); // page swaps, fonts
    // Content that animates in can nudge the footer without resizing the page.
    document.addEventListener('animationend', placeCard);
    document.addEventListener('transitionend', placeCard);
    window.addEventListener('load', placeCard);
  }
  ytBtn.addEventListener('click', () => {
    if (dockCol && !dockCol.hidden) dockCol.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
  });
  player.querySelectorAll('.vp-pick').forEach((b) => paintLabel(b.querySelector('.record'), available.find((t) => t.id === b.dataset.track)));

  let notice = '';      // short message shown under the song title (e.g. after a load error)
  let wantPlay = false; // a play request is in progress
  let playToken = 0;    // bumps on every play/stop, so a slow play can't override a later stop
  let gateSync = null;  // lets the intro mirror the player (record, needle, volume)

  // Paint one mute button + volume slider pair (the player's or the intro's).
  function paintVolume(btn, range) {
    const silent = muted || volume === 0;
    btn.setAttribute('aria-pressed', String(muted));
    btn.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    btn.querySelector('i').className = 'fas ' +
      (silent ? 'fa-volume-xmark' : volume < 0.5 ? 'fa-volume-low' : 'fa-volume-high');
    const pct = Math.round(volume * 100);
    range.value = pct;
    range.style.setProperty('--fill', (muted ? 0 : pct) + '%');
    range.setAttribute('aria-valuetext', muted ? `Muted (${pct}%)` : `${pct}%`);
  }

  function render() {
    player.classList.toggle('is-playing', playing);
    discBtn.setAttribute('aria-pressed', String(playing));
    discBtn.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + current.title);
    discBtn.querySelector('.vp-state i').className = playing ? 'fas fa-pause' : 'fas fa-play';
    paintLabel(discBtn.querySelector('.record'), current);
    player.querySelector('.vp-title').textContent = current.title;
    player.querySelector('.vp-sub').textContent = notice || current.artist;
    paintVolume(muteBtn, slider);

    player.querySelectorAll('.vp-pick').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.track === current.id)));
    const ytActive = current.source === 'youtube' && playing;
    if (dockCol) {
      dockCol.hidden = !(ytActive && docked);
      footerGrid.classList.toggle('has-now', !dockCol.hidden);
      const link = dockCol.querySelector('.footer-now-link');
      link.textContent = current.title;
      if (current.source === 'youtube') link.href = 'https://www.youtube.com/watch?v=' + ytId(current.youtube);
    }
    ytBtn.hidden = !(ytActive && docked);
    // YouTube songs only play once the player is docked in the footer
    // (never floating over the intro or the page).
    videoCard.classList.toggle('in-gate', inGate && !docked);
    videoCard.classList.toggle('visible', ytActive && (docked || inGate || !dockCol));
    if (inGate && !docked) requestAnimationFrame(placeInGate);
    if (docked) requestAnimationFrame(placeCard);
    if (gateSync) gateSync();
  }

  function startMusic() {
    const track = current;
    const token = ++playToken;
    wantPlay = true;
    return sourceOf(track).play(track).then((ok) => {
      if (token !== playToken) { // stopped or changed while it was loading
        const sameSource = sourceOf(track) === sourceOf(current);
        if (ok && !(sameSource && (playing || wantPlay))) sourceOf(track).pause();
        return false;
      }
      wantPlay = false;
      playing = ok;
      if (ok) set('sessionStorage', 'vinyl-playing', '1');
      render();
      return ok;
    });
  }

  function stopMusic() {
    playToken++;
    wantPlay = false;
    sourceOf(current).pause();
    playing = false;
    set('sessionStorage', 'vinyl-playing', '0');
    render();
  }

  function syncFromYouTube(isPlaying) {
    if (current.source !== 'youtube') return;
    playing = isPlaying;
    set('sessionStorage', 'vinyl-playing', isPlaying ? '1' : '0');
    render();
  }

  // An audio file couldn't load (missing, misnamed, unsupported format):
  // fall back to the ambient record, like a failed YouTube song.
  function onFileError(track) {
    if (current !== track) return;
    console.warn(`[vinyl] Couldn't load the audio file "${track.file}" for "${track.title}". ` +
      'Check the file is in the audio folder and the name matches exactly (including capitals).');
    const resume = playing || wantPlay;
    const fallback = available.find((t) => t.source === 'ambient');
    playing = false;
    fileSrc.playing = false;
    if (fallback) switchTrack(fallback.id, resume);
    notice = `Couldn’t load ${track.title}`;
    render();
  }

  // A YouTube song couldn't load: explain why and fall back to the ambient
  // record so the visitor still gets music.
  function onYouTubeError(code) {
    if (current.source !== 'youtube') return;
    const failed = current;
    const fileMode = location.protocol === 'file:';
    console.warn(fileMode
      ? `[vinyl] YouTube songs can't play when the page is opened as a file (error ${code}). ` +
        'Open the site from a web address: the live Netlify site, or a local server such as "npx serve ."'
      : `[vinyl] YouTube couldn't play "${failed.title}" (error ${code}). ` +
        'The video may have been removed or may not allow embedding. Try a different official upload.');
    const resume = playing || wantPlay;
    const fallback = available.find((t) => t.source === 'ambient');
    playing = false;
    if (fallback) switchTrack(fallback.id, resume);
    notice = fileMode ? 'YouTube songs play once the site is online' : `Couldn’t load ${failed.title}`;
    render();
  }

  function switchTrack(id, autoplay) {
    const next = available.find((t) => t.id === id);
    if (!next || next === current) return;
    const resume = autoplay === undefined ? playing : autoplay;
    if (playing) sourceOf(current).pause();
    playing = false;
    current = next;
    notice = '';
    set('localStorage', 'vinyl-track', id);
    set('sessionStorage', 'vinyl-time', '0');
    playToken++;
    wantPlay = false;
    if (next.source === 'youtube' && !resume) yt.prepare(next, 0); // cue it; play() loads it otherwise
    render();
    if (resume) startMusic();
  }

  discBtn.addEventListener('click', () => {
    removeResumeListeners();
    if (playing) stopMusic(); else startMusic();
  });

  function toggleMute() {
    muted = !muted;
    if (!muted && volume === 0) volume = DEFAULT_VOLUME;
    set('localStorage', 'vinyl-muted', muted ? '1' : '0');
    set('localStorage', 'vinyl-volume', String(volume));
    sourceOf(current).applyVolume();
    render();
  }

  function setVolume(pct) {
    volume = pct / 100;
    muted = false;
    set('localStorage', 'vinyl-volume', String(volume));
    set('localStorage', 'vinyl-muted', '0');
    sourceOf(current).applyVolume();
    render();
  }

  muteBtn.addEventListener('click', toggleMute);
  slider.addEventListener('input', () => setVolume(slider.value));


  // ---- song menu ----
  function setMenu(open) {
    if (!menu) return;
    menu.hidden = !open;
    tracksBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      if (available.some((t) => t.source === 'youtube')) yt.loadApi(); // warm up
      (menu.querySelector('[aria-pressed="true"]') || menu.querySelector('.vp-pick')).focus();
    }
  }
  if (menu) {
    tracksBtn.addEventListener('click', () => setMenu(menu.hidden));
    menu.addEventListener('click', (e) => {
      const pick = e.target.closest('.vp-pick');
      if (!pick) return;
      removeResumeListeners();
      if (pick.dataset.track === current.id) { if (!playing) startMusic(); }
      else switchTrack(pick.dataset.track, true);
      setMenu(false);
      tracksBtn.focus();
    });
    document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !player.contains(e.target)) setMenu(false); });
    player.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); tracksBtn.focus(); }
    });
  }

  function showPlayer() {
    if (!player.isConnected) document.body.appendChild(player);
    render();
    requestAnimationFrame(() => { player.classList.add('visible'); render(); });
  }

  // Remember where a song was, so a full page reload carries on from there.
  window.addEventListener('pagehide', () => {
    const t = current.source === 'youtube' && yt.player ? yt.time()
      : current.source === 'file' && fileSrc.el ? fileSrc.time() : null;
    if (t !== null) {
      set('sessionStorage', 'vinyl-time', String(t));
      set('sessionStorage', 'vinyl-time-track', current.id);
    }
  });

  // On a new page, browsers block sound until the visitor interacts.
  // If music was on, try to resume; if blocked, resume on their first click or key.
  function onFirstInteraction(e) {
    if (player.contains(e.target) || videoCard.contains(e.target)) return; // those controls handle it
    removeResumeListeners();
    startMusic();
  }
  function removeResumeListeners() {
    document.removeEventListener('pointerdown', onFirstInteraction, true);
    document.removeEventListener('keydown', onFirstInteraction, true);
    player.classList.remove('is-waiting');
  }
  function resumeIfWasPlaying() {
    const was = get('sessionStorage', 'vinyl-playing') === '1';
    const t = get('sessionStorage', 'vinyl-time-track') === current.id ? parseFloat(get('sessionStorage', 'vinyl-time')) || 0 : 0;
    if (current.source === 'youtube' && (was || t)) yt.prepare(current, t);
    if (current.source === 'file' && was) { fileSrc.seekTo = t; fileSrc.load(current); }
    if (!was) return;
    startMusic().then((ok) => { if (!ok) waitForInteraction(); });
  }
  // The browser blocked sound: start on the visitor's next click or key.
  function waitForInteraction() {
    player.classList.add('is-waiting');
    document.addEventListener('pointerdown', onFirstInteraction, true);
    document.addEventListener('keydown', onFirstInteraction, true);
  }

  // ======================== INTRO GATE ========================
  function showGate() {
    // Only songs that can play without a video go on the intro vinyl.
    const introTracks = available.filter((t) => t.intro !== false);
    const manyIntro = introTracks.length > 1;
    const introNoted = introTracks.find((t) => t.note);
    const introLegend = introNoted
      ? `<p class="pick-legend"><i class="fas fa-heart" aria-hidden="true"></i> ${esc(introNoted.note)}</p>` : '';
    // A visitor who last listened to a list-only song starts the intro on an intro record.
    if (!introTracks.includes(current) && introTracks.length) current = introTracks[0];

    const gate = document.createElement('div');
    gate.className = 'vinyl-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'vg-title');
    gate.setAttribute('aria-describedby', 'vg-desc');
    gate.innerHTML = `
      <div class="vg-inner">
        <p class="eyebrow">Click the vinyl to open my portfolio</p>
        <h2 class="vg-title" id="vg-title">Aishley <em>Bundalian</em></h2>
        <p class="vg-role">Web Developer</p>
        <div class="turntable">
          <button type="button" class="vg-record">
            ${recordMarkup('<span class="rl-name">aish</span><span class="rl-side">Portfolio</span>')}
          </button>
          <svg class="tonearm" viewBox="0 0 40 240" aria-hidden="true" focusable="false">
            <circle cx="20" cy="20" r="16" class="ta-base" />
            <circle cx="20" cy="20" r="7" class="ta-pivot" />
            <path d="M20 20 V188 L13 210" class="ta-arm" />
            <rect x="4" y="206" width="17" height="24" rx="3" transform="rotate(14 13 218)" class="ta-head" />
          </svg>
          <span class="tt-speed" aria-hidden="true">33⅓</span>
        </div>
        <div class="vg-volume" role="group" aria-label="Volume">
          <button type="button" class="vg-mute" aria-pressed="false" aria-label="Mute"><i class="fas fa-volume-low" aria-hidden="true"></i></button>
          <input type="range" class="vp-volume vg-vol" min="0" max="100" step="1" aria-label="Volume" />
        </div>
        ${manyIntro ? `<div class="vg-picks-wrap">
          <p class="vg-picks-label" id="vg-picks-label">Choose your music</p>
          <div class="vg-picks" role="radiogroup" aria-labelledby="vg-picks-label">${introTracks.map((t) => `
            <button type="button" class="vg-pick" role="radio" data-track="${t.id}" aria-checked="false">
              <span class="pick-disc">${recordMarkup('')}</span>
              <span class="pick-text"><span class="pick-title">${esc(t.title)}</span><span class="pick-from">${esc(t.from)}</span></span>${noteMarkup(t)}
            </button>`).join('')}
          </div>
          ${introLegend}
          <p class="vg-pick-status" aria-live="polite"></p>
          <button type="button" class="btn btn-primary vg-open" hidden>Open my portfolio <i class="fas fa-arrow-right" aria-hidden="true"></i></button>
        </div>` : ''}
        <p class="vg-hint" id="vg-desc">${manyIntro
          ? 'Tap a record to hear it. More songs are in the player once you’re in.'
          : 'Plays soft ambient music. You can pause or mute it anytime.'}</p>
      </div>
      <button type="button" class="vg-skip">Skip intro <i class="fas fa-arrow-right" aria-hidden="true"></i></button>`;

    const siblings = Array.from(document.body.children);
    siblings.forEach((el) => el.setAttribute('inert', ''));
    document.body.appendChild(gate);
    document.body.classList.add('gate-open');
    html.classList.remove('gate-pending');

    const recordBtn = gate.querySelector('.vg-record');
    const skipBtn = gate.querySelector('.vg-skip');
    const disc = recordBtn.querySelector('.record');
    const label = disc.querySelector('.record-label');
    const picks = Array.from(gate.querySelectorAll('.vg-pick'));
    const vgMute = gate.querySelector('.vg-mute');
    const vgVol = gate.querySelector('.vg-vol');
    picks.forEach((b) => paintLabel(b.querySelector('.record'), available.find((t) => t.id === b.dataset.track)));

    const status = gate.querySelector('.vg-pick-status');
    const openBtn = gate.querySelector('.vg-open');

    // A YouTube preview shows its player in the middle of this record.
    inGate = true;
    gateAnchor = recordBtn;
    gate.addEventListener('scroll', placeInGate, { passive: true });

    // Mirror the player: label colour, chosen song, needle on/off, volume.
    let shownId = null;
    let done = false;
    let startOnEnter = false; // a YouTube song waits until the portfolio is open
    let targetSpeed = 45;
    function showSelection() {
      const changed = shownId !== null && shownId !== current.id;
      shownId = current.id;
      paintLabel(disc, current);
      recordBtn.setAttribute('aria-label', `Play ${current.title} and enter the portfolio`);
      picks.forEach((b) => {
        const on = b.dataset.track === current.id;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      if (changed) { label.classList.remove('swap'); void label.offsetWidth; label.classList.add('swap'); }
      const live = playing || wantPlay || startOnEnter;
      gate.classList.toggle('is-playing', live);           // drops the needle
      if (!done) targetSpeed = live ? 200 : 45;
      // While a YouTube song previews, its video covers the record's centre,
      // so offer a clear button to open the portfolio.
      const ytPreview = current.source === 'youtube' && (playing || wantPlay);
      if (openBtn) openBtn.hidden = !ytPreview || done;
      gate.classList.toggle('has-yt', ytPreview && !done); // bigger record around the player
      if (status) {
        status.textContent = current.source === 'youtube' && !ytPreview
          ? 'Tap it again to play · plays from YouTube'
          : (ytPreview ? 'Playing from YouTube' : '');
      }
      paintVolume(vgMute, vgVol);
    }
    gateSync = showSelection;
    showSelection();

    // Get the YouTube player ready early (paused, nothing shown) so a tap
    // starts the song quickly.
    if (current.source === 'youtube') yt.prepare(current, 0);

    // Tapping a record plays it as a preview; tapping it again pauses it.
    // A YouTube song shows its player in the middle of the turntable's record.
    picks.forEach((b) => b.addEventListener('click', () => {
      const track = available.find((t) => t.id === b.dataset.track);
      if (track !== current) switchTrack(track.id, true);
      else if (playing || wantPlay) stopMusic();
      else startMusic();
    }));
    if (openBtn) openBtn.addEventListener('click', () => enter(true));
    vgMute.addEventListener('click', toggleMute);
    vgVol.addEventListener('input', () => setVolume(vgVol.value));
    // Radio group: arrow keys move the choice.
    gate.addEventListener('keydown', (e) => {
      const i = picks.indexOf(document.activeElement);
      if (i === -1 || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const next = picks[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : picks.length - 1)) % picks.length];
      next.click();
      next.focus();
    });

    recordBtn.focus({ preventScroll: true });

    // Spin: the record always turns slowly, then eases up to 33⅓ rpm
    // (200°/s) when played. Speed changes smoothly, so there's no jump.
    let angle = 0;
    let speed = 0;
    let last = performance.now();
    let spinning = true;
    (function spin(now) {
      if (!spinning) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      speed += (targetSpeed - speed) * Math.min(1, dt * 1.6);
      angle = (angle + speed * dt) % 360;
      disc.style.transform = `rotate(${angle}deg)`;
      placeInGate(); // keep a previewing player centred while the turntable resizes or scrolls
      requestAnimationFrame(spin);
    })(last);

    function enter(withMusic) {
      if (done) return;
      done = true;
      set('sessionStorage', 'vinyl-entered', '1');
      set('localStorage', 'vinyl-intro-seen', String(Date.now()));
      const calm = reduceMotion.matches;
      gate.classList.add('is-entering');
      if (withMusic) {
        targetSpeed = 200;
        if (playing || wantPlay) { /* the preview carries on */ }
        else if (current.source === 'youtube') startOnEnter = true; // starts after the zoom, in the footer
        else startMusic();
        gate.classList.add('is-playing');
      } else {
        if (playing || wantPlay) stopMusic();
        set('sessionStorage', 'vinyl-playing', '0');
      }
      // With music: let the tonearm land and the record get up to speed first.
      setTimeout(() => leave(calm), withMusic ? (calm ? 400 : 500) : (calm ? 0 : 150));
    }

    // Exit: the camera zooms into the spinning record until its label fills
    // the screen, then the portfolio grows out of that same spot and settles
    // into place. With "reduce motion" on, it's a slow cross-fade instead.
    function leave(calm) {
      gateSync = null;
      leavingGate = true; // a previewing YouTube player stays put (visible) until it docks in the footer
      siblings.forEach((el) => el.removeAttribute('inert'));
      document.body.classList.remove('gate-open');

      // Both the zoom and the portfolio grow from the centre of the record.
      const pageParts = siblings.filter((el) => el.tagName !== 'SCRIPT');
      if (!calm) {
        const r = recordBtn.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const inner = gate.querySelector('.vg-inner');
        const ir = inner.getBoundingClientRect();
        inner.style.transformOrigin = `${cx - ir.left}px ${cy - ir.top}px`;
        pageParts.forEach((el) => {
          const er = el.getBoundingClientRect();
          el.style.transformOrigin = `${cx - er.left}px ${cy - er.top}px`;
        });
      }
      document.body.classList.add(calm ? 'portfolio-fade' : 'portfolio-enter');
      gate.classList.add(calm ? 'is-fading' : 'is-leaving');

      const main = document.getElementById('main');
      if (main) main.focus({ preventScroll: true });

      const total = calm ? 900 : 1300;
      setTimeout(() => {
        showPlayer();
        dock();
        if (startOnEnter) {
          startOnEnter = false;
          startMusic().then((ok) => { if (!ok) waitForInteraction(); });
        }
      }, total - 300);
      setTimeout(() => {
        spinning = false;
        gate.remove();
        document.body.classList.remove('portfolio-enter', 'portfolio-fade');
        pageParts.forEach((el) => el.style.removeProperty('transform-origin'));
      }, total + 200);
    }

    recordBtn.addEventListener('click', () => enter(true));
    skipBtn.addEventListener('click', () => enter(false));
    gate.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { enter(false); return; }
      if (e.key !== 'Tab') return;
      // Keep focus inside the intro: record, chosen song, skip.
      const stops = [recordBtn, vgMute, vgVol, picks.find((b) => b.tabIndex === 0),
        openBtn && !openBtn.hidden ? openBtn : null, skipBtn].filter(Boolean);
      const i = stops.indexOf(document.activeElement);
      e.preventDefault();
      stops[(i + (e.shiftKey ? stops.length - 1 : 1)) % stops.length].focus();
    });
  }

  // ======================== START ========================
  // Storage blocked? Only show the intro on the home page, not on every page.
  // The intro shows on a visitor's first visit only, then not again for 30 days.
  const INTRO_DAYS = 30;
  const seenAt = parseInt(get('localStorage', 'vinyl-intro-seen'), 10) || 0;
  const entered = get('sessionStorage', 'vinyl-entered') || (Date.now() - seenAt < INTRO_DAYS * 864e5);
  let storageWorks = true;
  try { sessionStorage.setItem('vinyl-test', '1'); sessionStorage.removeItem('vinyl-test'); } catch (e) { storageWorks = false; }
  const onHome = /(^|\/)(index\.html)?$/.test(location.pathname);

  if (!entered && (storageWorks || onHome)) {
    showGate();
  } else {
    html.classList.remove('gate-pending');
    showPlayer();
    dock();
    resumeIfWasPlaying();
  }
})();
