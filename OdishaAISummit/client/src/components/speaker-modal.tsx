import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Linkedin, Twitter } from "lucide-react";
import type { Speaker } from "@shared/schema";

interface SpeakerModalProps {
  speaker: Speaker;
  isOpen: boolean;
  onClose: () => void;
}

export default function SpeakerModal({ speaker, isOpen, onClose }: SpeakerModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-slate-800 border-slate-600 text-white">
        <DialogHeader>
          <div className="flex items-start gap-6">
            <img
              src={speaker.imageUrl}
              alt={speaker.name}
              className="w-24 h-24 rounded-full object-cover"
            />
            <div className="flex-1">
              <DialogTitle className="text-2xl font-poppins font-bold text-white mb-2">
                {speaker.name}
              </DialogTitle>
              <DialogDescription className="text-odisha-gold-400 font-medium text-lg mb-2">
                {speaker.title}
              </DialogDescription>
              <Badge variant="secondary" className="bg-odisha-green-600 text-white">
                {speaker.company}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-6">
          <h4 className="text-lg font-semibold mb-3 text-odisha-gold-400">Biography</h4>
          <p className="text-gray-300 leading-relaxed mb-6">{speaker.bio}</p>

          {speaker.expertise && speaker.expertise.length > 0 && (
            <div className="mb-6">
              <h4 className="text-lg font-semibold mb-3 text-odisha-gold-400">Expertise</h4>
              <div className="flex flex-wrap gap-2">
                {speaker.expertise.map((skill, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="border-odisha-gold-500 text-odisha-gold-400"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {speaker.socialLinks && Object.keys(speaker.socialLinks).length > 0 && (
            <div>
              <h4 className="text-lg font-semibold mb-3 text-odisha-gold-400">Connect</h4>
              <div className="flex gap-3">
                {speaker.socialLinks.linkedin && (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="border-odisha-gold-500 text-odisha-gold-400 hover:bg-odisha-gold-500 hover:text-white"
                  >
                    <a
                      href={speaker.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`speaker-linkedin-${speaker.id}`}
                    >
                      <Linkedin className="w-4 h-4 mr-2" />
                      LinkedIn
                    </a>
                  </Button>
                )}
                {speaker.socialLinks.twitter && (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="border-odisha-gold-500 text-odisha-gold-400 hover:bg-odisha-gold-500 hover:text-white"
                  >
                    <a
                      href={speaker.socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`speaker-twitter-${speaker.id}`}
                    >
                      <Twitter className="w-4 h-4 mr-2" />
                      Twitter
                    </a>
                  </Button>
                )}
                {speaker.socialLinks.website && (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="border-odisha-gold-500 text-odisha-gold-400 hover:bg-odisha-gold-500 hover:text-white"
                  >
                    <a
                      href={speaker.socialLinks.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`speaker-website-${speaker.id}`}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Website
                    </a>
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
