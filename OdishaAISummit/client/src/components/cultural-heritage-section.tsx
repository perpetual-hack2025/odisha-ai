import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";

export default function CulturalHeritageSection() {
  const heritageItems = [
    {
      title: "Ancient Wisdom",
      description: "Explore how traditional Odishan knowledge systems and computational thinking intersect with modern AI algorithms.",
      image: "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      alt: "Traditional Odisha temple architecture with intricate stone carvings",
    },
    {
      title: "Cultural Innovation",
      description: "Witness how AI is preserving and digitizing Odisha's rich cultural heritage, from classical dance to traditional arts.",
      image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      alt: "Indian classical dancer with flowing fabric representing cultural heritage preservation",
    },
    {
      title: "Future Vision",
      description: "Discover how Odisha is becoming a hub for AI innovation while preserving its unique cultural identity.",
      image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      alt: "Modern technology center with traditional architectural elements",
    },
  ];

  return (
    <section className="py-20 bg-slate-900">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-poppins font-bold mb-6"
          >
            Where{" "}
            <span className="text-odisha-gold-400">Heritage</span>{" "}
            Meets{" "}
            <span className="text-magic-purple-500">Innovation</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-gray-300"
          >
            Experience the rich cultural legacy of Odisha alongside cutting-edge AI technology
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {heritageItems.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
            >
              <Card className="bg-gradient-to-b from-slate-800 to-slate-700 border-slate-600 hover:border-odisha-gold-500 transition-all duration-300 overflow-hidden group">
                <CardContent className="p-0">
                  <div className="relative overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-2xl font-semibold text-white mb-4">{item.title}</h3>
                    <p className="text-gray-300 leading-relaxed">{item.description}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Additional Cultural Elements */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-20 text-center"
        >
          <Card className="bg-gradient-to-r from-odisha-green-900/30 to-odisha-gold-900/30 border-odisha-gold-500/20 backdrop-blur-md">
            <CardContent className="p-8">
              <h3 className="text-3xl font-poppins font-bold text-white mb-6">
                Experience Odisha's Digital Renaissance
              </h3>
              <p className="text-lg text-gray-300 max-w-4xl mx-auto">
                Join us in celebrating how traditional Odishan craftsmanship, architecture, and philosophy 
                inspire modern AI solutions. From the geometric precision of Konark's Sun Temple 
                to the rhythmic patterns of Odissi dance, discover how cultural heritage shapes 
                technological innovation.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
