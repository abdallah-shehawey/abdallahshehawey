import type { ReactNode } from "react";

/* A terminal window whose title bar shows the command that "printed" its content. */
const TerminalFrame = ({ command, children }: { command: string; children: ReactNode }) => (
  <div className="rounded-2xl border border-primary/30 bg-card/60 overflow-hidden">
    <div className="relative flex items-center justify-center h-10 px-5 border-b border-border" aria-hidden="true">
      <span className="absolute left-5 flex gap-2">
        <span className="w-3 h-3 rounded-full bg-primary" />
        <span className="w-3 h-3 rounded-full bg-muted-foreground/50" />
        <span className="w-3 h-3 rounded-full bg-muted-foreground/50" />
      </span>
      <span className="text-sm text-muted-foreground pl-16 sm:pl-0 truncate">
        <span className="hidden sm:inline">shehawey@embedded ~ % </span>
        {command}
      </span>
    </div>
    {children}
  </div>
);

export default TerminalFrame;
