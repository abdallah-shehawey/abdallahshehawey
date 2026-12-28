import { motion } from "framer-motion";
import Pinout from "@/components/Pinout";
import PageHeader from "@/components/PageHeader";
import { smooth, hoverLift } from "@/lib/motion";
import TechTag from "@/components/TechTag";
import ArtFigure from "@/components/ArtFigure";
import { skills, softSkills } from "@/data/skills";

const SkillsSection = () => {
  return (
    <section className="pt-8 pb-24 relative" id="skills">
      <div className="page-container">
        <PageHeader
          tag="skills"
          art="chip"
          compact
          title={
            <>
              Technical <span className="text-gradient">Expertise</span>
            </>
          }
          subtitle="From schematic and board layout to firmware, integration and testing"
        />

        {/* All the skills on one chip. Below xl its pins would be too small to read
            across the page, so phones and tablets get the upright drawing. */}
        <motion.div
          className="mb-14"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={smooth(0.1)}
        >
          <div className="hidden xl:block">
            <Pinout />
          </div>
          <div className="xl:hidden">
            <ArtFigure
              name="pinout"
              alt="Pinout drawing of a 72-pin chip named SHEHAWEY, with one skill on each pin, grouped into languages, microcontrollers, automotive, interfaces, debugging, embedded Linux, PCB design, toolchain and DevOps"
              width={900}
              height={874}
              wideFrom={1280}
            />
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {skills.map(({ title, icon: Icon, items }, index) => (
            <motion.div
              key={title}
              className="p-6 rounded-xl border-glow bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-colors duration-300 group"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={smooth((index % 3) * 0.08)}
              whileHover={hoverLift}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold font-mono text-foreground">{title}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map((skill) => (
                  <TechTag key={skill} label={skill} size="md" />
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Soft Skills */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={smooth()}
        >
          <h3 className="text-xl font-semibold font-mono mb-4 text-muted-foreground">Soft Skills</h3>
          <div className="flex flex-wrap justify-center gap-3">
            {softSkills.map((skill, index) => (
              <motion.span
                key={skill}
                className="px-5 py-2 rounded-full border border-accent/30 text-accent bg-accent/5 hover:bg-accent/10 transition-colors"
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={smooth(index * 0.05)}
              >
                {skill}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SkillsSection;
