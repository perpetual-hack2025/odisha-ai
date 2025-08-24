import { useMemo, useState, useRef, useEffect, memo } from "react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useCountdown } from "@/hooks/use-countdown";
import { OptimizedText, OptimizedHeading } from "@/components/optimized-text";
import { Brain, Flower2 } from "lucide-react";
import Logo from "@/components/logo";

// Lazy image component for better performance
const LazyImage = memo(({ src, alt, className }: { src: string; alt: string; className: string }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={imgRef} className={className}>
      {isInView && (
        <img
          src={src}
          alt={alt}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            isLoaded ? 'opacity-20' : 'opacity-0'
          }`}
          onLoad={() => setIsLoaded(true)}
          loading="lazy"
        />
      )}
    </div>
  );
});

LazyImage.displayName = 'LazyImage';

export default function HeroSection() {
  // Create target date for December 21, 2025 at 9:00 AM IST
  const targetDate = useMemo(() => {
    // Create date string for IST timezone (UTC+5:30)
    const istDateString = '2025-12-21T09:00:00+05:30';
    const date = new Date(istDateString);
    return date;
  }, []);
  const { days, hours, minutes, seconds } = useCountdown(targetDate);

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-gray-900"
    >
      {/* Odisha Cultural Heritage Background */}
      <LazyImage
        src="/images/odisha-heritage-banner.jpg"
        alt="Odisha cultural heritage - Konark Sun Temple, traditional boats, and Jagannath Temple"
        className="absolute inset-0"
      />
      {/* Floating Elements - Optimized with reduced motion support */}
      <motion.div
        className="absolute top-20 left-4 sm:left-20 hidden sm:block"
        animate={{ y: [0, -10, 0] }}
        transition={{ 
          duration: 8, 
          repeat: Infinity, 
          ease: "easeInOut",
          // Respect user's motion preference
          ...(window.matchMedia('(prefers-reduced-motion: reduce)').matches && { 
            animate: { y: 0 },
            transition: { duration: 0 }
          })
        }}
      >
        <Flower2 className="text-odisha-gold-400 h-6 w-6 sm:h-8 sm:w-8 opacity-30" />
      </motion.div>
      <motion.div
        className="absolute bottom-32 right-4 sm:right-20 hidden sm:block"
        animate={{ y: [0, -10, 0] }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 4,
          // Respect user's motion preference
          ...(window.matchMedia('(prefers-reduced-motion: reduce)').matches && { 
            animate: { y: 0 },
            transition: { duration: 0 }
          })
        }}
      >
        <Brain className="text-magic-purple-500 h-8 w-8 sm:h-10 sm:w-10 opacity-40" />
      </motion.div>
      <div className="relative z-10 text-center max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          {/* Featured Logo */}
          <div className="flex justify-center mb-6">
            <Logo 
              size="xl" 
              showText={false}
              animated={true}
              className="drop-shadow-2xl"
              data-testid="hero-logo"
            />
          </div>
          
          <OptimizedText
            element="p"
            size="text-base sm:text-lg"
            weight="bold"
            className="text-odisha-gold-400 mb-4 drop-shadow-lg"
          >
            BHUBANESWAR
          </OptimizedText>
          <div className="bg-black/50 backdrop-blur-sm rounded-lg px-4 py-3 sm:px-8 sm:py-4 max-w-max mx-auto mb-4 border border-white/20">
            <OptimizedText
              element="p"
              size="text-lg sm:text-xl"
              weight="semibold"
              className="text-white drop-shadow-lg"
              scalable={true}
            >
              December 21st + 22nd 2025
            </OptimizedText>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mb-6"
        >
          <OptimizedHeading
            level={1}
            className="leading-tight"
          >
            <span className="text-white">Odisha AI Summit</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-odisha-gold-400 to-odisha-gold-600">
              Shaping the Future of AI
            </span>
          </OptimizedHeading>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mb-8"
        >
          <OptimizedText
            element="p"
            size="text-base sm:text-lg"
            weight="light"
            className="text-gray-300 px-4"
            scalable={true}
          >
            Where Ancient Wisdom Meets Artificial Intelligence
          </OptimizedText>
        </motion.div>

        {/* Countdown Timer */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="bg-black/30 backdrop-blur-sm rounded-lg p-4 sm:p-6 max-w-md mx-auto border border-white/10 mt-6 mb-6"
        >
          <h3 className="text-base sm:text-lg font-semibold mb-4 text-odisha-gold-400">
            EVENT STARTS IN
          </h3>
          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            <div className="text-center">
              <div
                className="text-xl sm:text-2xl font-bold text-white"
                data-testid="countdown-days"
              >
                {days}
              </div>
              <div className="text-xs sm:text-sm text-gray-400">Days</div>
            </div>
            <div className="text-center">
              <div
                className="text-xl sm:text-2xl font-bold text-white"
                data-testid="countdown-hours"
              >
                {hours}
              </div>
              <div className="text-xs sm:text-sm text-gray-400">Hours</div>
            </div>
            <div className="text-center">
              <div
                className="text-xl sm:text-2xl font-bold text-white"
                data-testid="countdown-minutes"
              >
                {minutes}
              </div>
              <div className="text-xs sm:text-sm text-gray-400">Minutes</div>
            </div>
            <div className="text-center">
              <div
                className="text-xl sm:text-2xl font-bold text-white"
                data-testid="countdown-seconds"
              >
                {seconds}
              </div>
              <div className="text-xs sm:text-sm text-gray-400">Seconds</div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Time shown in your local timezone
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16 px-4"
        >
          <Button
            onClick={() => scrollToSection("#registration")}
            className="bg-gradient-to-r from-odisha-gold-600 to-odisha-gold-500 hover:from-odisha-gold-700 hover:to-odisha-gold-600 text-white px-6 py-3 sm:px-8 sm:py-4 rounded-lg font-semibold text-base sm:text-lg transition-all duration-300 hover:scale-105 hover:shadow-lg w-full sm:w-auto"
            data-testid="button-register-hero"
          >
            Register Now
          </Button>
          <Button
            variant="outline"
            onClick={() => scrollToSection("#speakers")}
            className="border-2 border-odisha-gold-500 text-odisha-gold-400 hover:bg-odisha-gold-500 hover:text-white px-6 py-3 sm:px-8 sm:py-4 rounded-lg font-semibold text-base sm:text-lg transition-all duration-300 hover:scale-105 w-full sm:w-auto"
            data-testid="button-view-speakers"
          >
            View Speakers
          </Button>
        </motion.div>
      </div>
      {/* Media Coverage */}
      <div className="absolute bottom-0 left-0 right-0 py-4 sm:py-8 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-400 mb-3 sm:mb-4 text-xs sm:text-sm font-medium">
            AS FEATURED IN
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-6 opacity-60 text-center">
            <span className="text-gray-500 font-semibold text-xs sm:text-sm whitespace-nowrap">
              The Times of India
            </span>
            <span className="text-gray-500 font-semibold text-xs sm:text-sm whitespace-nowrap">
              Economic Times
            </span>
            <span className="text-gray-500 font-semibold text-xs sm:text-sm whitespace-nowrap">
              Business Standard
            </span>
            <span className="text-gray-500 font-semibold text-xs sm:text-sm whitespace-nowrap">
              India Today
            </span>
            <span className="text-gray-500 font-semibold text-xs sm:text-sm whitespace-nowrap">
              NDTV
            </span>
            <span className="text-gray-500 font-semibold text-xs sm:text-sm whitespace-nowrap">
              TechCrunch
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
