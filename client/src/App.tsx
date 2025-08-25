import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import SplashScreen from "./components/splash-screen";
import Sidebar from "./components/sidebar";
import Header from "./components/header";
import Dashboard from "./pages/dashboard";
import Files from "./pages/files";
import PDFReader from "./pages/pdf-reader";
import Progress from "./pages/progress";
import Reminders from "./pages/reminders";
import AudioSummaries from "./pages/audio-summaries";
import Flashcards from "./pages/flashcards";
import Quizzes from "./pages/quizzes";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/files" component={Files} />
      <Route path="/reader/:fileId?" component={PDFReader} />
      <Route path="/progress" component={Progress} />
      <Route path="/reminders" component={Reminders} />
      <Route path="/audio" component={AudioSummaries} />
      <Route path="/flashcards" component={Flashcards} />
      <Route path="/quizzes" component={Quizzes} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time for splash screen
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <div className="min-h-screen bg-gray-50 flex" data-testid="main-app">
          <Sidebar />
          <div className="flex-1 ml-64">
            <Header />
            <main className="p-6">
              <Router />
            </main>
          </div>
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
