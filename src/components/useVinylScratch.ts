import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent, type RefObject } from 'react';

const DRAG_THRESHOLD = 6;
const TOUCH_DRAG_THRESHOLD = 8;
const GRAIN_SECONDS = 0.076;

function createScratchPlayer(url: string) {
  const context = new AudioContext();
  const controller = new AbortController();
  const filter = context.createBiquadFilter();
  const compressor = context.createDynamicsCompressor();
  const output = context.createGain();
  filter.type = 'bandpass';
  filter.frequency.value = 1550;
  filter.Q.value = 0.55;
  compressor.threshold.value = -8;
  compressor.knee.value = 6;
  compressor.ratio.value = 8;
  compressor.attack.value = 0.002;
  compressor.release.value = 0.06;
  output.gain.value = 0;
  filter.connect(compressor).connect(output).connect(context.destination);

  const friction = context.createBuffer(1, Math.ceil(context.sampleRate * 0.24), context.sampleRate);
  const noise = friction.getChannelData(0);
  for (let index = 0; index < noise.length; index += 1) {
    noise[index] = Math.random() * 2 - 1;
  }

  let buffers: { forward: AudioBuffer; reverse: AudioBuffer } | null = null;
  let loading = false;
  let position = 0;
  let motion: { rate: number; reverse: boolean; time: number } | null = null;
  let lastGrainTime = -Infinity;
  let lastDirection = false;

  function playFriction(now: number, rate: number, reverse: boolean, accented: boolean) {
    const source = context.createBufferSource();
    const tone = context.createBiquadFilter();
    const gain = context.createGain();
    const duration = accented ? 0.088 : 0.052;
    const frequency = 1400 + rate * 450;
    const strength = 0.5 + Math.min(rate / 2.5, 1) * 0.5;
    const peak = strength * (accented ? 0.54 : 0.19);

    source.buffer = friction;
    tone.type = 'bandpass';
    tone.Q.value = 0.84;
    // 起手或换向时扫过一小段频率，持续同向时只留轻一点的唱针摩擦。
    tone.frequency.setValueAtTime(accented ? frequency * (reverse ? 1.38 : 0.67) : frequency, now);
    if (accented) {
      tone.frequency.exponentialRampToValueAtTime(frequency * (reverse ? 0.7 : 1.35), now + duration);
    }

    source.connect(tone).connect(gain).connect(compressor);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(peak * 0.32, now + duration * 0.55);
    gain.gain.linearRampToValueAtTime(0, now + duration);
    source.onended = () => {
      source.disconnect();
      tone.disconnect();
      gain.disconnect();
    };
    source.start(now, Math.random() * (friction.duration - duration));
    source.stop(now + duration);
  }

  // 正反两份原曲缓冲区交替取样，短片段的淡入淡出消除拖动转向时的爆音。
  function playGrain() {
    if (!motion || context.state !== 'running' || performance.now() - motion.time > 120) return;

    const now = context.currentTime;
    const { rate, reverse } = motion;
    const gap = now - lastGrainTime;
    const changedDirection = reverse !== lastDirection;
    if (gap < (changedDirection ? 0.018 : 0.036)) return;

    playFriction(now, rate, reverse, changedDirection || gap > 0.11);
    lastGrainTime = now;
    lastDirection = reverse;
    if (!buffers) return;

    const buffer = reverse ? buffers.reverse : buffers.forward;
    const cue = ((position % buffer.duration) + buffer.duration) % buffer.duration;
    const offset = reverse ? buffer.duration - cue : cue;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    source.connect(gain).connect(filter);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.65, now + 0.012);
    gain.gain.setValueAtTime(0.65, now + 0.04);
    gain.gain.linearRampToValueAtTime(0, now + GRAIN_SECONDS);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start(now, Math.min(offset, Math.max(0, buffer.duration - rate * GRAIN_SECONDS)));
    source.stop(now + GRAIN_SECONDS);
  }

  async function loadBuffers() {
    if (buffers || loading) return;
    loading = true;
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) return;
      const forward = await context.decodeAudioData(await response.arrayBuffer());
      if (controller.signal.aborted) return;

      const reverse = context.createBuffer(forward.numberOfChannels, forward.length, forward.sampleRate);
      for (let channel = 0; channel < forward.numberOfChannels; channel += 1) {
        const samples = reverse.getChannelData(channel);
        samples.set(forward.getChannelData(channel));
        samples.reverse();
      }
      buffers = { forward, reverse };
    } catch {
      // 原曲取样加载失败时，拖动仍能发出唱针摩擦声。
    } finally {
      loading = false;
    }
  }

  function setLevel(level: number) {
    const now = context.currentTime;
    output.gain.cancelScheduledValues(now);
    output.gain.setTargetAtTime(level, now, 0.008);
  }

  return {
    arm() {
      if (context.state !== 'running') void context.resume().catch(() => undefined);
      void loadBuffers();
    },
    start(cue: number) {
      position = cue;
      lastGrainTime = -Infinity;
      setLevel(0.7);
      void loadBuffers();
    },
    move(seconds: number, elapsedMs: number) {
      if (Math.abs(seconds) < 0.001) return;
      position += seconds;
      motion = {
        rate: Math.min(3.2, Math.max(0.25, Math.abs(seconds) * 1000 / elapsedMs)),
        reverse: seconds < 0,
        time: performance.now()
      };
      playGrain();
    },
    stop() {
      motion = null;
      setLevel(0);
    },
    dispose() {
      controller.abort();
      void context.close().catch(() => undefined);
    }
  };
}

type VinylDrag = {
  button: HTMLButtonElement;
  pointerId: number;
  centerX: number;
  centerY: number;
  radius: number;
  x: number;
  y: number;
  time: number;
  intent: 'pending' | 'scroll' | 'scratch';
  pausedTrack?: HTMLAudioElement;
};

export function useVinylScratch(audioRef: RefObject<HTMLAudioElement | null>, url: string, togglePlayback: () => void) {
  const playerRef = useRef<ReturnType<typeof createScratchPlayer> | null>(null);
  const dragRef = useRef<VinylDrag | null>(null);
  const rotationRef = useRef(0);
  const suppressClickRef = useRef(false);

  const finishDrag = useCallback((resumeTrack: boolean) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    drag.button.classList.remove('is-scratching');
    if (drag.intent === 'scratch') playerRef.current?.stop();
    if (drag.button.hasPointerCapture(drag.pointerId)) drag.button.releasePointerCapture(drag.pointerId);
    if (resumeTrack && drag.pausedTrack?.isConnected) {
      void drag.pausedTrack.play().catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    const finishOnBlur = () => finishDrag(true);
    window.addEventListener('blur', finishOnBlur);
    return () => {
      window.removeEventListener('blur', finishOnBlur);
      finishDrag(false);
      playerRef.current?.dispose();
      playerRef.current = null;
    };
  }, [finishDrag, url]);

  function armScratchPlayer() {
    if (typeof AudioContext !== 'function') return;
    try {
      playerRef.current ??= createScratchPlayer(url);
      playerRef.current.arm();
    } catch {
      // Web Audio 不可用时，照常处理点击播放和拖动旋转。
    }
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || dragRef.current) return;
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    suppressClickRef.current = false;
    dragRef.current = {
      button,
      pointerId: event.pointerId,
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
      radius: rect.width / 2,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      intent: 'pending'
    };
    button.setPointerCapture(event.pointerId);
    armScratchPlayer();
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId || drag.intent === 'scroll') return;

    const isTouch = event.pointerType === 'touch';
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (drag.intent === 'pending') {
      const horizontal = Math.abs(dx);
      const vertical = Math.abs(dy);
      const distance = isTouch ? Math.max(horizontal, vertical) : Math.hypot(dx, dy);
      if (distance < (isTouch ? TOUCH_DRAG_THRESHOLD : DRAG_THRESHOLD)) return;
      suppressClickRef.current = true;
      if (isTouch && vertical >= horizontal) {
        drag.intent = 'scroll';
        return;
      }
      if (isTouch && horizontal < vertical * 1.2) return;

      drag.intent = 'scratch';
      drag.button.classList.add('is-scratching');

      const audio = audioRef.current;
      const cue = audio && !audio.ended && audio.currentTime > 0 ? audio.currentTime : 0.85;
      if (playerRef.current && audio && !audio.paused) {
        drag.pausedTrack = audio;
        audio.pause();
      }
      playerRef.current?.start(cue);
    }

    const x = drag.x - drag.centerX;
    const y = drag.y - drag.centerY;
    const radius = Math.max(Math.hypot(x, y), drag.radius * 0.5);
    // 触屏按横向距离搓碟，鼠标继续沿唱片的切向旋转。
    const travel = isTouch ? dx * 0.85 : (x * dy - y * dx) / radius + dx * 0.45;
    rotationRef.current = (rotationRef.current + travel * 180 / (Math.PI * drag.radius)) % 360;
    drag.button.style.setProperty('--vinyl-scratch-angle', `${rotationRef.current}deg`);
    playerRef.current?.move(travel * 0.015, Math.max(12, Math.min(80, event.timeStamp - drag.time)));
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.time = event.timeStamp;
  }

  function onPointerEnd(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.type === 'pointerup' && event.pointerType === 'touch' && drag.intent === 'scratch') {
      armScratchPlayer();
    }
    finishDrag(true);
  }

  function onClick(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail > 0 && suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (dragRef.current?.intent === 'scratch') return;
    armScratchPlayer();
    togglePlayback();
  }

  return {
    onClick,
    onPointerDown,
    onPointerMove,
    onPointerUp: onPointerEnd,
    onPointerCancel: onPointerEnd,
    onLostPointerCapture: onPointerEnd
  };
}
