import Link from "next/link";
import { Trophy, Heart, ExternalLink } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-forest-900 text-white/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-full bg-gold flex items-center justify-center">
                <Trophy className="w-5 h-5 text-forest-900" />
              </div>
              <span className="font-serif text-xl font-bold text-white">GolfCharity</span>
            </Link>
            <p className="text-sm leading-relaxed max-w-xs">
              Play golf, win prizes, and make a difference. Every subscription supports a charity of your choice.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="#" className="text-white/40 hover:text-gold transition-colors">
                <ExternalLink className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/40 hover:text-gold transition-colors">
                <ExternalLink className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/40 hover:text-gold transition-colors">
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-white font-semibold mb-4">Platform</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/charities" className="hover:text-white transition-colors">Charities</Link></li>
              <li><Link href="/draws" className="hover:text-white transition-colors">Monthly Draws</Link></li>
              <li><Link href="/subscribe" className="hover:text-white transition-colors">Subscribe</Link></li>
              <li><Link href="/auth/register" className="hover:text-white transition-colors">Sign Up</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Draw Rules</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} GolfCharity Platform. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-sm">
            <Heart className="w-4 h-4 text-red-400" />
            <span>Supporting charities worldwide</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
