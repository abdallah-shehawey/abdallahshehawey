import { useState } from "react";
import { motion } from "framer-motion";
import { CircuitBoard, Cpu, Layers, Mail, Phone, MapPin, Github, Linkedin, Send, Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import PageHeader from "@/components/PageHeader";
import ContactLink from "@/components/ContactLink";
import { smooth } from "@/lib/motion";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { EMAIL, WHATSAPP_DISPLAY, WHATSAPP_NUMBER, WHATSAPP_URL } from "@/data/contact";

// Validation schema
const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  subject: z.string().trim().min(1, "Subject is required").max(200, "Subject must be less than 200 characters"),
  message: z.string().trim().min(1, "Message is required").max(5000, "Message must be less than 5000 characters"),
});

/** What to write to me about. */
const topics = [
  { icon: Cpu, title: "Firmware", detail: "C and bare-metal drivers for STM32, AVR and PIC" },
  { icon: CircuitBoard, title: "PCB Design", detail: "KiCad boards, from schematic to Gerber files" },
  { icon: Layers, title: "Automotive & Linux", detail: "RTOS, CAN, V2X, Yocto and Buildroot" },
];

const details = [
  { icon: Mail, label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
  { icon: Phone, label: "Phone", value: WHATSAPP_DISPLAY, href: `tel:+${WHATSAPP_NUMBER}` },
  { icon: MapPin, label: "Location", value: "El Obour, Qalyubia, Egypt" },
];

const profiles = [
  { icon: Github, label: "GitHub", href: "https://github.com/abdallah-shehawey" },
  { icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com/in/abdallah-shehawey" },
  { icon: WhatsAppIcon, label: "WhatsApp", href: WHATSAPP_URL },
];

type ContactFormData = z.infer<typeof contactSchema>;

const ContactSection = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [visitor, setVisitor] = useState(""); // Their name, once they are done typing it
  const [honeypot, setHoneypot] = useState(""); // Anti-bot honeypot field
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDown, setIsDown] = useState(false); // The mail service did not take the message
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name as keyof ContactFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validate form data
    const result = contactSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ContactFormData, string>> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as keyof ContactFormData] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.data, website: honeypot }), // website is honeypot field
      });
      // A host without the function answers with the page itself, so read the body too
      const reply = await response.json();

      if (response.status === 400) {
        toast.error(reply.error);
        return;
      }
      if (!response.ok || !reply.success) {
        throw new Error(reply.error);
      }

      setIsDown(false);
      setIsSuccess(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
      toast.success("Message sent successfully! I'll get back to you soon.");

      // Reset success state after 5 seconds
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (error) {
      console.error("Error sending message:", error);
      setIsDown(true);
      toast.error("The form couldn't send your message. It's still here: send it by email or WhatsApp instead.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="pt-8 pb-12 relative" id="contact">
      <div className="page-container">
        <div className="max-w-7xl mx-auto">
          <PageHeader
            tag="contact"
            title={
              <>
                Get In <span className="text-gradient">Touch</span>
              </>
            }
            subtitle="Got a project, an opportunity, or just want to talk embedded? Send me a message."
            figure={<ContactLink name={visitor} />}
            compact
          >
            <ul className="hidden lg:grid gap-1 xl:gap-2.5">
              {topics.map(({ icon: Icon, title, detail }) => (
                <li key={title} className="flex items-center gap-3">
                  <span className="xl:p-2 rounded-lg xl:bg-primary/10">
                    <Icon className="w-4 h-4 xl:w-5 xl:h-5 text-primary" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-foreground">{title}</span>
                    <span className="hidden xl:block text-sm text-muted-foreground">{detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </PageHeader>

          <div className="grid lg:grid-cols-[1fr_1.55fr] gap-5">
            {/* Contact Info */}
            <motion.div
              className="flex flex-col p-5 rounded-xl border-glow bg-card/50 backdrop-blur-sm"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={smooth()}
            >
              <h2 className="text-lg font-semibold font-mono mb-3">Contact Details</h2>
              <ul className="flex-1 flex flex-col gap-3">
                {details.map(({ icon: Icon, label, value, href }) => {
                  const row = (
                    <>
                      <span className="p-2.5 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                        <Icon className="w-5 h-5 text-primary" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs text-muted-foreground">{label}</span>
                        <span className="block text-foreground">{value}</span>
                      </span>
                    </>
                  );
                  const layout = "h-full flex items-center gap-4 px-4 py-3 rounded-lg border border-border bg-secondary/40";
                  return (
                    <li key={label} className="flex-1">
                      {href ? (
                        <a href={href} className={`${layout} hover:border-primary/40 hover:bg-secondary/70 transition-colors group`}>{row}</a>
                      ) : (
                        <div className={layout}>{row}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <div className="grid grid-cols-3 gap-3 mt-3">
                {profiles.map(({ icon: Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 px-1 py-2.5 rounded-lg border border-primary/30 text-sm hover:bg-primary/10 hover:-translate-y-0.5 transition-[transform,background-color] duration-200"
                  >
                    <Icon className="w-4 h-4 text-primary shrink-0" />
                    {label}
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              className="p-5 rounded-xl border-glow bg-card/50 backdrop-blur-sm"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={smooth(0.1)}
            >
              <h2 className="text-lg font-semibold font-mono mb-3">Send a Message</h2>

              {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <CheckCircle className="w-12 h-12 text-primary mb-3" />
                  <h3 className="text-lg font-semibold mb-2">Message Sent!</h3>
                  <p className="text-muted-foreground">
                    Thank you for reaching out. I'll get back to you as soon as possible.
                  </p>
                </div>
              ) : (
                <form className="space-y-3" onSubmit={handleSubmit}>
                  {/* Honeypot field - hidden from real users, bots will fill it */}
                  <div className="absolute opacity-0 pointer-events-none" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }}>
                    <label htmlFor="website">Website</label>
                    <input
                      type="text"
                      id="website"
                      name="website"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs text-muted-foreground mb-1">Name</label>
                      <input
                        id="contact-name"
                        type="text"
                        name="name"
                        autoComplete="name"
                        aria-invalid={errors.name ? true : undefined}
                        value={formData.name}
                        onChange={handleChange}
                        onBlur={(e) => setVisitor(e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg bg-secondary border ${
                          errors.name ? "border-destructive" : "border-border"
                        } focus:border-primary focus:outline-none transition-colors`}
                        placeholder="Your name"
                      />
                      {errors.name && (
                        <p className="text-destructive text-sm mt-1">{errors.name}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-xs text-muted-foreground mb-1">Email</label>
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        aria-invalid={errors.email ? true : undefined}
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full px-3 py-2 rounded-lg bg-secondary border ${
                          errors.email ? "border-destructive" : "border-border"
                        } focus:border-primary focus:outline-none transition-colors`}
                        placeholder="your@email.com"
                      />
                      {errors.email && (
                        <p className="text-destructive text-sm mt-1">{errors.email}</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="block text-xs text-muted-foreground mb-1">Subject</label>
                    <input
                      id="contact-subject"
                      type="text"
                      name="subject"
                      autoComplete="off"
                      aria-invalid={errors.subject ? true : undefined}
                      value={formData.subject}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 rounded-lg bg-secondary border ${
                        errors.subject ? "border-destructive" : "border-border"
                      } focus:border-primary focus:outline-none transition-colors`}
                      placeholder="Subject"
                    />
                    {errors.subject && (
                      <p className="text-destructive text-sm mt-1">{errors.subject}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="block text-xs text-muted-foreground mb-1">Message</label>
                    <textarea
                      id="contact-message"
                      name="message"
                      aria-invalid={errors.message ? true : undefined}
                      rows={3}
                      value={formData.message}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 rounded-lg bg-secondary border ${
                        errors.message ? "border-destructive" : "border-border"
                      } focus:border-primary focus:outline-none transition-colors resize-none`}
                      placeholder="Your message..."
                    />
                    {errors.message && (
                      <p className="text-destructive text-sm mt-1">{errors.message}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:glow-primary hover:-translate-y-0.5 active:translate-y-0 transition-[transform,background-color,box-shadow,opacity] duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Message
                      </>
                    )}
                  </button>
                  {isDown && (
                    <div role="alert" className="p-4 rounded-lg border border-primary/30 bg-primary/5">
                      <p className="text-sm text-foreground mb-3">
                        The form is down right now, but your message isn't lost. Send it as it is with one tap:
                      </p>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <a
                          href={`mailto:${EMAIL}?subject=${encodeURIComponent(formData.subject)}&body=${encodeURIComponent(`${formData.message}\n\n${formData.name}`)}`}
                          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-primary/30 text-primary hover:bg-primary/10 transition-colors"
                        >
                          <Mail className="w-5 h-5" />
                          Send by email
                        </a>
                        <a
                          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`${formData.subject}\n\n${formData.message}\n\n${formData.name}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-primary/30 text-primary hover:bg-primary/10 transition-colors"
                        >
                          <WhatsAppIcon className="w-5 h-5" />
                          Send on WhatsApp
                        </a>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
