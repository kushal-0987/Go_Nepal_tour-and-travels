"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement?: new (
          options: {
            pageLanguage: string;
            includedLanguages: string;
            autoDisplay: boolean;
          },
          elementId: string,
        ) => unknown;
      };
    };
    googleTranslateElementInit?: () => void;
  }
}

export default function GoogleTranslateMount() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const init = () => {
      const container = document.getElementById("google_translate_element");
      if (!container || container.childElementCount > 0) return;
      if (window.google?.translate?.TranslateElement) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages: "en,hi,ne,zh-CN",
            autoDisplay: false,
          },
          "google_translate_element",
        );
      }
    };

    window.googleTranslateElementInit = init;

    const existingScript = document.getElementById("google-translate-script");
    if (existingScript) {
      init();
    } else {
      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }

    // Aggressively suppress Google's injected top banner bar & inline body offset
    const suppressBanner = () => {
      if (document.body.style.top && document.body.style.top !== "0px") {
        document.body.style.setProperty("top", "0px", "important");
      }
      if (document.documentElement.style.marginTop && document.documentElement.style.marginTop !== "0px") {
        document.documentElement.style.setProperty("margin-top", "0px", "important");
      }
      document
        .querySelectorAll<HTMLElement>(
          "body > .skiptranslate, iframe.goog-te-banner-frame, iframe.VIpgJd-ZVi9od-ORHb-OEVmcd, iframe[id$='.container'], .VIpgJd-ZVi9od-ORHb-OEVmcd",
        )
        .forEach((el) => {
          el.style.setProperty("display", "none", "important");
          el.style.setProperty("visibility", "hidden", "important");
          el.style.setProperty("height", "0px", "important");
        });
    };

    let retranslateTimer: number | null = null;
    let lastRetranslateAt = 0;

    const getActiveCookieLang = (): string | null => {
      const m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
      if (!m) return null;
      const val = decodeURIComponent(m[1]);
      if (val.endsWith("/hi")) return "hi";
      if (val.endsWith("/ne")) return "ne";
      if (val.endsWith("/zh-CN")) return "zh-CN";
      return null;
    };

    const scheduleRetranslate = () => {
      const lang = getActiveCookieLang();
      if (!lang) return;
      if (retranslateTimer !== null) window.clearTimeout(retranslateTimer);
      retranslateTimer = window.setTimeout(() => {
        const now = Date.now();
        if (now - lastRetranslateAt < 900) return;
        const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
        if (!combo) return;
        lastRetranslateAt = now;
        combo.value = lang;
        combo.dispatchEvent(new Event("change", { bubbles: true }));
      }, 220);
    };

    suppressBanner();
    const observer = new MutationObserver((mutations) => {
      suppressBanner();
      let hasNewAppContent = false;
      for (const mut of mutations) {
        if (mut.type !== "childList" || mut.addedNodes.length === 0) continue;
        for (const node of mut.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          const el = node as HTMLElement;
          // Skip Google Translate's own wrapper nodes to prevent loops
          if (
            el.tagName === "FONT" ||
            el.tagName === "SCRIPT" ||
            el.tagName === "STYLE" ||
            el.tagName === "IFRAME" ||
            el.id === "google_translate_element" ||
            el.classList.contains("skiptranslate") ||
            el.closest("#google_translate_element, .skiptranslate, .notranslate")
          ) {
            continue;
          }
          // Check if the added element contains untranslated readable text
          const txt = el.textContent?.trim() ?? "";
          if (txt.length > 0 && !el.querySelector("font")) {
            hasNewAppContent = true;
            break;
          }
        }
        if (hasNewAppContent) break;
      }
      if (hasNewAppContent) {
        scheduleRetranslate();
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style", "class"],
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      if (retranslateTimer !== null) window.clearTimeout(retranslateTimer);
    };
  }, []);

  return (
    <div
      id="google_translate_element"
      aria-hidden="true"
      className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-0 w-0 overflow-hidden opacity-0"
    />
  );
}
