import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";
import type { ScheduleItem } from "@shared/schema";

export default function ScheduleSection() {
  // Schedule section is hidden for now - will be announced later
  return null;
  
  const { data: scheduleItems = [], isLoading } = useQuery<ScheduleItem[]>({
    queryKey: ["/api/schedule"],
  });

  const groupedSchedule = scheduleItems.reduce((acc, item) => {
    if (!acc[item.day]) {
      acc[item.day] = [];
    }
    acc[item.day].push(item);
    return acc;
  }, {} as Record<string, ScheduleItem[]>);

  const getTrackColor = (track: string) => {
    switch (track.toLowerCase()) {
      case "main":
        return "bg-odisha-gold-500";
      case "healthcare":
        return "bg-odisha-green-500";
      case "agriculture":
        return "bg-magic-purple-500";
      default:
        return "bg-slate-500";
    }
  };

  if (isLoading) {
    return (
      <section id="schedule" className="py-20 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-poppins font-bold mb-6">Event Schedule</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {[1, 2].map((day) => (
                <div key={day} className="bg-slate-800 rounded-xl p-8 animate-pulse">
                  <div className="h-8 bg-slate-700 rounded mb-6"></div>
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-20 bg-slate-700 rounded"></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="schedule" className="py-20 bg-slate-900">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-poppins font-bold mb-6"
          >
            Event Schedule
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-gray-300"
          >
            Two days of immersive AI learning and networking
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {Object.entries(groupedSchedule).map(([day, items], dayIndex) => (
            <motion.div
              key={day}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: dayIndex * 0.2 }}
            >
              <Card className="bg-gradient-to-b from-slate-800 to-slate-700 border-slate-600">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-odisha-gold-400 text-center">
                    {day} - December {20 + dayIndex}th
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {items.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      className={`border-l-4 ${getTrackColor(item.track)} pl-6`}
                      data-testid={`schedule-item-${item.id}`}
                    >
                      <div className="flex items-center gap-2 text-odisha-gold-400 font-semibold mb-1">
                        <Clock className="w-4 h-4" />
                        {item.startTime} - {item.endTime}
                      </div>
                      <h4 className="text-xl font-semibold text-white mb-2">{item.title}</h4>
                      <p className="text-gray-400 mb-3">{item.description}</p>
                      {item.speakers && item.speakers.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {item.speakers.map((speaker, speakerIndex) => (
                            <Badge
                              key={speakerIndex}
                              variant="outline"
                              className="border-odisha-gold-500 text-odisha-gold-400"
                            >
                              {speaker}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  ))}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-odisha-gold-500 mb-2">2 DAYS</div>
              <div className="text-gray-400">Immersive Experience</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-odisha-gold-500 mb-2">6 TRACKS</div>
              <div className="text-gray-400">Specialized Sessions</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-odisha-gold-500 mb-2">80+ SPEAKERS</div>
              <div className="text-gray-400">Industry Leaders</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
