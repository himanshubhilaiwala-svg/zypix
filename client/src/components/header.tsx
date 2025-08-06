import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="relative z-50 glassmorphism border-b border-white/10">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Camera className="text-electric-blue text-2xl" />
            <span className="text-2xl font-bold glow-text">Zypix</span>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" className="text-gray-300 hover:text-white">
              Login
            </Button>
            <Button className="bg-gradient-to-r from-electric-blue to-neon-purple hover:shadow-lg hover:shadow-electric-blue/25">
              Sign Up
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
