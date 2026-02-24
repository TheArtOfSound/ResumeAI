'use client';

import { useEffect, useState } from 'react';
import { Sparkles, AlertCircle } from 'lucide-react';

export default function GenerationLimitBanner() {
  const [usage, setUsage] = useState<{ generationsToday: number; generationsLimit: number; isPro: boolean } | null>(null);

  useEffect(() => {
    fetch('/api/usage')
      .then((res) => res.json())
      .then((data) => setUsage(data))
      .catch((err) => console.error('Error fetching usage:', err));
  }, []);

  if (!usage || usage.isPro) return null;

  const remaining = usage.generationsLimit - usage.generationsToday;
  const isZero = remaining <= 0;
  const isOne = remaining === 1;

  let bgColor = 'bg-amber-500/10 border-amber-500/20 text-amber-500';
  let icon = <Sparkles className="w-4 h-4" />;
  
  if (isOne) {
    bgColor = 'bg-orange-500/10 border-orange-500/20 text-orange-500';
    icon = <AlertCircle className="w-4 h-4" />;
  } else if (isZero) {
    bgColor = 'bg-red-500/10 border-red-500/20 text-red-500';
    icon = <AlertCircle className="w-4 h-4" />;
  }

  return (
    <div className={`w-full py-3 px-4 border-b flex items-center justify-center gap-3 text-sm font-medium ${bgColor}`}>
      {icon}
      <span>
        {isZero 
          ? "You've used all your free generations today." 
          : `🎉 You have ${remaining} free generation${remaining === 1 ? '' : 's'} remaining today.`}
      </span>
      {isZero && (
        <a href="#pricing" className="ml-2 px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors">
          Upgrade to Pro
        </a>
      )}
    </div>
  );
}
