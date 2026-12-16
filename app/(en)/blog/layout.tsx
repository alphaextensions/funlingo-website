import TableOfContents from "./_components/TableOfContents";
import ReadingProgress from "./_components/ReadingProgress";
import ArticleEnd from "./_components/ArticleEnd";
import ArticleCover from "./_components/ArticleCover";
import InstallCard from "./_components/InstallCard";
import CtaTracking from "./_components/CtaTracking";
import { readBlogMeta } from "./blogMeta";

// Wraps the blog index and every post (the zh-CN / zh-TW blog layouts
// re-export this one). Each enhancement renders itself only when an article
// with content is present, so they are no-ops on the index.
// Per the redesign, posts carry no share buttons: the Chrome Store buttons are
// the only calls to action. InstallCard comes after ArticleEnd so the
// "Keep reading" block it hides behind already exists when it first measures.
export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const meta = readBlogMeta();
  return (
    <>
      <ReadingProgress />
      {children}
      <ArticleCover photos={meta.photos} />
      <TableOfContents />
      <ArticleEnd read={meta.read} />
      <InstallCard />
      <CtaTracking />
    </>
  );
}
