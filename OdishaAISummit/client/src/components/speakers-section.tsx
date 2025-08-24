import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { OptimizedText, OptimizedHeading } from "@/components/optimized-text";
import SpeakerModal from "./speaker-modal";
import type { Speaker } from "@shared/schema";

export default function SpeakersSection() {
  const [selectedSpeaker, setSelectedSpeaker] = useState<Speaker | null>(null);

  const { data: speakers = [], isLoading } = useQuery<Speaker[]>({
    queryKey: ["/api/speakers"],
  });

  if (isLoading) {
    return (
      <section id="speakers" className="py-12 sm:py-20 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-poppins font-bold mb-6">Speakers</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-slate-800 rounded-xl p-6 animate-pulse">
                  <div className="w-20 h-20 bg-slate-700 rounded-full mx-auto mb-4"></div>
                  <div className="h-4 bg-slate-700 rounded mb-2"></div>
                  <div className="h-3 bg-slate-700 rounded mb-2"></div>
                  <div className="h-6 bg-slate-700 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="speakers" className="py-12 sm:py-20 bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl sm:text-4xl md:text-5xl font-poppins font-bold mb-6"
          >
            Speakers
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {speakers.map((speaker, index) => (
            <motion.div
              key={speaker.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Card
                className="speaker-card bg-gradient-to-b from-slate-800 to-slate-700 border-slate-600 cursor-pointer hover:border-odisha-gold-500 transition-all duration-300"
                onClick={() => setSelectedSpeaker(speaker)}
                data-testid={`speaker-card-${speaker.id}`}
              >
                <CardContent className="p-4 sm:p-6 text-center">
                  <img
                    src={speaker.imageUrl}
                    alt={`${speaker.name} - ${speaker.title}`}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full mx-auto mb-3 sm:mb-4 object-cover"
                  />
                  <h3 className="font-semibold text-white mb-1 text-sm sm:text-base">{speaker.name}</h3>
                  <p className="text-xs sm:text-sm text-gray-400 mb-2">{speaker.title}</p>
                  <Badge
                    variant="secondary"
                    className="bg-odisha-gold-600 text-white hover:bg-odisha-gold-700 text-xs"
                  >
                    {speaker.company}
                  </Badge>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mt-12"
        >
    
        </motion.div>

        {/* Panel Highlight */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-20"
        >
          <Card className="bg-gradient-to-r from-odisha-green-900/50 to-slate-800/50 border-odisha-gold-500/20 backdrop-blur-md">
            <CardContent className="p-8 lg:p-12">
              <div className="text-center mb-8">
                <Badge variant="secondary" className="bg-odisha-gold-600 text-white mb-4">
                  KEYNOTE PANEL
                </Badge>
                <h2 className="text-3xl lg:text-4xl font-poppins font-bold mb-6">
                  AI for Sustainable Development: Indian Innovation
                </h2>
                <p className="text-lg text-gray-300 max-w-4xl mx-auto">
                  India is leading the charge in developing AI solutions for global challenges. This keynote panel brings together government leaders, tech innovators, and social entrepreneurs to discuss how artificial intelligence can drive sustainable development goals.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {selectedSpeaker && (
        <SpeakerModal
          speaker={selectedSpeaker}
          isOpen={!!selectedSpeaker}
          onClose={() => setSelectedSpeaker(null)}
        />
      )}
    </section>
  );
}
