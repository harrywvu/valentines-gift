import { useCallback, useEffect, useRef, useState } from "react";

export type Track = {
  title: string;
  subtitle: string;
  src: string;
};

type UseMusicPlayerArgs = {
  tracks: Track[];
};

type UseMusicPlayerResult = {
  isPlaying: boolean;
  activeTrackIndex: number;
  activeTrack: Track;
  spectrum: number[];
  togglePlay: () => void;
  nextTrack: () => void;
  playNow: () => void;
};

export function useMusicPlayer({ tracks }: UseMusicPlayerArgs): UseMusicPlayerResult {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const spectrumBufferRef = useRef<Uint8Array | null>(null);
  const rafRef = useRef<number | null>(null);
  const playingRef = useRef(false);
  const lastUiTickRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [spectrum, setSpectrum] = useState<number[]>(new Array(16).fill(0));

  const activeTrack = tracks[activeTrackIndex];

  const publishSpectrum = useCallback((force = false) => {
    const analyser = analyserRef.current;
    const buf = spectrumBufferRef.current;
    if (!analyser || !buf) {
      return;
    }

    const now = performance.now();
    if (!force && now - lastUiTickRef.current < 100) {
      return;
    }
    lastUiTickRef.current = now;

    const temp = new Uint8Array(buf.length);
    analyser.getByteFrequencyData(temp);
    const step = Math.max(1, Math.floor(temp.length / 16));
    const sample: number[] = [];
    for (let i = 0; i < 16; i += 1) {
      sample.push((temp[i * step] || 0) / 255);
    }
    setSpectrum(sample);
  }, []);

  const tick = useCallback(() => {
    publishSpectrum(false);
    if (playingRef.current) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [publishSpectrum]);

  const stopLoop = useCallback(() => {
    playingRef.current = false;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    playingRef.current = true;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  const ensureAudio = useCallback(() => {
    if (audioRef.current && ctxRef.current && analyserRef.current && spectrumBufferRef.current) {
      return audioRef.current;
    }

    const audio = new Audio(tracks[0].src);
    audio.preload = "auto";

    const ctx = new AudioContext();
    const source = ctx.createMediaElementSource(audio);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;

    source.connect(analyser);
    analyser.connect(ctx.destination);

    audioRef.current = audio;
    ctxRef.current = ctx;
    analyserRef.current = analyser;
    spectrumBufferRef.current = new Uint8Array(analyser.frequencyBinCount);

    return audio;
  }, [tracks]);

  const resumeCtx = useCallback(async () => {
    if (ctxRef.current && ctxRef.current.state !== "running") {
      await ctxRef.current.resume();
    }
  }, []);

  const startPlayback = useCallback(async () => {
    const audio = ensureAudio();
    await resumeCtx();
    await audio.play();
    setIsPlaying(true);
    startLoop();
    publishSpectrum(true);
  }, [ensureAudio, publishSpectrum, resumeCtx, startLoop]);

  const setTrack = useCallback(
    (index: number, shouldPlay: boolean) => {
      const audio = ensureAudio();
      stopLoop();
      audio.pause();
      audio.src = tracks[index].src;
      audio.preload = index === 0 ? "auto" : "metadata";
      audio.load();
      audio.currentTime = 0;
      setActiveTrackIndex(index);

      if (shouldPlay) {
        startPlayback().catch(() => {
          setIsPlaying(false);
          stopLoop();
        });
      } else {
        setIsPlaying(false);
      }
    },
    [ensureAudio, startPlayback, stopLoop, tracks],
  );

  const togglePlay = useCallback(() => {
    const audio = ensureAudio();
    if (playingRef.current) {
      audio.pause();
      setIsPlaying(false);
      stopLoop();
      publishSpectrum(true);
      return;
    }

    startPlayback().catch(() => {
      setIsPlaying(false);
      stopLoop();
    });
  }, [ensureAudio, publishSpectrum, startPlayback, stopLoop]);

  const playNow = useCallback(() => {
    startPlayback().catch(() => {
      setIsPlaying(false);
      stopLoop();
    });
  }, [startPlayback, stopLoop]);

  const nextTrack = useCallback(() => {
    const nextIndex = (activeTrackIndex + 1) % tracks.length;
    setTrack(nextIndex, playingRef.current);
  }, [activeTrackIndex, setTrack, tracks.length]);

  useEffect(() => {
    const audio = ensureAudio();
    const onEnded = () => {
      const nextIndex = (activeTrackIndex + 1) % tracks.length;
      setTrack(nextIndex, true);
    };

    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("ended", onEnded);
    };
  }, [activeTrackIndex, ensureAudio, setTrack, tracks.length]);

  useEffect(() => {
    return () => {
      stopLoop();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => undefined);
      }
    };
  }, [stopLoop]);

  return {
    isPlaying,
    activeTrackIndex,
    activeTrack,
    spectrum,
    togglePlay,
    nextTrack,
    playNow,
  };
}

