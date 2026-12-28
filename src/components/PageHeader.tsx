import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { HeaderArt, type HeaderArtName } from "@/components/CircuitArt";
import { smooth } from "@/lib/motion";

interface PageHeaderProps {
  tag: string;
  title: ReactNode;
  subtitle?: string;
  /** Drawing on both sides of the title. */
  art?: HeaderArtName;
  /** Less space below, for pages whose first figure should fit on the same screen. */
  compact?: boolean;
  /** The page's main figure, beside the title on wide screens and under it on small ones. */
  figure?: ReactNode;
  /** More of the intro, under the subtitle; beside a figure the text spreads over its height. */
  children?: ReactNode;
}

/* Consistent page intro: <tag> label, big mono title, optional subtitle. */
const PageHeader = ({ tag, title, subtitle, art, compact = false, figure, children }: PageHeaderProps) => (
  <motion.div
    className={`relative text-center ${compact ? "mb-6" : "mb-14"} ${figure ? "grid gap-6 lg:grid-cols-[1fr_1.55fr] lg:gap-5 lg:text-left" : ""}`}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={smooth()}
  >
    {art && <HeaderArt name={art} />}
    <div className={figure ? "lg:flex lg:flex-col lg:justify-between" : ""}>
      <div>
        <span className="text-primary font-mono text-sm">&lt;{tag}&gt;</span>
        <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold font-mono mt-2 ${figure ? "mb-4 lg:mb-0 xl:text-6xl" : "mb-4"}`}>
          {title}
        </h1>
      </div>
      {subtitle && (
        <p className={`text-muted-foreground max-w-2xl mx-auto ${figure ? "lg:mx-0" : ""}`}>{subtitle}</p>
      )}
      {children}
    </div>
    {figure}
  </motion.div>
);

export default PageHeader;
