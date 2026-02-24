'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Check, Sparkles, Loader2 } from 'lucide-react';

export default function Pricing() {
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState({ proPrice: 9, freeGenerations: 3 });

  useEffect(() => {
    fetch('/api/settings/public')
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setSettings(data);
        }
      })
      .catch((err) => console.error('Error fetching settings:', err));
  }, []);

  const handleCheckout = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/stripe/checkout', { method: 'POST' });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else if (data.error) {
        console.error('Checkout error:', data.error);
        alert('Payment is currently unavailable. Please try again later.');
      }
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="pricing" className="py-24 bg-slate-900 border-t border-slate-800 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-7xl mx-auto pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-[128px] mix-blend-screen" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-serif font-medium text-white mb-4">Invest in Your Career</h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">Choose the plan that fits your job search needs.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-slate-950 border border-slate-800 rounded-3xl p-8 lg:p-10 flex flex-col"
          >
            <div className="mb-8">
              <h3 className="text-2xl font-serif font-medium text-white mb-2">Free</h3>
              <p className="text-slate-400">Perfect for trying out the generator.</p>
            </div>
            <div className="mb-8 flex items-baseline gap-2">
              <span className="text-5xl font-serif font-medium text-white">$0</span>
              <span className="text-slate-500">/ forever</span>
            </div>
            <ul className="space-y-4 mb-10 flex-grow">
              <li className="flex items-center gap-3 text-slate-300">
                <Check className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                <span>{settings.freeGenerations} Generations per day</span>
              </li>
              <li className="flex items-center gap-3 text-slate-300">
                <Check className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                <span>Basic ATS optimization</span>
              </li>
              <li className="flex items-center gap-3 text-slate-300">
                <Check className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                <span>Standard cover letter format</span>
              </li>
            </ul>
            <a
              href="#generator"
              className="w-full py-4 px-6 rounded-xl border border-slate-700 hover:bg-slate-800 text-white font-medium text-center transition-colors block"
            >
              Get Started Free
            </a>
          </motion.div>

          {/* Pro Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-gradient-to-b from-amber-500/10 to-slate-950 border border-amber-500/50 rounded-3xl p-8 lg:p-10 flex flex-col relative"
          >
            <div className="absolute top-0 right-8 -translate-y-1/2 bg-amber-500 text-slate-950 text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Most Popular
            </div>
            <div className="mb-8">
              <h3 className="text-2xl font-serif font-medium text-amber-500 mb-2">Pro</h3>
              <p className="text-slate-400">For serious job seekers applying to multiple roles.</p>
            </div>
            <div className="mb-8 flex items-baseline gap-2">
              <span className="text-5xl font-serif font-medium text-white">${settings.proPrice}</span>
              <span className="text-slate-500">/ month</span>
            </div>
            <ul className="space-y-4 mb-10 flex-grow">
              <li className="flex items-center gap-3 text-white">
                <Check className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <span>Unlimited Generations</span>
              </li>
              <li className="flex items-center gap-3 text-white">
                <Check className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <span>Advanced ATS keyword matching</span>
              </li>
              <li className="flex items-center gap-3 text-white">
                <Check className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <span>Highly tailored cover letters</span>
              </li>
              <li className="flex items-center gap-3 text-white">
                <Check className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <span>Priority generation speed</span>
              </li>
            </ul>
            <button
              onClick={handleCheckout}
              disabled={isLoading}
              className="w-full py-4 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium flex items-center justify-center gap-2 transition-colors shadow-[0_0_20px_rgba(245,158,11,0.3)] disabled:opacity-70"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Get Pro'}
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
