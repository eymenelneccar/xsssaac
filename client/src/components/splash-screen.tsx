import { useState, useEffect } from "react";
import { GraduationCap } from "lucide-react";

export default function SplashScreen() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center gradient-bg text-white" data-testid="splash-screen">
      <div className="text-center">
        <div className="mb-8">
          <GraduationCap className="w-16 h-16 mx-auto mb-4 animate-pulse-slow" />
          <h1 className="text-4xl font-bold mb-2">StudyAI Pro</h1>
          <p className="text-xl opacity-90">Advanced Study Helper with AI</p>
        </div>
        <div className="w-64 h-2 bg-white/20 rounded-full overflow-hidden mx-auto">
          <div 
            className="h-full progress-bar transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-4 text-sm opacity-75">Loading your study environment...</p>
      </div>
    </div>
  );
}
