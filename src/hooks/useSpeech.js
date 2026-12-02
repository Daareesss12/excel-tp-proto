import { useCallback, useEffect, useRef, useState } from 'react';

const supported =
  typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

/** Membuat rumus Excel terdengar wajar saat dibacakan. */
export function toSpeechText(text) {
  return String(text)
    .replace(/([A-Z]+\d+):([A-Z]+\d+)/g, '$1 sampai $2')
    .replace(/=/g, ' sama dengan ')
    .replace(/;/g, ' titik koma ')
    .replace(/</g, ' kurang dari ')
    .replace(/"/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Dipecah per kalimat agar tidak terpotong di Chrome (batas durasi utterance panjang).
const splitSentences = (text) => (text.match(/[^.!?\n]+[.!?]*/g) || []).map((s) => s.trim()).filter(Boolean);

const isId = (v) => (v.lang || '').toLowerCase().replace('_', '-').startsWith('id');

/**
 * Text-to-Speech bawaan browser (id-ID). Tidak pernah autoplay: suara hanya berbunyi lewat speak().
 * status: 'idle' | 'speaking' | 'paused'
 */
export default function useSpeech() {
  const [status, setStatus] = useState('idle');
  const [hasVoice, setHasVoice] = useState(true);
  const token = useRef(0); // menandai permintaan aktif; callback lama diabaikan
  const active = useRef(false);

  const set = (s) => {
    active.current = s !== 'idle';
    setStatus(s);
  };

  useEffect(() => {
    if (!supported) return undefined;
    const synth = window.speechSynthesis;
    const check = () => {
      const voices = synth.getVoices();
      if (voices.length) setHasVoice(voices.some(isId));
    };
    check();
    synth.addEventListener?.('voiceschanged', check);
    return () => synth.removeEventListener?.('voiceschanged', check);
  }, []);

  // Hentikan suara milik komponen ini saat komponen dilepas (pindah halaman/tahap).
  useEffect(
    () => () => {
      token.current += 1;
      if (supported && active.current) window.speechSynthesis.cancel();
    },
    []
  );

  const stop = useCallback(() => {
    if (!supported) return;
    token.current += 1;
    window.speechSynthesis.cancel();
    set('idle');
  }, []);

  const speak = useCallback((text) => {
    if (!supported || !text) return;
    const my = ++token.current;
    const synth = window.speechSynthesis;
    synth.cancel(); // juga menghentikan SpeechControl lain yang sedang bicara
    const parts = splitSentences(toSpeechText(text));
    if (!parts.length) return;
    set('speaking');
    // Jeda singkat setelah cancel() menghindari utterance yang terbuang di beberapa browser.
    setTimeout(() => {
      if (token.current !== my) return;
      const voice = synth.getVoices().find((v) => v.lang?.toLowerCase().replace('_', '-') === 'id-id') || synth.getVoices().find(isId);
      parts.forEach((p, i) => {
        const u = new SpeechSynthesisUtterance(p);
        u.lang = 'id-ID';
        u.rate = 0.95;
        if (voice) u.voice = voice;
        u.onend = () => {
          if (i === parts.length - 1 && token.current === my) set('idle');
        };
        u.onerror = () => {
          if (token.current === my) set('idle');
        };
        synth.speak(u);
      });
    }, 60);
  }, []);

  const pause = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.pause();
    set('paused');
  }, []);

  const resume = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.resume();
    set('speaking');
  }, []);

  return { supported, status, hasVoice, speak, pause, resume, stop };
}
