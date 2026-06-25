"use client";
import { useEffect, useRef, useCallback } from "react";
import { useDomainStore } from "@/store/domainStore";
import { AudioManager } from "@/lib/AudioManager";

export function useAudio() {
  const managerRef = useRef<AudioManager | null>(null);

  useEffect(() => {
    managerRef.current = new AudioManager();
    return () => {
      managerRef.current?.destroy();
    };
  }, []);

  // React to domain changes
  useEffect(() => {
    return useDomainStore.subscribe(
      (state) => state.activeDomain,
      (domain) => {
        if (domain && managerRef.current) {
          managerRef.current.activate(domain);
        } else if (!domain && managerRef.current) {
          managerRef.current.deactivate();
        }
      }
    );
  }, []);

  // React to mute/volume changes
  useEffect(() => {
    return useDomainStore.subscribe(
      (state) => ({ isMuted: state.isMuted, volume: state.volume }),
      ({ isMuted, volume }) => {
        managerRef.current?.setMuted(isMuted);
        managerRef.current?.setVolume(volume);
      }
    );
  }, []);

  const toggleMute = useCallback(() => {
    const { isMuted, setMuted } = useDomainStore.getState();
    setMuted(!isMuted);
  }, []);

  const setVolume = useCallback((volume: number) => {
    useDomainStore.getState().setVolume(volume);
  }, []);

  return { toggleMute, setVolume };
}
