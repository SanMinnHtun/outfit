import Link from 'next/link';
import { brands } from '@/data/brands-meta';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold to-gold-dark flex items-center justify-center">
                <span className="text-sm font-bold text-background">F</span>
              </div>
              <span className="text-lg font-bold text-text-primary tracking-tight">
                Fit<span className="text-gold">MM</span>
              </span>
            </div>
            <p className="text-text-muted text-sm max-w-md leading-relaxed">
              Discover your perfect fit with AI-powered virtual try-on. Supporting Myanmar&apos;s local fashion brands with cutting-edge technology.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-text-primary font-semibold text-sm mb-4 uppercase tracking-wider">Explore</h4>
            <ul className="space-y-2">
              <li><Link href="/" className="text-text-muted hover:text-gold text-sm transition-colors">Home</Link></li>
              <li><Link href="/input" className="text-text-muted hover:text-gold text-sm transition-colors">Virtual Try-On</Link></li>
              <li><Link href="/results" className="text-text-muted hover:text-gold text-sm transition-colors">Recommendations</Link></li>
            </ul>
          </div>

          {/* Brands */}
          <div>
            <h4 className="text-text-primary font-semibold text-sm mb-4 uppercase tracking-wider">Our Brands</h4>
            <ul className="space-y-2">
              {brands.slice(0, 4).map((brand) => (
                <li key={brand.id}>
                  <span className="text-text-muted text-sm">{brand.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-text-muted text-xs">
            © 2025 FitMM. Built for Myanmar&apos;s fashion future.
          </p>
          <p className="text-text-muted text-xs">
            Made with ✨ for Hackathon
          </p>
        </div>
      </div>
    </footer>
  );
}
