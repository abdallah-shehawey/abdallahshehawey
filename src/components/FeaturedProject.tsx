import { motion } from "framer-motion";
import { Award, Github, GraduationCap } from "lucide-react";
import { smooth } from "@/lib/motion";
import { featuredProject } from "@/data/projects";
import TechTag from "@/components/TechTag";
import ProjectArt from "@/art/ProjectArt";

/* The graduation project, the same on the home and the projects page: the text on
   one side and the safety core at work on the other, both columns the same height.
   The type grows with the screen so that the text keeps filling its side. */
const FeaturedProject = () => (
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

    <div className="relative grid gap-10 p-6 md:p-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,min(calc(50%-1.25rem),36rem))] min-[1500px]:gap-14">
      {/* Overview */}
      <div className="flex flex-col justify-between gap-4 min-[1366px]:gap-5">
        <div className="flex flex-wrap items-center gap-3">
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

        <div>
          <h3 className="text-2xl md:text-3xl min-[1700px]:text-4xl font-bold font-mono mb-2">
            <span className="text-gradient">{featuredProject.title}</span>
          </h3>
          <p className="text-primary font-mono text-sm mb-1">{featuredProject.role}</p>
          <p className="text-muted-foreground text-sm">{featuredProject.institution}</p>
        </div>

        <p className="text-foreground/75 min-[1700px]:text-lg">{featuredProject.description}</p>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3">
          {featuredProject.stats.map((stat) => (
            <div
              key={stat.label}
              className="px-2 py-2 min-[1500px]:py-3 min-[1700px]:py-4 rounded-lg bg-secondary/70 border border-border text-center"
            >
              <div className="text-lg min-[1500px]:text-2xl font-bold font-mono text-primary">{stat.value}</div>
              <div className="text-xs min-[1500px]:text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        <ul className="space-y-1.5 min-[1500px]:space-y-2 min-[1700px]:space-y-2.5">
          {featuredProject.highlights.map((highlight) => (
            <li key={highlight} className="flex items-start gap-3 text-sm min-[1500px]:text-base text-muted-foreground">
              <span className="text-accent mt-0.5" aria-hidden="true">▸</span>
              <span>{highlight}</span>
            </li>
          ))}
        </ul>

        <a
          href={featuredProject.github}
          target="_blank"
          rel="noopener noreferrer"
          className="self-start flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:glow-primary hover:-translate-y-0.5 active:translate-y-0 transition-[transform,box-shadow] duration-200"
        >
          <Github className="w-5 h-5" />
          View on GitHub
        </a>
      </div>

      {/* The safety core deciding, module by module */}
      <div className="flex flex-col justify-between gap-5 w-full max-w-[36rem] mx-auto xl:mx-0">
        <div className="-mx-3 sm:mx-0">
          <p className="text-xs font-mono text-muted-foreground mb-4 mx-3 sm:mx-0">// inside the car, every 50 ms</p>
          <ProjectArt
            name="v2x-live"
            className="w-full aspect-[360/392] rounded-xl border border-primary/30"
            label="Animated diagram of a message on its way: another car sends it over ESP-NOW, the ESP32 hands it to the STM32 over UART, one of the five safety modules sets its two flag bits, the buzzer and the LEDs answer, and the Raspberry Pi blocks the unsafe move. Forward collision, brake light, blind spot, do not pass and intersection take turns"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {featuredProject.tags.map((tag) => (
            <TechTag key={tag} label={tag} />
          ))}
        </div>
      </div>
    </div>
  </motion.article>
);

export default FeaturedProject;
