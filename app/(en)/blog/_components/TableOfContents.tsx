"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { blogLocale } from "./blogLocale";

type Heading = { id: string; text: string };

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Headings written only in non-Latin script (the zh posts) slugify to "".
// Keep any letters/numbers in that case so they still get a readable id.
function unicodeSlugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const LABELS = {
  en: { title: "In this article", count: (n: number) => `${n} sections` },
  "zh-CN": { title: "本文目录", count: (n: number) => `${n} 个部分` },
  "zh-TW": { title: "本文目錄", count: (n: number) => `${n} 個部分` },
} as const;

/**
 * Compact, collapsed-by-default table of contents at the top of every blog
 * post ("In this article · N sections"). Rendered once from the blog layout
 * and portaled to the top of the `.prose` article, so no post file needs
 * editing. It injects stable ids on every h2/h3 (so existing #anchor links
 * keep working) but lists only the h2s, so long posts stay short.
 * Renders nothing on the /blog index or on posts with fewer than 2 sections.
 */
export default function TableOfContents() {
  const [headings, setHeadings] = React.useState<Heading[]>([]);
  const [mount, setMount] = React.useState<HTMLElement | null>(null);
  const [open, setOpen] = React.useState(false);
  const [lang, setLang] = React.useState<keyof typeof LABELS>("en");
  const pathname = usePathname();

  React.useEffect(() => {
    // Reset for the new route: the blog layout persists across client-side
    // navigation between posts.
    setHeadings([]);
    setMount(null);
    setOpen(false);
    setLang(blogLocale());
    const article = document.querySelector<HTMLElement>(".prose");
    if (!article) return;

    const nodes = Array.from(
      article.querySelectorAll<HTMLHeadingElement>("h2, h3")
    );
    const used = new Set<string>();
    const collected: Heading[] = [];

    nodes.forEach((node, i) => {
      const text = (node.textContent || "").trim();
      if (!text) return;
      const base =
        node.id || slugify(text) || unicodeSlugify(text) || `section-${i + 1}`;
      let unique = base;
      let n = 2;
      while (used.has(unique)) unique = `${base}-${n++}`;
      used.add(unique);
      node.id = unique;
      // Land below the sticky navbar.
      node.style.scrollMarginTop = "88px";
      if (node.tagName === "H2") collected.push({ id: unique, text });
    });

    // Ids are injected after load, so the browser could not honour a #hash in
    // the URL by itself. Jump once the cover and this list have rendered above
    // the article, then once more after the article's 0.6s fade-up and font
    // swaps have settled (unless the reader has scrolled in between).
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const timers: number[] = [];
    if (hash) {
      let landedAt = -1;
      const jump = () => {
        document
          .getElementById(hash)
          ?.scrollIntoView({ behavior: "instant", block: "start" });
        landedAt = window.scrollY;
      };
      timers.push(window.setTimeout(jump, 150));
      timers.push(
        window.setTimeout(() => {
          if (window.scrollY === landedAt) jump();
        }, 800)
      );
    }
    const clearTimers = () => timers.forEach((t) => window.clearTimeout(t));

    if (collected.length < 2) return clearTimers;
    setHeadings(collected);

    const el = document.createElement("div");
    el.setAttribute("data-toc-inline", "");
    article.insertBefore(el, article.firstChild);
    setMount(el);
    return () => {
      clearTimers();
      el.remove();
    };
  }, [pathname]);

  if (!mount || headings.length < 2) return null;

  const t = LABELS[lang];

  const handleClick = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  };

  return createPortal(
    <nav aria-label={t.title} className="fnl-toc not-prose mb-10">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="fnl-toc-list"
        className="fnl-toc-toggle"
      >
        <span className="fnl-toc-label">
          <span className="fnl-toc-title">{t.title}</span>
          <span className="fnl-toc-dot" aria-hidden="true">·</span>
          <span className="fnl-toc-count">{t.count(headings.length)}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="fnl-toc-chevron"
          data-open={open ? "true" : undefined}
        />
      </button>
      {open && (
        <ol id="fnl-toc-list" className="fnl-toc-list">
          {headings.map((h, i) => (
            <li key={h.id}>
              <a href={`#${h.id}`} onClick={(e) => handleClick(e, h.id)}>
                <span className="fnl-toc-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{h.text}</span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </nav>,
    mount
  );
}
