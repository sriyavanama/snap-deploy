import { Link, useLocation } from "react-router-dom";
import { UserButton, useUser, SignInButton, SignUpButton } from "@clerk/clerk-react";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import { Activity, Cloud, BarChart3, FileText, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function Navbar() {
  const { isSignedIn } = useUser();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("");

  const navItems = [
    { name: "Home", url: "/home", icon: Zap },
    { name: "Pipeline", url: "/pipeline", icon: Activity },
    { name: "Monitoring", url: "/monitoring", icon: BarChart3 },
    { name: "Costs", url: "/costs", icon: Cloud },
    { name: "Logs", url: "/logs", icon: FileText },
  ];

  useEffect(() => {
    // Set active tab based on current route
    const currentPath = location.pathname;
    const activeItem = navItems.find(item => item.url === currentPath);
    if (activeItem) {
      setActiveTab(activeItem.name);
    } else if (navItems.length > 0) {
      setActiveTab(navItems[0].name);
    }
  }, [location.pathname]);

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto flex h-16 items-center justify-center px-4 sm:px-6">
        {isSignedIn ? (
          <div className="flex items-center gap-1 sm:gap-2 bg-background/80 border border-border backdrop-blur-lg py-1 px-1 sm:px-2 rounded-full shadow-sm overflow-x-auto">
            <Link
              to="/home"
              onClick={() => setActiveTab("Home")}
              className={cn(
                "relative cursor-pointer text-xs sm:text-sm font-semibold px-2 sm:px-4 py-2 rounded-full transition-all duration-200 ease-in-out whitespace-nowrap",
                "text-foreground/70 hover:text-primary hover:bg-muted/50"
              )}
            >
              <span className="flex items-center gap-1 sm:gap-2">
                <Activity size={16} strokeWidth={2} />
                <span className="hidden sm:inline">SnapDeploy</span>
                <span className="sm:hidden">Brand</span>
              </span>
            </Link>
            
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <Link
                  key={item.name}
                  to={item.url}
                  onClick={() => setActiveTab(item.name)}
                  className={cn(
                    "relative cursor-pointer text-xs sm:text-sm font-semibold px-2 sm:px-4 py-2 rounded-full transition-all duration-200 ease-in-out whitespace-nowrap",
                    "text-foreground/70 hover:text-primary hover:bg-muted/50",
                    isActive && "bg-muted text-primary shadow-sm"
                  )}
                >
                  <span className="flex items-center gap-1 sm:gap-2">
                    <Icon size={16} strokeWidth={2} />
                    <span className="hidden sm:inline">{item.name}</span>
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute inset-0 w-full bg-primary/5 rounded-full -z-10"
                      initial={false}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      }}
                    />
                  )}
                </Link>
              );
            })}
            
            <div className="px-1 sm:px-2">
              <ThemeToggle />
            </div>
            
            <div className="px-1 sm:px-2">
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2 bg-background/80 border border-border backdrop-blur-lg py-1 px-1 sm:px-2 rounded-full shadow-sm">
            <Link
              to="/"
              className={cn(
                "relative cursor-pointer text-xs sm:text-sm font-semibold px-2 sm:px-4 py-2 rounded-full transition-all duration-200 ease-in-out whitespace-nowrap",
                "text-foreground/70 hover:text-primary hover:bg-muted/50"
              )}
            >
              <span className="flex items-center gap-1 sm:gap-2">
                <Activity size={16} strokeWidth={2} />
                <span className="hidden sm:inline">SnapDeploy</span>
                <span className="sm:hidden">Brand</span>
              </span>
            </Link>
            
            <div className="px-1 sm:px-2">
              <ThemeToggle />
            </div>
            
            <div className="flex items-center gap-1 sm:gap-2">
              <SignInButton mode="modal">
                <Button variant="outline" size="sm" className="text-xs sm:text-sm px-2 sm:px-4 py-1 sm:py-2 rounded-full">
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button size="sm" className="text-xs sm:text-sm px-2 sm:px-4 py-1 sm:py-2 rounded-full">
                  Sign Up
                </Button>
              </SignUpButton>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
