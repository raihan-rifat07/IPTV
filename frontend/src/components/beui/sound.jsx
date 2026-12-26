// Sound is intentionally silent on this site (the removed sound code is not
// re-added). beUI components call useSound(sound) and play(); both are no-ops
// here so the converted components run unchanged.
import { useCallback } from "react";

export function useSoundSettings() {
  return { enabled: false, volume: 0 };
}

export function useSound() {
  return useCallback(() => {}, []);
}

export function SoundProvider({ children }) {
  return children;
}
