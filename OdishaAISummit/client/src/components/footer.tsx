import { Bot, Mail, MapPin, Phone, Calendar } from "lucide-react";
import Logo from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertNewsletterSchema } from "@shared/schema";

export default function Footer() {
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const subscriptionMutation = useMutation({
    mutationFn: async (email: string) => {
      const validatedData = insertNewsletterSchema.parse({ email });
      const res = await apiRequest("POST", "/api/newsletter/subscribe", validatedData);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "You've been subscribed to our newsletter.",
      });
      setEmail("");
    },
    onError: (error: any) => {
      const message = error.message?.includes("409") 
        ? "You're already subscribed to our newsletter!"
        : "Failed to subscribe. Please try again.";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    },
  });

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      subscriptionMutation.mutate(email);
    }
  };

  const socialLinks = [
    { icon: "fab fa-twitter", href: "#", label: "Twitter" },
    { icon: "fab fa-linkedin", href: "#", label: "LinkedIn" },
    { icon: "fab fa-instagram", href: "#", label: "Instagram" },
    { icon: "fab fa-youtube", href: "#", label: "YouTube" },
  ];

  const quickLinks = [
    { href: "#speakers", label: "Speakers" },
    { href: "#venue", label: "Venue" },
    { href: "#registration", label: "Registration" },
  ];

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-slate-900 border-t border-slate-700 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          {/* Brand */}
          <div className="col-span-1 sm:col-span-2 md:col-span-1">
            <div className="flex items-center mb-4">
              <Bot className="text-odisha-gold-500 h-6 w-6 sm:h-8 sm:w-8 mr-2" />
              <span className="font-poppins font-bold text-lg sm:text-xl text-white">
                Odisha AI Summit
              </span>
            </div>
            <p className="text-gray-400 mb-4 text-sm sm:text-base">
              Bridging ancient wisdom with artificial intelligence for a better tomorrow.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.href}
                  className="text-odisha-gold-400 hover:text-odisha-gold-300 transition-colors text-lg sm:text-xl"
                  aria-label={link.label}
                  data-testid={`social-link-${link.label.toLowerCase()}`}
                >
                  <i className={link.icon}></i>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Quick Links</h4>
            <ul className="space-y-2 text-gray-400 text-sm sm:text-base">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={() => scrollToSection(link.href)}
                    className="hover:text-odisha-gold-400 transition-colors text-left"
                    data-testid={`footer-link-${link.label.toLowerCase()}`}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Event Info */}
          <div>
            <h4 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Event Info</h4>
            <ul className="space-y-2 text-gray-400 text-sm sm:text-base">
              <li className="flex items-center gap-2">
                <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-odisha-gold-500 flex-shrink-0" />
                <span>December 21-22, 2025</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-odisha-gold-500 flex-shrink-0" />
                <span>Bhubaneswar, Odisha</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="col-span-1 sm:col-span-2 md:col-span-1">
            <h4 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Newsletter</h4>
            <p className="text-gray-400 mb-3 sm:mb-4 text-sm sm:text-base">
              Stay updated with the latest AI innovations and summit news.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
              <Input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-slate-700 border-slate-600 text-white placeholder-gray-400 focus:border-odisha-gold-500 text-sm sm:text-base"
                data-testid="input-newsletter-email"
                disabled={subscriptionMutation.isPending}
                required
              />
              <Button
                type="submit"
                disabled={subscriptionMutation.isPending}
                className="bg-odisha-gold-600 hover:bg-odisha-gold-700 text-white disabled:opacity-50 w-full sm:w-auto"
                data-testid="button-newsletter-subscribe"
              >
                {subscriptionMutation.isPending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2 sm:mr-0" />
                    <span className="sm:hidden">Subscribe</span>
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>

        <div className="border-t border-slate-700 mt-6 sm:mt-8 pt-6 sm:pt-8 text-center text-gray-400">
          <p className="text-xs sm:text-sm">
            &copy; 2025 Odisha AI Summit. All rights reserved. Organized with love for technology and heritage.
          </p>
        </div>
      </div>
    </footer>
  );
}
