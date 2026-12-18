import type { Metadata } from "next";
import BestSubtitleExtensionsChromeContent from "./content";
import BreadcrumbSchema from "../_components/BreadcrumbSchema";

export const metadata: Metadata = {
  title: { absolute: "Best Subtitle Extensions for Chrome (2026): 7 Compared" },
  description: "Add, translate or show two subtitles at once on Netflix, YouTube and more. 7 Chrome subtitle extensions compared, including a free dual-subtitle pick.",
  keywords: "best subtitle extensions chrome, chrome subtitle extension, add subtitles chrome extension, subtitle downloader extension, srt chrome extension, subtitle sync extension, caption styling chrome, subtitles for videos without captions",
  alternates: { canonical: "/blog/best-subtitle-extensions-chrome" },
  openGraph: { images: ["/og-image.jpg"], title: "Best Subtitle Extensions for Chrome (2026): 7 Compared", description: "Add, translate or show two subtitles at once on Netflix, YouTube and more. 7 Chrome subtitle extensions compared, including a free dual-subtitle pick.", type: "article", url: "/blog/best-subtitle-extensions-chrome" },
};

const articleSchema = { "@context": "https://schema.org", "@type": "Article", "headline": "Best Subtitle Extensions for Chrome (2026): 7 Compared", "description": "Chrome subtitle extensions by job: adding, downloading, translating, fixing sync, and restyling captions.", "author": { "@type": "Organization", "name": "Funlingo Team" }, "datePublished": "2026-08-26", "dateModified": "2026-08-26", "image": "https://getfunlingo.com/blog-images/best-subtitle-extensions-chrome-hero.jpg", "publisher": { "@type": "Organization", "name": "Funlingo", "logo": { "@type": "ImageObject", "url": "https://getfunlingo.com/logo.png" } } };

const faqSchema = { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{ "@type": "Question", "name": "Can a Chrome extension add subtitles to a video that has none?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. Substital and similar extensions let you load an external SRT file and overlay it on the player, which works on sites that provide no captions of their own. The overlay is visual only and does not modify the video file." } }, { "@type": "Question", "name": "How do I download the subtitle file from a video?", "acceptedAnswer": { "@type": "Answer", "text": "A subtitle downloader extension pulls the caption track off the player and exports it as .srt or .txt. This is a different category from overlay extensions, which draw subtitles on screen but give you no file." } }, { "@type": "Question", "name": "How do I fix subtitles that are out of sync in Chrome?", "acceptedAnswer": { "@type": "Answer", "text": "Overlay extensions such as Substital include an offset control that shifts the whole track earlier or later. A constant offset is fixable this way. Drift that grows over the video usually means the file was timed for a different frame rate and needs re-timing instead." } }, { "@type": "Question", "name": "Are subtitle extensions for Chrome safe?", "acceptedAnswer": { "@type": "Answer", "text": "Reputable ones from the Chrome Web Store are. Subtitle extensions legitimately need permission to read and change data on the sites they support, because that is how the overlay is drawn. Be cautious about any requesting access to all sites without explanation." } }, { "@type": "Question", "name": "Do Chrome subtitle extensions work on mobile?", "acceptedAnswer": { "@type": "Answer", "text": "No. Chrome on Android and iOS does not support extensions, and streaming apps run outside the browser entirely. These tools are desktop-only." } }] };

export default function Page() {
  return (
    <>
      <BreadcrumbSchema slug="/blog/best-subtitle-extensions-chrome" title={"Best Subtitle Extensions for Chrome (2026): 7 Compared"} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BestSubtitleExtensionsChromeContent />
    </>
  );
}
