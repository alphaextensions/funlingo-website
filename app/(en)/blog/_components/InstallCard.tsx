"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { STORE_URL, GoogleGlyph } from "@/app/_components/cta";
import InstallCardScene from "./InstallCardScene";
import { blogLocale, postSlug, type BlogLocale } from "./blogLocale";

const COPY: Record<
  BlogLocale,
  { kicker: string; line: string; cta: string; demo: [string, string] }
> = {
  en: {
    kicker: "Funlingo for Chrome",
    line: "Dual subtitles on Netflix, YouTube and Prime Video.",
    cta: "Add to Chrome — free",
    demo: ["¿Nos vemos mañana?", "See you tomorrow?"],
  },
  "zh-CN": {
    kicker: "Funlingo Chrome 扩展",
    line: "在 Netflix、YouTube 和 Prime Video 上看双语字幕。",
    cta: "免费添加到 Chrome",
    demo: ["See you tomorrow?", "明天见？"],
  },
  "zh-TW": {
    kicker: "Funlingo Chrome 擴充功能",
    line: "在 Netflix、YouTube 和 Prime Video 上看雙語字幕。",
    cta: "免費加到 Chrome",
    demo: ["See you tomorrow?", "明天見？"],
  },
};

// Things that, while on screen, make the card redundant or would crowd it:
// any Chrome Store button inside the article, the "Keep reading" block and the
// footer. Navbar buttons are excluded (the navbar is always on screen).
// (words-with-ai has no <main>; its article is the .prose element itself.)
const HIDE_WHEN_VISIBLE =
  'main a[href*="chromewebstore.google.com"], .prose a[href*="chromewebstore.google.com"], [data-article-end], footer';

/**
 * One quiet "Add to Chrome" card in the right gutter of blog posts, on wide
 * screens only (the CSS in globals.css hides it below the width where the
 * gutter beside the 768px article column can hold it). It fades in once the
 * reader is past the intro (the first h2 has scrolled under the navbar) and
 * fades out whenever an in-article Chrome Store button, "Keep reading" or the
 * footer is on screen. No close button, no motion besides the fade.
 */
export default function InstallCard() {
  const pathname = usePathname();
  const [active, setActive] = React.useState(false);
  const [show, setShow] = React.useState(false);
  const [lang, setLang] = React.useState<BlogLocale>("en");
  const slug = postSlug(pathname);

  React.useEffect(() => {
    setShow(false);
    setActive(false);
    setLang(blogLocale());
    const article = document.querySelector<HTMLElement>(".prose");
    if (!article) return; // /blog index
    const firstH2 = article.querySelector("h2");
    setActive(true);

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      // Past the intro: first section heading is above the navbar line. Posts
      // without an h2 fall back to "scrolled a screen into the article".
      const pastIntro = firstH2
        ? firstH2.getBoundingClientRect().top < 80
        : article.getBoundingClientRect().top < -vh;
      let blocked = false;
      if (pastIntro) {
        for (const el of document.querySelectorAll(HIDE_WHEN_VISIBLE)) {
          const r = el.getBoundingClientRect();
          if (r.height > 0 && r.top < vh && r.bottom > 0) {
            blocked = true;
            break;
          }
        }
      }
      setShow(pastIntro && !blocked);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  if (!active) return null;
  const t = COPY[lang];
  const href =
    `${STORE_URL}?utm_source=funlingo-blog&utm_medium=sticky-card` +
    `&utm_campaign=${encodeURIComponent(slug)}`;

  return (
    <aside
      className="fnl-installcard"
      data-install-card
      data-show={show ? "true" : undefined}
      aria-hidden={show ? undefined : true}
      aria-label={t.kicker}
    >
      <p className="fnl-installcard-kicker">{t.kicker}</p>
      <div className="fnl-installcard-demo" aria-hidden="true">
        <InstallCardScene />
        <span className="fnl-installcard-sub">{t.demo[0]}</span>
        <span className="fnl-installcard-sub fnl-installcard-sub--tr">{t.demo[1]}</span>
      </div>
      <p className="fnl-installcard-line">{t.line}</p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={show ? undefined : -1}
        className="fnl-installcard-btn"
      >
        <GoogleGlyph size={15} />
        {t.cta}
      </a>
    </aside>
  );
}
