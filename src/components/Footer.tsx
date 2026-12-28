import { Github, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { navItems } from "@/data/nav";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { EdgeConnector } from "@/components/CircuitArt";
import Logo from "@/components/Logo";
import { WHATSAPP_URL } from "@/data/contact";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="pb-12 bg-card/30">
      <EdgeConnector />
      <div className="page-container pt-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo & Copyright */}
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <Logo className="w-11 h-11 ring-1 ring-primary/20 rounded-xl" />
              <span className="text-xl font-bold font-mono text-gradient">Abdallah Shehawey</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              © {currentYear} Abdallah Shehawey. All rights reserved.
            </p>
          </div>

          {/* Quick nav */}
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2" aria-label="Footer">
            {navItems.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.to}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/abdallah-shehawey"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              <Github className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
            </a>
            <a
              href="https://linkedin.com/in/abdallah-shehawey"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              <Linkedin className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              <WhatsAppIcon className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
            </a>
            <a
              href="mailto:shehawey9@gmail.com"
              aria-label="Email"
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              <Mail className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
