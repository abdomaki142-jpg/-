import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { db } from '../lib/db';

const PlayerCtx = createContext(null);

export function usePlayer() {
  return useContext(PlayerCtx);
}

export function fmtClock(totalSeconds) {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return `${m}:${String(rest).padStart(2, '0')}`;
}

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const stateRef = useRef({ queue: [], index: -1 });
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  const [nonce, setNonce] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState('');

  stateRef.current = { queue, index };

  const current = index >= 0 && index < queue.length ? queue[index] : null;

  useEffect(() => {
    const el = new Audio();
    el.preload = 'metadata';
    audioRef.current = el;

    const onTime = () => setTime(el.currentTime || 0);
    const onMeta = () => {
      const d = el.duration;
      setDuration(d && isFinite(d) ? d : 0);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnd = () => {
      const s = stateRef.current;
      if (s.index + 1 < s.queue.length) {
        setTime(0);
        setIndex(s.index + 1);
      } else {
        setPlaying(false);
      }
    };
    const onError = () => {
      setPlaying(false);
      setError('تعذّر تشغيل الملف الصوتي، تحقّق من الرابط.');
    };

    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('durationchange', onMeta);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onEnd);
    el.addEventListener('error', onError);

    return () => {
      el.pause();
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('durationchange', onMeta);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onEnd);
      el.removeEventListener('error', onError);
    };
  }, []);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !current) return;
    if (!current.audioUrl) {
      setError('لا يوجد ملف صوتي لهذه التلاوة بعد.');
      setPlaying(false);
      return;
    }
    setError('');
    setTime(0);
    setDuration(0);
    el.src = current.audioUrl;
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => setPlaying(false));
    }
    db.incrementShared('recitations', current.id, 'plays').catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, nonce]);

  const playQueue = useCallback((list, i = 0) => {
    const arr = Array.isArray(list) ? list.filter(Boolean) : [];
    if (!arr.length) return;
    const safeIndex = Math.min(Math.max(0, i), arr.length - 1);
    setQueue(arr);
    setIndex(safeIndex);
    setNonce((n) => n + 1);
    setExpanded(false);
  }, []);

  const toggle = useCallback(async () => {
    const el = audioRef.current;
    if (!el || !current) return;
    if (el.paused) {
      try {
        await el.play();
      } catch (e) {
        setError('تعذّر تشغيل الملف الصوتي.');
      }
    } else {
      el.pause();
    }
  }, [current]);

  const next = useCallback(() => {
    setTime(0);
    setIndex((i) => (i + 1 < queue.length ? i + 1 : i));
  }, [queue.length]);

  const prev = useCallback(() => {
    setTime(0);
    setIndex((i) => (i - 1 >= 0 ? i - 1 : i));
  }, []);

  const seek = useCallback((seconds) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = seconds;
    setTime(seconds);
  }, []);

  const close = useCallback(() => {
    const el = audioRef.current;
    if (el) el.pause();
    setQueue([]);
    setIndex(-1);
    setExpanded(false);
    setPlaying(false);
  }, []);

  return (
    <PlayerCtx.Provider
      value={{
        current,
        queue,
        index,
        playing,
        time,
        duration,
        expanded,
        error,
        setExpanded,
        playQueue,
        toggle,
        next,
        prev,
        seek,
        close,
      }}
    >
      {children}
    </PlayerCtx.Provider>
  );
}