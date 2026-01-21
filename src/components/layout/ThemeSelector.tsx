import { Monitor, Command, Zap, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";

export function ThemeSelector() {
  const [theme, setTheme] = useState<string>("oled");

  useEffect(() => {
    // Load saved theme
    const savedTheme = localStorage.getItem("theme") || "oled";
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const applyTheme = (newTheme: string) => {
    const body = document.body;
    body.classList.remove("theme-apple", "theme-midnight");
    
    if (newTheme === "apple") {
      body.classList.add("theme-apple");
    } else if (newTheme === "midnight") {
      body.classList.add("theme-midnight");
    }
    // oled/default has no class
    
    localStorage.setItem("theme", newTheme);
    setTheme(newTheme);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
          <Palette className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="glass min-w-[150px]">
        <DropdownMenuItem onClick={() => applyTheme("oled")} className="cursor-pointer">
          <Monitor className="mr-2 h-4 w-4" />
          <span>OLED (Default)</span>
          {theme === "oled" && <span className="ml-auto text-xs text-muted-foreground">Active</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => applyTheme("apple")} className="cursor-pointer">
          <Command className="mr-2 h-4 w-4" />
          <span>Apple Glass</span>
          {theme === "apple" && <span className="ml-auto text-xs text-muted-foreground">Active</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => applyTheme("midnight")} className="cursor-pointer">
          <Zap className="mr-2 h-4 w-4" />
          <span>Cyberpunk</span>
          {theme === "midnight" && <span className="ml-auto text-xs text-muted-foreground">Active</span>}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
