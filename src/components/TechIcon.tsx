import type { TechIcon as Icon } from "@/data/tech";

/* Always decorative: the label beside it names the technology. */
const TechIcon = ({ icon, className = "w-4 h-4" }: { icon: Icon; className?: string }) => {
  if (typeof icon === "string") {
    return <img src={`/logos/${icon}.svg`} alt="" className={`${className} object-contain shrink-0`} />;
  }
  const Lucide = icon;
  return <Lucide className={`${className} text-primary shrink-0`} aria-hidden="true" />;
};

export default TechIcon;
