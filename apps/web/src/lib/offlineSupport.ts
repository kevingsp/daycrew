import { isElectron } from "../env";

export function registerOfflineSupport() {
  if (
    !import.meta.env.PROD ||
    isElectron ||
    !window.isSecureContext ||
    !("serviceWorker" in navigator)
  )
    return;
  const register = () => {
    void navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .catch((error: unknown) => {
        console.warn("Could not prepare Daycrew for offline navigation.", error);
      });
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}
