import { ArrowUpRight } from "lucide-react";
import { BLOG_URL } from "@/data/nav";

/* Cross-link to my Linux blog — the left half of the closing panel on Home. */
const BlogCta = () => (
  <div className="flex flex-col items-start p-8 md:p-12">
    <h2 className="text-2xl md:text-3xl mb-3">Linux &amp; the command line</h2>
    <p className="text-muted-foreground mb-8 max-w-lg">
      I keep a personal blog about Linux, developer tooling and hard-won lessons from
      the terminal: tutorials, deep dives and notes from the field.
    </p>
    <a
      href={BLOG_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-auto inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border bg-card hover:border-primary/50 transition-colors"
    >
      Read My Blog
      <ArrowUpRight className="w-5 h-5 text-primary" />
    </a>
  </div>
);

export default BlogCta;
