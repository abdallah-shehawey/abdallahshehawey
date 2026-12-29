import { forwardRef, type Ref } from "react";
import { motion } from "framer-motion";
import { Github, ArrowUpRight } from "lucide-react";
import { easeOutExpo, hoverLift } from "@/lib/motion";
import TechIcon from "@/components/TechIcon";
import TechTag from "@/components/TechTag";
import ProjectArt from "@/art/ProjectArt";
import type { Project } from "@/data/projects";

/* Cards with a repo are one big link (click anywhere opens GitHub).
   Cards with sibling repos (variants) keep the root as a div so the
   per-variant links stay valid HTML — no nested anchors.

   Filter animation: layout="position" slides cards to their new slot without
   scaling them (scale-correcting text on every card is what stuttered), and
   enter/exit is a short fade. The card forwards its ref because
   AnimatePresence mode="popLayout" needs it to lift exiting cards out of the
   grid — without it the remaining cards jumped instead of sliding. */
const cardMotion = {
  layout: "position",
  initial: { opacity: 0, scale: 0.97 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.15 } },
  transition: { duration: 0.3, ease: easeOutExpo },
  whileHover: hoverLift,
} as const;

const cardClass =
  "group relative flex flex-col p-5 rounded-xl border-glow bg-card/60 hover:bg-card/80 transition-colors duration-300";

const ProjectCard = forwardRef<HTMLElement, { project: Project }>(({ project }, ref) => {
  const body = (
    <>
      {/* Edge to edge, and the same shape on every card, so a row stays level */}
      <ProjectArt
        name={project.art}
        className="-mx-5 -mt-5 mb-5 aspect-[8/5] rounded-t-[calc(0.75rem-1px)] border-b border-border"
      />

      <div className={`relative flex items-start gap-3 mb-3 ${project.github && !project.variants ? "pr-12" : ""}`}>
        <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors shrink-0">
          <TechIcon icon={project.icon} className="w-6 h-6" />
        </div>
        <h3 className="font-semibold font-mono text-foreground text-sm leading-tight">
          {project.title}
        </h3>
        {/* Repo indicator */}
        {project.github && !project.variants && (
          <div className="absolute top-0 right-0 flex items-center gap-1 text-primary">
            <Github className="w-4 h-4" />
            <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-[opacity,transform] duration-200" />
          </div>
        )}
      </div>

      <p className="text-muted-foreground text-sm mb-4">{project.description}</p>

      <div className="flex flex-wrap gap-1.5 mt-auto">
        {project.tags.map((tag) => (
          <TechTag key={tag} label={tag} />
        ))}
      </div>

      {project.variants && (
        <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-border">
          <Github className="w-3.5 h-3.5 text-primary" />
          {project.variants.map((variant) => (
            <a
              key={variant.label}
              href={variant.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-0.5 text-xs font-mono rounded-full border border-primary/30 text-primary hover:bg-primary/10 transition-colors"
            >
              {variant.label}
            </a>
          ))}
        </div>
      )}
    </>
  );

  if (project.github && !project.variants) {
    return (
      <motion.a
        ref={ref as Ref<HTMLAnchorElement>}
        href={project.github}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${project.title} — open GitHub repository`}
        className={`${cardClass} cursor-pointer`}
        {...cardMotion}
      >
        {body}
      </motion.a>
    );
  }

  return (
    <motion.div ref={ref as Ref<HTMLDivElement>} className={cardClass} {...cardMotion}>
      {body}
    </motion.div>
  );
});

ProjectCard.displayName = "ProjectCard";

export default ProjectCard;
