import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Wifi, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-primary/95 backdrop-blur-md border-b border-white/10">
      <div className="container px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <Wifi className="w-4 h-4 text-primary" />
            </div>
            <span className="font-semibold text-white">T&S Data</span>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm text-white/70 hover:text-white transition-colors">
              Home
            </Link>
            <Link to="/about" className="text-sm text-white/70 hover:text-white transition-colors">
              About
            </Link>
            <Link to="/pricing" className="text-sm text-white/70 hover:text-white transition-colors">
              Pricing
            </Link>
            <Link to="/support" className="text-sm text-white/70 hover:text-white transition-colors">
              Support
            </Link>
          </nav>
          
          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Button asChild variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10">
              <Link to="/signin">Sign In</Link>
            </Button>
            <Button asChild variant="premium" size="sm">
              <Link to="/signup">Get Started</Link>
            </Button>
          </div>
          
          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-white"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
        
        {/* Mobile menu */}
        <div className={cn(
          "md:hidden overflow-hidden transition-all duration-300",
          isOpen ? "max-h-64 pb-4" : "max-h-0"
        )}>
          <nav className="flex flex-col gap-2">
            <Link 
              to="/" 
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              Home
            </Link>
            <Link 
              to="/about" 
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              About
            </Link>
            <Link 
              to="/pricing" 
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              Pricing
            </Link>
            <div className="flex gap-2 mt-2 px-4">
              <Button asChild variant="hero-outline" size="sm" className="flex-1">
                <Link to="/signin" onClick={() => setIsOpen(false)}>Sign In</Link>
              </Button>
              <Button asChild variant="premium" size="sm" className="flex-1">
                <Link to="/signup" onClick={() => setIsOpen(false)}>Get Started</Link>
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
