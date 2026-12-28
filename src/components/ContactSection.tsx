import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Github, Linkedin, Send, Loader2, CheckCircle } from "lucide-react";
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

type ContactFormData = z.infer<typeof contactSchema>;

const ContactSection = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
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
    <section className="pt-12 pb-24 relative" id="contact">
      <div className="page-container">
        <PageHeader
          tag="contact"
          title={
            <>
              Get In <span className="text-gradient">Touch</span>
            </>
          }
          subtitle="Feel free to reach out for collaborations, opportunities, or just a friendly chat about embedded systems!"
        />

        <ContactLink className="mb-14" />

        <div>
          <div className="grid lg:grid-cols-[1fr_1.25fr] gap-6 lg:gap-8">
            {/* Contact Info */}
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={smooth()}
            >
              <div className="p-6 rounded-xl border-glow bg-card/50 backdrop-blur-sm">
                <h3 className="text-xl font-semibold font-mono mb-6">Contact Information</h3>
                
                <div className="space-y-4">
                  <a
                    href="mailto:shehawey9@gmail.com"
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors group"
                  >
                    <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Mail className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="text-foreground">shehawey9@gmail.com</p>
                    </div>
                  </a>

                  <a
                    href="tel:+201501899476"
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors group"
                  >
                    <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Phone className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="text-foreground">+20 150 189 9476</p>
                    </div>
                  </a>

                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors group"
                  >
                    <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <WhatsAppIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">WhatsApp</p>
                      <p className="text-foreground">{WHATSAPP_DISPLAY}</p>
                    </div>
                  </a>

                  <div className="flex items-center gap-4 p-3 rounded-lg">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="text-foreground">El Obour, Qalyubia, Egypt</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div className="p-6 rounded-xl border-glow bg-card/50 backdrop-blur-sm">
                <h3 className="text-xl font-semibold font-mono mb-6">Connect With Me</h3>
                
                <div className="flex gap-4">
                  <a
                    href="https://github.com/abdallah-shehawey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-3 p-4 rounded-xl border border-primary/30 hover:bg-primary/10 hover:-translate-y-0.5 transition-[transform,background-color,border-color] duration-200 group"
                  >
                    <Github className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                    <span className="font-mono">GitHub</span>
                  </a>
                  <a
                    href="https://linkedin.com/in/abdallah-shehawey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-3 p-4 rounded-xl border border-primary/30 hover:bg-primary/10 hover:-translate-y-0.5 transition-[transform,background-color,border-color] duration-200 group"
                  >
                    <Linkedin className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                    <span className="font-mono">LinkedIn</span>
                  </a>
                </div>

                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex items-center justify-center gap-3 p-4 rounded-xl bg-primary text-primary-foreground font-semibold hover:glow-primary hover:-translate-y-0.5 active:translate-y-0 transition-[transform,background-color,box-shadow] duration-200 group"
                >
                  <WhatsAppIcon className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  <span className="font-mono">Chat on WhatsApp</span>
                </a>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              className="p-6 rounded-xl border-glow bg-card/50 backdrop-blur-sm"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={smooth(0.1)}
            >
              <h3 className="text-xl font-semibold font-mono mb-6">Send a Message</h3>
              
              {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <CheckCircle className="w-16 h-16 text-primary mb-4" />
                  <h4 className="text-xl font-semibold mb-2">Message Sent!</h4>
                  <p className="text-muted-foreground">
                    Thank you for reaching out. I'll get back to you as soon as possible.
                  </p>
                </div>
              ) : (
                <form className="space-y-4" onSubmit={handleSubmit}>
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
                  <div>
                    <label htmlFor="contact-name" className="block text-sm text-muted-foreground mb-2">Name</label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      aria-invalid={errors.name ? true : undefined}
                      value={formData.name}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-lg bg-secondary border ${
                        errors.name ? "border-destructive" : "border-border"
                      } focus:border-primary focus:outline-none transition-colors`}
                      placeholder="Your name"
                    />
                    {errors.name && (
                      <p className="text-destructive text-sm mt-1">{errors.name}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm text-muted-foreground mb-2">Email</label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      aria-invalid={errors.email ? true : undefined}
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-lg bg-secondary border ${
                        errors.email ? "border-destructive" : "border-border"
                      } focus:border-primary focus:outline-none transition-colors`}
                      placeholder="your@email.com"
                    />
                    {errors.email && (
                      <p className="text-destructive text-sm mt-1">{errors.email}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="block text-sm text-muted-foreground mb-2">Subject</label>
                    <input
                      id="contact-subject"
                      type="text"
                      name="subject"
                      autoComplete="off"
                      aria-invalid={errors.subject ? true : undefined}
                      value={formData.subject}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-lg bg-secondary border ${
                        errors.subject ? "border-destructive" : "border-border"
                      } focus:border-primary focus:outline-none transition-colors`}
                      placeholder="Subject"
                    />
                    {errors.subject && (
                      <p className="text-destructive text-sm mt-1">{errors.subject}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="block text-sm text-muted-foreground mb-2">Message</label>
                    <textarea
                      id="contact-message"
                      name="message"
                      aria-invalid={errors.message ? true : undefined}
                      rows={4}
                      value={formData.message}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-lg bg-secondary border ${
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
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:glow-primary hover:-translate-y-0.5 active:translate-y-0 transition-[transform,background-color,box-shadow,opacity] duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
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
