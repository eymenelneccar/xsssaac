import { Link, useLocation } from "wouter";
import { 
  Home, 
  FileText, 
  BookOpen, 
  TrendingUp, 
  Bell, 
  Headphones, 
  Layers, 
  HelpCircle,
  GraduationCap,
  Crown
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home, current: true },
  { name: "My Files", href: "/files", icon: FileText, badge: "12" },
  { name: "PDF Reader", href: "/reader", icon: BookOpen },
  { name: "Progress", href: "/progress", icon: TrendingUp },
];

const studyTools = [
  { name: "Reminders", href: "/reminders", icon: Bell, badge: "3", badgeColor: "bg-red-100 text-red-600" },
  { name: "Audio Summaries", href: "/audio", icon: Headphones },
  { name: "Flashcards", href: "/flashcards", icon: Layers },
  { name: "Quizzes", href: "/quizzes", icon: HelpCircle },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white sidebar-shadow z-40" data-testid="sidebar">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <GraduationCap className="w-8 h-8 text-primary" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">StudyAI Pro</h2>
            <p className="text-sm text-gray-500">Study Smarter</p>
          </div>
        </div>
      </div>

      <nav className="mt-6">
        <div className="px-6 mb-4">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Main</h3>
        </div>
        
        {navigation.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link key={item.name} href={item.href}>
              <a
                className={cn(
                  "flex items-center px-6 py-3 text-sm font-medium transition-colors",
                  isActive
                    ? "nav-item active"
                    : "nav-item"
                )}
                data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="ml-3">{item.name}</span>
                {item.badge && (
                  <span className="ml-auto bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full">
                    {item.badge}
                  </span>
                )}
              </a>
            </Link>
          );
        })}

        <div className="px-6 mt-6 mb-4">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Study Tools</h3>
        </div>
        
        {studyTools.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link key={item.name} href={item.href}>
              <a
                className={cn(
                  "flex items-center px-6 py-3 text-sm font-medium transition-colors",
                  isActive
                    ? "nav-item active"
                    : "nav-item"
                )}
                data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="ml-3">{item.name}</span>
                {item.badge && (
                  <span className={cn(
                    "ml-auto text-xs px-2 py-1 rounded-full",
                    item.badgeColor || "bg-gray-200 text-gray-600"
                  )}>
                    {item.badge}
                  </span>
                )}
              </a>
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-gradient-to-r from-primary to-secondary rounded-lg p-4 text-white text-center">
          <Crown className="w-6 h-6 mx-auto mb-2" />
          <p className="text-sm font-medium">Pro Features</p>
          <p className="text-xs opacity-90">Unlimited AI interactions</p>
        </div>
      </div>
    </aside>
  );
}
