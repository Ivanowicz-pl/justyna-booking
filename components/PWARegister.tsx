"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function PWARegister() {
  const pathname = usePathname();
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const supportsServiceWorker = "serviceWorker" in navigator;
    const canUseServiceWorker = window.location.protocol === "https:" || window.location.hostname === "localhost";

    if (supportsServiceWorker && canUseServiceWorker) {
      navigator.serviceWorker.register("/sw.js", {
        scope: "/",
        updateViaCache: "none",
      });
    }

    queueMicrotask(() => {
      setIsStandalone(window.matchMedia("(display-mode: standalone)").matches);
      setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent));
    });

    function handleBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  if (isStandalone || dismissed || pathname.startsWith("/booking") || pathname.startsWith("/admin")) {
    return null;
  }

  const shouldShow = installPrompt || isIOS;

  if (!shouldShow) {
    return null;
  }

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-[#eaded0] bg-[#fffdf8]/95 p-4 text-[#332b27] shadow-[0_22px_60px_rgba(74,55,43,0.16)] backdrop-blur sm:left-auto sm:max-w-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">Justyna pod ręką</p>
          <p className="mt-1 text-xs leading-5 text-[#75685f]">
            {isIOS
              ? "Na iPhonie użyj Udostępnij, a potem Dodaj do ekranu początkowego."
              : "Dodaj stronę do ekranu głównego, aby szybciej rezerwować wizyty."}
          </p>
        </div>
        <button className="rounded-full px-2 text-sm text-[#8b7b70]" onClick={() => setDismissed(true)} type="button">
          Zamknij
        </button>
      </div>
      {installPrompt ? (
        <button
          className="mt-3 h-10 w-full rounded-full bg-[#3a302b] px-4 text-sm font-medium text-[#fffaf3]"
          onClick={async () => {
            await installPrompt.prompt();
            await installPrompt.userChoice;
            setInstallPrompt(null);
            setDismissed(true);
          }}
          type="button"
        >
          Dodaj aplikację
        </button>
      ) : null}
    </div>
  );
}
