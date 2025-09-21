import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";

// Pages
import HeroPage from "./pages/HeroPage";
import HomePage from "./pages/HomePage";
import PipelinePage from "./pages/PipelinePage";
import MonitoringPage from "./pages/MonitoringPage";
import CostsPage from "./pages/CostsPage";
import LogsPage from "./pages/LogsPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="devops-ui-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="min-h-screen bg-background">
            <Navbar />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HeroPage />} />
              <Route path="/sign-in/*" element={<SignInPage />} />
              <Route path="/sign-up/*" element={<SignUpPage />} />
              
              {/* Protected Routes */}
              <Route path="/home" element={
                <SignedIn>
                  <div className="pt-6 pb-6">
                    <HomePage />
                  </div>
                </SignedIn>
              } />
              <Route path="/pipeline" element={
                <SignedIn>
                  <div className="pt-6 pb-6">
                    <PipelinePage />
                  </div>
                </SignedIn>
              } />
              <Route path="/monitoring" element={
                <SignedIn>
                  <div className="pt-6 pb-6">
                    <MonitoringPage />
                  </div>
                </SignedIn>
              } />
              <Route path="/costs" element={
                <SignedIn>
                  <div className="pt-6 pb-6">
                    <CostsPage />
                  </div>
                </SignedIn>
              } />
              <Route path="/logs" element={
                <SignedIn>
                  <div className="pt-6 pb-6">
                    <LogsPage />
                  </div>
                </SignedIn>
              } />
              
              {/* Catch-all route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            
            {/* Redirect unauthenticated users to sign-in */}
            <SignedOut>
              <Routes>
                <Route path="/home" element={<RedirectToSignIn />} />
                <Route path="/pipeline" element={<RedirectToSignIn />} />
                <Route path="/monitoring" element={<RedirectToSignIn />} />
                <Route path="/costs" element={<RedirectToSignIn />} />
                <Route path="/logs" element={<RedirectToSignIn />} />
              </Routes>
            </SignedOut>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
