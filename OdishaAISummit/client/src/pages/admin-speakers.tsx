import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { Trash2, LogOut, User } from "lucide-react";
import { useLocation } from "wouter";
import type { Speaker } from "@shared/schema";

export default function AdminSpeakers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading, logout } = useAdminAuth();
  const [, setLocation] = useLocation();
  
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [expertise, setExpertise] = useState("");
  const [linkedIn, setLinkedIn] = useState("");
  const [twitter, setTwitter] = useState("");

  const { data: speakers = [], isLoading } = useQuery<Speaker[]>({
    queryKey: ["/api/speakers"],
  });

  // Check authentication
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/summit-admin-portal");
    }
  }, [authLoading, isAuthenticated, setLocation]);

  const createSpeakerMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/speakers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create speaker");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/speakers"] });
      toast({ title: "Speaker added successfully!" });
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to add speaker", variant: "destructive" });
    },
  });

  const deleteSpeakerMutation = useMutation({
    mutationFn: async (speakerId: string) => {
      const response = await fetch(`/api/speakers/${speakerId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete speaker");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/speakers"] });
      toast({ title: "Speaker removed successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to remove speaker", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setName("");
    setTitle("");
    setCompany("");
    setBio("");
    setImageUrl("");
    setExpertise("");
    setLinkedIn("");
    setTwitter("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !title || !company || !bio) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const expertiseArray = expertise.split(",").map(item => item.trim()).filter(item => item);
    const socialLinks: Record<string, string> = {};
    if (linkedIn) socialLinks.linkedin = linkedIn;
    if (twitter) socialLinks.twitter = twitter;

    const speakerData = {
      name,
      title,
      company,
      bio,
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
      expertise: expertiseArray,
      socialLinks
    };

    createSpeakerMutation.mutate(speakerData);
  };

  const handleLogout = () => {
    logout();
    setLocation("/summit-admin-portal");
    toast({ title: "Logged out successfully" });
  };

  const handleDeleteSpeaker = (speakerId: string, speakerName: string) => {
    if (confirm(`Are you sure you want to remove ${speakerName}?`)) {
      deleteSpeakerMutation.mutate(speakerId);
    }
  };

  if (authLoading) return <div className="p-6">Loading...</div>;
  if (!isAuthenticated) return null;
  if (isLoading) return <div className="p-6">Loading speakers...</div>;

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Speaker Management</h1>
          <p className="text-gray-600">Add and manage speakers for the Odisha AI Summit</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <User className="h-4 w-4" />
            <span>Admin</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Add Speaker Form */}
        <Card>
          <CardHeader>
            <CardTitle>Add New Speaker</CardTitle>
            <CardDescription>Fill in the speaker details below</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name *</label>
                <Input
                  data-testid="input-speaker-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter speaker name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <Input
                  data-testid="input-speaker-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Chief AI Officer"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Company *</label>
                <Input
                  data-testid="input-speaker-company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., Google, Microsoft"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Bio *</label>
                <textarea
                  data-testid="textarea-speaker-bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Brief description of the speaker's background and expertise"
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Photo URL</label>
                <Input
                  data-testid="input-speaker-image"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/photo.jpg (optional)"
                />
                <p className="text-xs text-gray-500 mt-1">Leave blank for default professional photo</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Expertise Areas</label>
                <Input
                  data-testid="input-expertise"
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                  placeholder="Machine Learning, AI, Data Science (comma separated)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">LinkedIn URL</label>
                <Input
                  data-testid="input-linkedin"
                  value={linkedIn}
                  onChange={(e) => setLinkedIn(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Twitter Handle</label>
                <Input
                  data-testid="input-twitter"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  placeholder="@username"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={createSpeakerMutation.isPending}
                data-testid="button-submit-speaker"
              >
                {createSpeakerMutation.isPending ? "Adding..." : "Add Speaker"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Current Speakers */}
        <Card>
          <CardHeader>
            <CardTitle>Current Speakers ({speakers.length})</CardTitle>
            <CardDescription>Speakers currently in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {speakers.map((speaker) => (
                <div key={speaker.id} className="border rounded p-4" data-testid={`speaker-card-${speaker.id}`}>
                  <div className="flex items-start gap-3">
                    {speaker.imageUrl && (
                      <img
                        src={speaker.imageUrl}
                        alt={speaker.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold" data-testid={`speaker-name-${speaker.id}`}>
                            {speaker.name}
                          </h3>
                          <p className="text-sm text-gray-600" data-testid={`speaker-title-${speaker.id}`}>
                            {speaker.title} at {speaker.company}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteSpeaker(speaker.id, speaker.name)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          data-testid={`button-delete-${speaker.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{speaker.bio}</p>
                      {speaker.expertise && speaker.expertise.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {speaker.expertise.map((skill, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}