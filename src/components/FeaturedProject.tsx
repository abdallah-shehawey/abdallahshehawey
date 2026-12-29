import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Award, Github, GraduationCap } from "lucide-react";
import { smooth } from "@/lib/motion";
import { featuredProject } from "@/data/projects";
import TechTag from "@/components/TechTag";
import ArtFigure from "@/components/ArtFigure";
import ProjectArt from "@/art/ProjectArt";

interface FeaturedProjectProps {
  variant?: "full" | "teaser";
}

const FeaturedProject = ({ variant = "full" }: FeaturedProjectProps) => {
  const isTeaser = variant === "teaser";
  const tags = (
    <div className="flex flex-wrap gap-1.5">
      {featuredProject.tags.map((tag) => (
        <TechTag key={tag} label={tag} />
      ))}
    </div>
  );

  const badges = (
    <div className="flex flex-wrap items-center gap-3 mb-5">
      <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/30 text-accent text-sm font-mono">
        <GraduationCap className="w-4 h-4" />
        Graduation Project
      </span>
      <span className="px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-sm font-mono">
        {featuredProject.period}
      </span>
      <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-primary text-sm font-mono">
        <Award className="w-4 h-4" />
        {featuredProject.grade}
      </span>
    </div>
  );

  return (
    <motion.article
      className="relative rounded-2xl border-glow bg-card/60 backdrop-blur-sm overflow-hidden"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={smooth()}
    >
      {/* Soft aurora inside the card */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className={`relative p-6 ${isTeaser ? "md:p-10" : "md:p-8"}`}>
        {!isTeaser && badges}

        <div className={`grid gap-8 ${isTeaser ? "lg:gap-14 lg:grid-cols-[1.2fr_1fr]" : "lg:gap-10 lg:grid-cols-[1fr_1.15fr]"}`}>
          {/* Overview */}
          <div className={isTeaser ? "self-center" : undefined}>
            {isTeaser && badges}
            <h3 className="text-2xl md:text-3xl font-bold font-mono mb-2">
              <span className="text-gradient">{featuredProject.title}</span>
            </h3>
            <p className="text-primary font-mono text-sm mb-1">{featuredProject.role}</p>
            <p className="text-muted-foreground text-sm mb-4">{featuredProject.institution}</p>

            <p className={`text-muted-foreground ${isTeaser ? "mb-6" : "mb-4"}`}>{featuredProject.description}</p>

            {/* Quick stats */}
            <div className={`flex flex-wrap gap-3 ${isTeaser ? "mb-6" : "mb-4"}`}>
              {featuredProject.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="px-4 py-2 rounded-lg bg-secondary/70 border border-border text-center"
                >
                  <div className="text-lg font-bold font-mono text-primary">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>

            {!isTeaser && (
              <ul className="space-y-1.5 mb-5">
                {featuredProject.highlights.map((highlight, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <span className="text-accent mt-0.5">▸</span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            )}

            {isTeaser && <div className="mb-8">{tags}</div>}

            <div className="flex flex-wrap gap-4">
              <a
                href={featuredProject.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:glow-primary hover:-translate-y-0.5 active:translate-y-0 transition-[transform,box-shadow] duration-200"
              >
                <Github className="w-5 h-5" />
                View on GitHub
              </a>
              {isTeaser && (
                <Link
                  to="/projects"
                  className="flex items-center gap-2 px-6 py-3 rounded-lg border border-primary/30 text-primary font-semibold hover:bg-primary/10 hover:-translate-y-0.5 transition-[transform,background-color] duration-200 group"
                >
                  Full Details
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              )}
            </div>
          </div>

          {/* Teaser: the safety core deciding, module by module. Full: the whole simulation. */}
          {isTeaser ? (
            <div className="-mx-3 sm:mx-0 self-center">
              <p className="text-xs font-mono text-muted-foreground mb-4 mx-3 sm:mx-0">// inside the car, every 50 ms</p>
              <ProjectArt
                name="v2x-live"
                className="w-full max-w-[36rem] mx-auto lg:mr-0 aspect-[360/392] rounded-xl border border-primary/30"
                label="Animated diagram: the five safety modules take turns. Forward collision, brake light, blind spot, do not pass and intersection each measure the gap or the speed, set their two flag bits, and the car warns the driver or blocks the move"
              />
            </div>
          ) : (
            <div className="self-center">
              <ArtFigure
                name="v2x"
                alt="Animated simulation: a car stops for a hidden crossing car heard over ESP-NOW, for a red light sent over MQTT, and for a pedestrian seen by the camera, while the STM32 safety core shows each check"
                width={900}
                height={496}
                wideFrom={1536}
              />
              <div className="mt-5">{tags}</div>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export default FeaturedProject;
