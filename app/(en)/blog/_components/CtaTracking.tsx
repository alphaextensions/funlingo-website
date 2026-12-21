"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { track } from "@/app/_components/track";
import { postSlug } from "./blogLocale";

function placementOf(a: Element): string {
  if (a.closest("[data-install-card]")) return "sticky_card";
  if (a.closest("[data-article-end]")) return "article_end";
  if (a.closest("footer")) return "footer";
  if (a.closest("header")) return "header";
  if (a.closest("main, .prose")) return "in_article";
  return "other";
}

/**
 * Sends a GA4 `cta_click` event, {placement, post}, for every Chrome Web
 * Store link clicked on a blog post, so blog -> install can be measured per
 * post and per spot. One delegated listener for all posts; the site-wide
 * `install_click` event in app/analytics.tsx still fires as before.
 */
export default function CtaTracking() {
  const pathname = usePathname();

  React.useEffect(() => {
    if (!document.querySelector(".prose")) return; // /blog index
    const post = postSlug(pathname);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      if (!(a.getAttribute("href") || "").includes("chromewebstore.google.com")) return;
      track("cta_click", { placement: placementOf(a), post });
    };
    // auxclick: middle-click "open in new tab" counts too.
    const onAux = (e: MouseEvent) => {
      if (e.button === 1) onClick(e);
    };
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("auxclick", onAux, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("auxclick", onAux, { capture: true });
    };
  }, [pathname]);

  return null;
}
