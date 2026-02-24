import Hero from '@/components/Hero';
import GeneratorApp from '@/components/GeneratorApp';
import Testimonials from '@/components/Testimonials';
import Pricing from '@/components/Pricing';
import GenerationLimitBanner from '@/components/GenerationLimitBanner';
import AdminPanel from '@/components/AdminPanel';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 selection:bg-amber-500/30 selection:text-amber-200">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-slate-950 font-serif font-bold text-xl">
              R
            </div>
            <span className="font-serif font-medium text-lg tracking-tight">ResumeAI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#generator" className="hover:text-amber-500 transition-colors">Generator</a>
            <a href="#pricing" className="hover:text-amber-500 transition-colors">Pricing</a>
          </div>
          <a href="#pricing" className="text-sm font-medium bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors">
            Get Pro
          </a>
        </div>
      </nav>
      
      <div className="pt-16">
        <GenerationLimitBanner />
      </div>

      <Hero />
      <GeneratorApp />
      <Testimonials />
      <Pricing />

      {/* Footer */}
      <footer className="bg-slate-950 py-12 border-t border-slate-900 text-center text-slate-500 text-sm relative">
        <p>&copy; {new Date().getFullYear()} ResumeAI. All rights reserved.</p>
        <AdminPanel />
      </footer>
    </main>
  );
}
