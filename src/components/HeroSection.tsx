import { Github, Linkedin, Mail, MapPin, Phone, ArrowRight, BookOpen, CircuitBoard, Timer, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { BLOG_URL } from "@/data/nav";
import TechIcon from "@/components/TechIcon";
import { PortraitTraces } from "@/components/CircuitArt";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER, WHATSAPP_URL } from "@/data/contact";

const stats = [
  { value: "650+", label: "Training hours", icon: Timer },
  { value: "20+", label: "Embedded projects", icon: CircuitBoard },
  { value: "5★", label: "HackerRank C", icon: "c" },
  { value: "200+", label: "Students trained", icon: Users },
];

const contactLinks = [
  { icon: Mail, label: "shehawey9@gmail.com", href: "mailto:shehawey9@gmail.com" },
  { icon: Phone, label: WHATSAPP_DISPLAY, href: `tel:+${WHATSAPP_NUMBER}` },
  { icon: WhatsAppIcon, label: "WhatsApp", href: WHATSAPP_URL, external: true },
  { icon: Github, label: "GitHub", href: "https://github.com/abdallah-shehawey", external: true },
  { icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com/in/abdallah-shehawey", external: true },
];

/* Entrance animation is pure CSS (compositor-only transform/opacity), and
   prefers-reduced-motion is honoured globally in index.css. */
const HeroSection = () => {
  return (
    <section className="relative overflow-hidden border-b border-border lg:min-h-[calc(100dvh-4rem)] flex flex-col">
      <div className="relative flex-1 flex items-center page-container py-12 lg:py-14">
        <div className="w-full grid lg:grid-cols-[1fr_auto] items-center gap-12 lg:gap-24">
          {/* Text content */}
          <div className="animate-fade-up">
            <p className="inline-block mb-6 px-4 py-2 rounded-full border border-primary/30 text-primary text-sm font-mono bg-primary/5">
              &lt;Embedded Software Engineer &amp; PCB Designer /&gt;
            </p>

            <h1 className="text-5xl md:text-6xl 2xl:text-8xl leading-[1.08] mb-6">
              Abdallah <span className="text-gradient">Shehawey</span>
            </h1>

            <p className="text-lg md:text-xl 2xl:text-2xl leading-relaxed 2xl:leading-relaxed text-foreground/75 mb-9 max-w-[38rem] 2xl:max-w-[46rem]">
              I write C firmware for STM32, AVR and PIC at NiroTronix, and design the boards
              it runs on in KiCad. My focus is automotive: bare-metal drivers, RTOS, AUTOSAR
              and Embedded Linux.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-4 mb-10">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors group"
              >
                View My Work
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href={BLOG_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-primary/30 text-primary bg-background/60 hover:bg-primary/10 transition-colors"
              >
                <BookOpen className="w-5 h-5" />
                Read My Blog
              </a>
            </div>

            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {contactLinks.map(({ icon: Icon, label, href, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                    className="inline-flex items-center gap-2 py-2 text-foreground/70 hover:text-primary transition-colors"
                  >
                    <Icon className="w-4 h-4 text-primary" />
                    {label}
                  </a>
                </li>
              ))}
              <li className="inline-flex items-center gap-2 py-2 text-foreground/70">
                <MapPin className="w-4 h-4 text-primary" />
                El Obour, Egypt
              </li>
            </ul>
          </div>

          {/* Portrait */}
          <div
            className="animate-fade-in relative w-full max-w-sm mx-auto lg:mx-0 lg:mr-[6vw] lg:max-w-none lg:w-[min(32rem,calc((100dvh-17rem)*0.8))] lg:min-w-[19rem]"
            style={{ animationDelay: "0.15s" }}
          >
            <PortraitTraces />
            <figure className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-primary/30 bg-card shadow-2xl shadow-black/50">
              <img
                src="/abdallah-shehawey.webp"
                alt="Abdallah Shehawey in a dark suit, holding his graduation project book"
                className="w-full h-full object-cover"
                loading="eager"
                width="960"
                height="1200"
              />
              <figcaption className="absolute inset-x-0 bottom-0 px-5 pb-4 pt-14 text-sm bg-gradient-to-t from-background via-background/80 to-transparent">
                With my graduation project,{" "}
                <Link to="/projects" className="text-primary underline-offset-4 hover:underline">
                  V2X Collision Avoidance
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>

      {/* Key numbers, kept inside the first screen on desktop */}
      <div className="relative border-t border-border bg-card/40">
        <dl className="page-container grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6 py-7">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10 shrink-0">
                <TechIcon icon={stat.icon} className="w-6 h-6" />
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-sm text-muted-foreground">{stat.label}</dt>
                <dd className="text-3xl text-foreground tabular-nums">{stat.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default HeroSection;
