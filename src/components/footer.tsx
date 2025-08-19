import { Heart, Github, ExternalLink } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-white/95 backdrop-blur-md shadow-lg border-t border-border/50 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center shadow-lg">
                <Heart className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gradient">
                  Pokemon Explorer
                </h3>
                <p className="text-sm text-muted-foreground">
                  Discover the world of Pokemon
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Explore the vast world of Pokemon with our comprehensive database.
              Find your favorite Pokemon, discover new ones, and build your
              collection.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-foreground">
              Quick Links
            </h4>
            <div className="space-y-2">
              <Link
                href="/"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
              >
                All Pokemon
              </Link>
              <Link
                href="/?q=favorites"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
              >
                My Favorites
              </Link>
              <a
                href="https://pokeapi.co/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors duration-200 flex items-center"
              >
                PokeAPI <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </div>
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-foreground">Resources</h4>
            <div className="space-y-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors duration-200 flex items-center"
              >
                <Github className="h-4 w-4 mr-2" />
                Source Code
              </a>
              <a
                href="https://bulbapedia.bulbagarden.net/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors duration-200 flex items-center"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Bulbapedia
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-border/50">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-sm text-muted-foreground">
              © 2024 Pokemon Explorer. Not affiliated with Nintendo or The
              Pokemon Company.
            </p>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground">
                Made with <Heart className="inline h-4 w-4 text-destructive" />{" "}
                for Pokemon fans
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
