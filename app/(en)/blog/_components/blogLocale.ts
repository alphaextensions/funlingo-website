// Blog posts are English except the few zh posts listed in
// app/i18n/page-lang.json, whose root layout sets <html lang>. Client-only.
export type BlogLocale = "en" | "zh-CN" | "zh-TW";

export function blogLocale(): BlogLocale {
  if (typeof document === "undefined") return "en";
  const lang = document.documentElement.lang;
  if (lang === "zh-CN" || lang === "zh-TW") return lang;
  return "en";
}

/** Last path segment of a blog post URL, e.g. "unless-meaning". */
export function postSlug(pathname: string | null): string {
  return (pathname || "").replace(/\/$/, "").split("/").pop() ?? "";
}
