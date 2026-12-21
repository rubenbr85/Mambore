import { useEffect } from "react";

/**
 * Mantiene la pantalla encendida mientras `active` sea true. El navegador
 * libera el bloqueo al ocultar la pestaña, así que se vuelve a pedir al volver.
 * Si el navegador no lo soporta, no hace nada.
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || typeof navigator === "undefined" || !("wakeLock" in navigator)) {
      return;
    }
    let sentinel: WakeLockSentinel | null = null;

    const request = async () => {
      try {
        sentinel = await navigator.wakeLock.request("screen");
      } catch {
        sentinel = null; // denegado o batería baja: la app sigue funcionando
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void request();
      }
    };

    void request();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      void sentinel?.release();
    };
  }, [active]);
}
