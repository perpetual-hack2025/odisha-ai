import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Chatbot } from "@/components/chatbot";
import CookieNotification from "@/components/cookie-notification";
import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";

// Lazy load pages for better performance
const Home = lazy(() => import("@/pages/home"));
const AdminLogin = lazy(() => import("@/pages/admin-login"));
const AdminSpeakers = lazy(() => import("@/pages/admin-speakers"));
const NotFound = lazy(() => import("@/pages/not-found"));

// Loading component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-slate-900">
    <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
  </div>
);

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/summit-admin-portal" component={AdminLogin} />
        <Route path="/admin/speakers" component={AdminSpeakers} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        <Chatbot />
        <CookieNotification />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
