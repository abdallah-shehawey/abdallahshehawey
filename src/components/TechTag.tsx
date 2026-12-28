import TechIcon from "@/components/TechIcon";
import { techIcons } from "@/data/tech";

/* A pill naming a technology, with its icon when it has one. */
const TechTag = ({ label, size = "sm" }: { label: string; size?: "sm" | "md" }) => {
  const icon = techIcons[label];
  return (
    <span
      className={`inline-flex items-center rounded-full bg-secondary text-secondary-foreground ${
        size === "md" ? "gap-2 px-3 py-1.5 text-sm" : "gap-1.5 px-2.5 py-1 text-xs"
      }`}
    >
      {icon && <TechIcon icon={icon} className={size === "md" ? "w-4 h-4" : "w-3.5 h-3.5"} />}
      {label}
    </span>
  );
};

export default TechTag;
