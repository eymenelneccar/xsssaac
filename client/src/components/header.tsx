import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

const pageTitles = {
  "/": { title: "Dashboard", subtitle: "Overview of your study progress and recent activities" },
  "/files": { title: "My Files", subtitle: "Manage and organize your study materials" },
  "/reader": { title: "PDF Reader", subtitle: "Read and interact with your documents using AI" },
  "/progress": { title: "Progress Tracking", subtitle: "Monitor your learning progress and achievements" },
  "/reminders": { title: "Study Reminders", subtitle: "Schedule and manage your review sessions" },
  "/audio": { title: "Audio Summaries", subtitle: "AI-generated audio summaries of your materials" },
  "/flashcards": { title: "Flashcards", subtitle: "Practice with AI-generated flashcard sets" },
  "/quizzes": { title: "Practice Quizzes", subtitle: "Test your knowledge with adaptive quizzes" },
};

export default function Header() {
  const [location] = useLocation();
  const currentPage = pageTitles[location as keyof typeof pageTitles] || pageTitles["/"];

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900" data-testid="page-title">
            {currentPage.title}
          </h1>
          <p className="text-gray-600" data-testid="page-subtitle">
            {currentPage.subtitle}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" className="relative" data-testid="notifications-button">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              3
            </span>
          </Button>
          
          <div className="h-6 w-px bg-gray-300" />
          
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">Ahmed Hassan</p>
              <p className="text-xs text-gray-500">Pro Member</p>
            </div>
            <img 
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=200&h=200" 
              alt="User Avatar" 
              className="w-10 h-10 rounded-full object-cover"
              data-testid="user-avatar"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
