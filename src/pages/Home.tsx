import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageTransition from "@/components/PageTransition";
import HeroSection from "@/components/HeroSection";
import FeaturedProject from "@/components/FeaturedProject";
import ProjectCard from "@/components/ProjectCard";
import { RadioWaves, UartTrace } from "@/components/CircuitArt";
import TechIcon from "@/components/TechIcon";
import BlogCta from "@/components/BlogCta";
import { smooth } from "@/lib/motion";
import { projects } from "@/data/projects";
import { techIcons, toolbox } from "@/data/tech";

const currently = [
  {
    icon: "pcb",
    title: "Embedded Software Engineer & PCB Designer @ NiroTronix",
    detail: "C firmware for PIC, AVR & STM32, KiCad schematics and PCB layouts, automated board tests",
  },
  {
    icon: "arm",
    title: "Advanced Embedded Systems Diploma",
    detail: "STM32 & ARM Cortex-M with a senior Valeo engineer — RTOS, bootloaders & AUTOSAR next",
  },
  {
    icon: "linux",
    title: "Embedded Linux",
    detail: "Build systems, toolchains, Yocto, Buildroot, and kernel fundamentals",
  },
];

/* The embedded section is ordered strongest first, so its top four lead here. */
const embeddedHighlights = projects.filter((project) => project.group === "Embedded").slice(0, 4);

const Home = () => {
  return (
    <PageTransition>
      <HeroSection />

      {/* Toolbox: the technologies as nodes on a CAN bus. Every cell draws its own
          piece of the two wires, so each row is a complete bus at any width. */}
      <section className="py-12 border-b border-border" aria-label="Technologies I work with">
        <ul className="page-container grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-12 gap-y-8">
          {toolbox.map((name) => (
            <li key={name} className="flex flex-col items-center text-center">
              <span className="relative flex w-full justify-center pb-8" aria-hidden="true">
                <span className="absolute inset-x-0 bottom-0 h-1.5 border-y border-primary/40" />
                <span className="absolute bottom-0 h-8 w-px bg-primary/40" />
                <span className="absolute -bottom-[3px] h-3 w-3 rounded-full border-2 border-primary bg-background" />
                <span className="relative grid place-items-center w-16 h-16 rounded-xl border border-primary/30 bg-card">
                  <TechIcon icon={techIcons[name]} className="w-8 h-8" />
                </span>
              </span>
              <span className="mt-4 px-1 text-sm text-foreground/80">{name}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* About */}
      <section className="py-24">
        <div className="page-container">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={smooth()}
            >
              <span className="text-primary font-mono text-sm">&lt;about&gt;</span>
              <h2 className="text-3xl md:text-4xl font-bold font-mono mt-2 mb-6">
                <span className="text-primary font-normal mr-2">$</span>
                <span className="text-gradient">whoami</span>
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  I'm an Electronics & Communication Engineering graduate of Al-Azhar
                  University (May 2026 — Cumulative Grade: Very Good, Graduation
                  Project: Excellent) who fell in love with what happens below the
                  operating system. I write firmware in C/C++, build device drivers
                  from the datasheet up, and care about deterministic, real-time code.
                </p>
                <p>
                  Since June 2026 I've been working full-time as an Embedded Software
                  Engineer &amp; PCB Designer at NiroTronix, covering the whole product
                  path — schematic capture and KiCad board layout, C firmware for PIC,
                  AVR and STM32, hardware/firmware bring-up, automated board tests, and
                  the Gerber, drill and BOM files that go to the fab.
                </p>
                <p>
                  My focus is automotive-grade embedded software: RTOS-based
                  architectures, communication protocols (CAN, LIN, UART, SPI, I2C),
                  and the AUTOSAR layered architecture. My graduation project was a V2X
                  collision-avoidance vehicle, and these days I'm digging deeper into
                  Embedded Linux — kernel fundamentals, Yocto, and Buildroot.
                </p>
                <p>
                  When I'm not shipping firmware, I teach — I've trained 200+ students
                  in C and embedded systems through AZEX and Google Developer Groups
                  (GDG) at my university — and I sharpen my skills in coding
                  competitions and hackathons.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={smooth(0.1)}
            >
              <p className="text-xs font-mono text-muted-foreground mb-4">// what I'm up to now</p>
              <div className="space-y-4">
                {currently.map((item, index) => {
                  return (
                    <motion.div
                      key={item.title}
                      className="flex items-start gap-4 p-5 rounded-xl border-glow bg-card/50 backdrop-blur-sm"
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={smooth(0.15 + index * 0.08)}
                    >
                      <div className="p-2.5 rounded-lg bg-primary/10 shrink-0">
                        <TechIcon icon={item.icon} className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold font-mono text-sm text-foreground mb-1">
                          {item.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">{item.detail}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* The section's own name on the wire */}
      <div className="page-container pb-20 lg:pb-24">
        <UartTrace text="whoami" />
      </div>

      {/* Featured graduation project teaser */}
      <section className="relative overflow-hidden py-20 lg:py-28 border-t border-border bg-card/30">
        <RadioWaves className="hidden lg:block absolute top-0 right-[14%] w-[44rem] -translate-y-[7rem]" />
        <div className="page-container relative">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 mb-10">
            <h2 className="text-3xl md:text-4xl">Featured <span className="text-gradient">projects</span></h2>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 py-2 text-primary underline-offset-4 hover:underline group"
            >
              Browse All Projects
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <FeaturedProject variant="teaser" />

          <div className="grid sm:grid-cols-2 min-[1400px]:grid-cols-4 gap-5 mt-5">
            {embeddedHighlights.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* Closing panel: blog cross-link beside the contact call to action */}
      <section className="py-20 lg:py-28 border-t border-border">
        <div className="page-container">
          <div className="grid lg:grid-cols-2 rounded-2xl border border-border bg-card/50 divide-y lg:divide-y-0 lg:divide-x divide-border">
            <BlogCta />
            <div className="flex flex-col items-start p-8 md:p-12">
              <h2 className="text-2xl md:text-3xl mb-3">Let's build something together</h2>
              <p className="text-muted-foreground mb-8 max-w-lg">
                Open to collaborations and interesting conversations about firmware,
                PCB design, RTOS, and automotive systems.
              </p>
              <Link
                to="/contact"
                className="mt-auto inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors group"
              >
                Get In Touch
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default Home;
