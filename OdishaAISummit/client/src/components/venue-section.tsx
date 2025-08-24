import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Wifi, Users, Car, Camera, Utensils } from "lucide-react";

export default function VenueSection() {
  const eventFeatures = [
    {
      icon: <Users className="w-6 h-6" />,
      text: "World-class speakers and AI industry leaders",
    },
    {
      icon: <Camera className="w-6 h-6" />,
      text: "Interactive workshops and technical sessions",
    },
    {
      icon: <Wifi className="w-6 h-6" />,
      text: "Networking opportunities with AI professionals",
    },
    {
      icon: <Utensils className="w-6 h-6" />,
      text: "Traditional Odishan cultural experiences",
    },
    {
      icon: <Car className="w-6 h-6" />,
      text: "Easy accessibility within Bhubaneswar",
    },
  ];

  return (
    <section
      id="venue"
      className="py-12 sm:py-20 bg-gradient-to-b from-slate-800 to-slate-900"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl sm:text-4xl md:text-5xl font-poppins font-bold mb-6"
          >
            Venue
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-gray-300"
          >
            Experience AI innovation in the heart of Odisha
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="overflow-hidden border-slate-600">
              <CardContent className="p-0">
                <img
                  src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
                  alt="Modern conference venue with traditional Odisha architectural elements"
                  className="w-full h-auto rounded-lg shadow-2xl"
                />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h3 className="text-3xl font-poppins font-bold text-white mb-6">
              Bhubaneswar, Odisha
            </h3>
            <p className="text-lg text-gray-300 mb-6">
              Join us in Bhubaneswar, the culturally rich capital city of Odisha, 
              where ancient heritage meets modern innovation. Known as the "Temple 
              City of India" and a growing IT hub, Bhubaneswar provides the perfect 
              backdrop for exploring the future of AI. Venue details will be 
              announced soon. The event will feature:
            </p>

            <ul className="space-y-4 text-gray-300 mb-8">
              {eventFeatures.map((feature, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 * index }}
                  className="flex items-center gap-3"
                >
                  <div className="text-odisha-gold-500 flex-shrink-0">
                    {feature.icon}
                  </div>
                  {feature.text}
                </motion.li>
              ))}
            </ul>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Button
                onClick={() => window.open("https://www.google.com/search?q=Bhubaneswar+tourism+attractions", "_blank")}
                className="bg-odisha-green-600 hover:bg-odisha-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 inline-flex items-center gap-2"
                data-testid="button-explore-city"
              >
                <MapPin className="w-5 h-5" />
                Explore Bhubaneswar
              </Button>
            </motion.div>
          </motion.div>
        </div>

        {/* Venue Details */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-20"
        >
          <Card className="bg-gradient-to-r from-odisha-green-900/30 to-slate-800/30 border-odisha-gold-500/20 backdrop-blur-md">
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div>
                  <MapPin className="w-12 h-12 text-odisha-gold-500 mx-auto mb-4" />
                  <h4 className="text-xl font-semibold text-white mb-2">
                    Location
                  </h4>
                  <p className="text-gray-300">
                    Venue TBA
                    <br />
                    Bhubaneswar, Odisha
                  </p>
                </div>
                <div>
                  <Car className="w-12 h-12 text-odisha-gold-500 mx-auto mb-4" />
                  <h4 className="text-xl font-semibold text-white mb-2">
                    Transportation
                  </h4>
                  <p className="text-gray-300">
                    Well-connected via
                    <br />
                    Biju Patnaik Airport
                  </p>
                </div>
                <div>
                  <Users className="w-12 h-12 text-odisha-gold-500 mx-auto mb-4" />
                  <h4 className="text-xl font-semibold text-white mb-2">
                    Capacity
                  </h4>
                  <p className="text-gray-300">
                    Details to be
                    <br />
                    announced soon
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
