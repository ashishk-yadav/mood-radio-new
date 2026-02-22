import { useEffect, useCallback, useRef, useState } from "react";

interface AdResponse {
  adUrl: string;
  duration: number;
}

export const useAdInjection = () => {
  const [isAdPlaying, setIsAdPlaying] = useState(false);
  const [adTimeRemaining, setAdTimeRemaining] = useState(0);
  const adResponseRef = useRef<AdResponse | null>(null);
  const resolverRef = useRef<((value: AdResponse | null) => void) | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Listen for ad responses from external app
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.data?.type === "PLAY_AD" && event.data.adUrl) {
        adResponseRef.current = {
          adUrl: event.data.adUrl,
          duration: event.data.duration || 30,
        };
        resolverRef.current?.(adResponseRef.current);
        resolverRef.current = null;
      }
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const checkForAd = useCallback(
    (songIndex: number, mood: string, songTitle: string, artist: string): Promise<AdResponse | null> => {
      // Notify external app that song ended
      window.postMessage(
        { type: "SONG_ENDED", songIndex, mood, songTitle, artist },
        "*"
      );

      return new Promise((resolve) => {
        resolverRef.current = resolve;
        // 500ms timeout
        setTimeout(() => {
          if (resolverRef.current === resolve) {
            resolverRef.current = null;
            resolve(null);
          }
        }, 500);
      });
    },
    []
  );

  const startAdPlayback = useCallback((duration: number) => {
    setIsAdPlaying(true);
    setAdTimeRemaining(duration);

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setAdTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          timerRef.current = null;
          setIsAdPlaying(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const stopAdPlayback = useCallback(() => {
    setIsAdPlaying(false);
    setAdTimeRemaining(0);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return {
    isAdPlaying,
    adTimeRemaining,
    checkForAd,
    startAdPlayback,
    stopAdPlayback,
  };
};
