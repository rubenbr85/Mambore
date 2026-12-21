"use client";

import { useEffect } from "react";

/** Registra /sw.js solo en producción (en desarrollo interferiría con el hot reload). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) {
      return;
    }
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      // Sin service worker la app funciona igual, solo sin modo sin conexión.
    });
  }, []);
  return null;
}
