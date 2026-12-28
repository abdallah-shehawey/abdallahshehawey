import type { ReactNode } from "react";
import { Monitor } from "lucide-react";
import Logo from "@/components/Logo";

const Node = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="flex shrink-0 flex-col items-center gap-2">
    <div className="grid place-items-center w-16 h-16 lg:w-20 lg:h-20 rounded-xl border border-primary/40 bg-card">{children}</div>
    <span className="text-sm text-muted-foreground">{name}</span>
  </div>
);

const Lane = ({ packets, back = false }: { packets: string[]; back?: boolean }) => (
  <div className="relative h-8 overflow-hidden [container-type:inline-size]">
    <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-primary/30" />
    {packets.map((text, i) => (
      <span
        key={text}
        className={`animate-packet absolute left-0 top-0 h-8 items-center rounded-md border px-3 text-sm whitespace-nowrap ${i === 2 ? "hidden sm:flex" : "flex"} ${
          back ? "border-accent/50 bg-[hsl(150_30%_12%)] text-accent" : "border-primary/50 bg-[hsl(180_30%_12%)] text-primary"
        }`}
        style={{ animationDirection: back ? "reverse" : "normal", animationDelay: `${(-12 * i) / packets.length - (back ? 2 : 0)}s` }}
      >
        {text}
      </span>
    ))}
  </div>
);

/** The visitor and me as two nodes on a link: messages go out on one lane and
    are answered on the other. Decorative, the form below does the real work. */
const ContactLink = ({ className = "" }: { className?: string }) => (
  <div className={`flex items-center gap-3 lg:gap-6 ${className}`} aria-hidden="true">
    <Node name="You">
      <Monitor className="w-7 h-7 lg:w-9 lg:h-9 text-primary" />
    </Node>
    <div className="flex-1 min-w-0 space-y-3 mb-7">
      <Lane packets={["Hello!", "Got an idea", "Let's build it"]} />
      <Lane packets={["ACK", "On it", "Done"]} back />
    </div>
    <Node name="Abdallah">
      <Logo className="w-9 h-9 lg:w-12 lg:h-12" />
    </Node>
  </div>
);

export default ContactLink;
