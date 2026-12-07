"use client";

import { useCallback, useEffect, useRef } from "react";
import type { SeedlingSoundCue } from "./teaSeedling.types";

const MASTER_VOLUME = 0.028;

export function useTeaSeedlingSound(muted: boolean) {
  const contextRef = useRef<AudioContext | null>(null);

  const getContext = useCallback(() => {
    if (muted || typeof window === "undefined") return null;
    const AudioContextClass = window.AudioContext
      ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    const context = contextRef.current ?? new AudioContextClass();
    contextRef.current = context;
    if (context.state === "suspended") void context.resume();
    return context;
  }, [muted]);

  const playTone = useCallback((context: AudioContext, frequency: number, duration: number, offset = 0) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + offset;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.08, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(MASTER_VOLUME, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }, []);

  const playNoise = useCallback((context: AudioContext, duration: number, frequency: number) => {
    const sampleCount = Math.ceil(context.sampleRate * duration);
    const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let index = 0; index < sampleCount; index += 1) {
      channel[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount);
    }
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = 0.7;
    gain.gain.value = MASTER_VOLUME * 0.7;
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
  }, []);

  const unlock = useCallback(() => {
    getContext();
  }, [getContext]);

  const play = useCallback((cue: SeedlingSoundCue) => {
    const context = getContext();
    if (!context) return;
    if (cue === "notice") {
      playTone(context, 410, 0.13);
    } else if (cue === "water") {
      playNoise(context, 0.72, 1150);
      playTone(context, 620, 0.18, 0.34);
    } else if (cue === "shake") {
      playNoise(context, 0.22, 780);
    } else {
      playTone(context, 660, 0.22);
      playTone(context, 880, 0.28, 0.1);
    }
  }, [getContext, playNoise, playTone]);

  useEffect(() => () => {
    const context = contextRef.current;
    contextRef.current = null;
    if (context) void context.close();
  }, []);

  return { play, unlock };
}
