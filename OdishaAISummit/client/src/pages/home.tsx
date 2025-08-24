import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import Footer from "@/components/footer";
import ParticleBackground from "@/components/particle-background";
import { lazy, Suspense } from "react";

// Lazy load heavy sections for better performance
const SpeakersSection = lazy(() => import("@/components/speakers-section"));
const ScheduleSection = lazy(() => import("@/components/schedule-section"));
const VenueSection = lazy(() => import("@/components/venue-section"));
const RegistrationSection = lazy(() => import("@/components/registration-section"));
const CulturalHeritageSection = lazy(() => import("@/components/cultural-heritage-section"));

// Section loading skeleton
const SectionSkeleton = () => (
  <div className="py-20 px-4">
    <div className="max-w-4xl mx-auto">
      <div className="h-8 bg-slate-700 rounded mb-6 animate-pulse"></div>
      <div className="h-4 bg-slate-700 rounded mb-4 animate-pulse"></div>
      <div className="h-4 bg-slate-700 rounded mb-8 animate-pulse w-3/4"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-40 bg-slate-700 rounded animate-pulse"></div>
        ))}
      </div>
    </div>
  </div>
);

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-900 text-white overflow-x-hidden">
      <ParticleBackground />
      <Navigation />
      <main>
        <HeroSection />
        <Suspense fallback={<SectionSkeleton />}>
          <SpeakersSection />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <ScheduleSection />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <VenueSection />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <RegistrationSection />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <CulturalHeritageSection />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
