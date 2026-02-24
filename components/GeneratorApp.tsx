'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Copy, CheckCircle2, ChevronRight, Sparkles, Briefcase, User, Star, FileText, Download } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function GeneratorApp() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    jobTitle: '',
    experience: '',
    skills: '',
    targetJob: '',
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<{ resume: string; coverLetter: string } | null>(null);
  const [copiedResume, setCopiedResume] = useState(false);
  const [copiedCoverLetter, setCopiedCoverLetter] = useState(false);
  
  const [usage, setUsage] = useState<{ generationsToday: number; generationsLimit: number; isPro: boolean } | null>(null);
  const [settings, setSettings] = useState({ proPrice: 9 });
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);

  useEffect(() => {
    fetchUsage();
    fetch('/api/settings/public')
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setSettings(data);
      })
      .catch((err) => console.error('Error fetching settings:', err));
  }, []);

  const fetchUsage = async () => {
    try {
      const res = await fetch('/api/usage');
      const data = await res.json();
      setUsage(data);
    } catch (error) {
      console.error('Error fetching usage:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleCheckout = async () => {
    setIsCheckoutLoading(true);
    try {
      const res = await fetch('/api/stripe/checkout', { method: 'POST' });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setIsCheckoutLoading(false);
    }
  };

  const generateContent = async () => {
    setIsGenerating(true);
    setStep(4); // Generating step
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.status === 429) {
        setShowLimitModal(true);
        setStep(3); // Go back to previous step
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate content');
      }
      
      setResult({
        resume: data.resumeSummary,
        coverLetter: data.coverLetter
      });
      
      // Update usage
      setUsage({
        generationsToday: data.generationsUsed,
        generationsLimit: data.generationsLimit,
        isPro: data.isPro
      });

      setStep(5); // Results step
      
      // Show toast
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      
    } catch (error) {
      console.error('Error generating content:', error);
      setResult({
        resume: 'An error occurred while generating your resume summary. Please try again.',
        coverLetter: 'An error occurred while generating your cover letter. Please try again.'
      });
      setStep(5);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, type: 'resume' | 'coverLetter') => {
    navigator.clipboard.writeText(text);
    if (type === 'resume') {
      setCopiedResume(true);
      setTimeout(() => setCopiedResume(false), 2000);
    } else {
      setCopiedCoverLetter(true);
      setTimeout(() => setCopiedCoverLetter(false), 2000);
    }
  };

  const downloadPDF = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-5xl mx-auto mt-12 mb-24 relative z-10" id="generator">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 font-medium"
          >
            <Sparkles className="w-4 h-4" />
            ✨ Your resume & cover letter are ready!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Limit Modal */}
      <AnimatePresence>
        {showLimitModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-serif font-medium text-white mb-2">Limit Reached</h3>
              <p className="text-slate-400 mb-8">
                You&apos;ve used all {usage?.generationsLimit} free generations today. Upgrade to Pro for unlimited generations and advanced features.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleCheckout}
                  disabled={isCheckoutLoading}
                  className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {isCheckoutLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : `Upgrade to Pro - $${settings.proPrice}/month`}
                </button>
                <button
                  onClick={() => setShowLimitModal(false)}
                  className="w-full py-3 px-4 text-slate-400 hover:text-white font-medium rounded-xl transition-colors"
                >
                  Maybe Later
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Usage Badge */}
      {usage && !usage.isPro && (
        <div className="flex justify-end mb-4">
          <div className="bg-slate-900 border border-slate-800 rounded-full px-4 py-2 flex items-center gap-3 text-sm">
            <span className="text-slate-400">
              <span className="text-white font-medium">{usage.generationsToday}</span>/{usage.generationsLimit} free generations used today
            </span>
            <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-500 rounded-full transition-all duration-500"
                style={{ width: `${(usage.generationsToday / usage.generationsLimit) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
        
        {/* Progress Bar */}
        <div className="h-1 w-full bg-slate-800">
          <motion.div 
            className="h-full bg-amber-500"
            initial={{ width: '0%' }}
            animate={{ width: `${(step / 5) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        <div className="p-8 md:p-12 min-h-[400px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-xl mx-auto w-full space-y-6"
              >
                <div className="text-center mb-8">
                  <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-serif font-medium text-white">Let&apos;s start with the basics</h2>
                  <p className="text-slate-400 mt-2">Tell us who you are and what you do.</p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Jane Doe"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                    />
                  </div>
                  <div>
                    <label htmlFor="jobTitle" className="block text-sm font-medium text-slate-300 mb-1">Current Job Title</label>
                    <input
                      id="jobTitle"
                      name="jobTitle"
                      type="text"
                      value={formData.jobTitle}
                      onChange={handleInputChange}
                      placeholder="Senior Product Designer"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    onClick={handleNext}
                    disabled={!formData.name || !formData.jobTitle}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium px-6 py-3 rounded-xl flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next Step <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-xl mx-auto w-full space-y-6"
              >
                <div className="text-center mb-8">
                  <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-serif font-medium text-white">Your Experience & Skills</h2>
                  <p className="text-slate-400 mt-2">What makes you stand out?</p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="experience" className="block text-sm font-medium text-slate-300 mb-1">Years of Experience</label>
                    <input
                      id="experience"
                      name="experience"
                      type="text"
                      value={formData.experience}
                      onChange={handleInputChange}
                      placeholder="e.g., 5 years"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                    />
                  </div>
                  <div>
                    <label htmlFor="skills" className="block text-sm font-medium text-slate-300 mb-1">Key Skills (comma-separated)</label>
                    <textarea
                      id="skills"
                      name="skills"
                      value={formData.skills}
                      onChange={handleInputChange}
                      placeholder="UI/UX, Prototyping, Figma, User Research..."
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    onClick={handleBack}
                    className="text-slate-400 hover:text-white font-medium px-6 py-3 rounded-xl transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={!formData.experience || !formData.skills}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium px-6 py-3 rounded-xl flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next Step <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-xl mx-auto w-full space-y-6"
              >
                <div className="text-center mb-8">
                  <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-serif font-medium text-white">The Target Role</h2>
                  <p className="text-slate-400 mt-2">What job are you applying for?</p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="targetJob" className="block text-sm font-medium text-slate-300 mb-1">Target Job Title / Description</label>
                    <textarea
                      id="targetJob"
                      name="targetJob"
                      value={formData.targetJob}
                      onChange={handleInputChange}
                      placeholder="e.g., Lead Product Designer at TechCorp"
                      rows={4}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    onClick={handleBack}
                    className="text-slate-400 hover:text-white font-medium px-6 py-3 rounded-xl transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={generateContent}
                    disabled={!formData.targetJob}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium px-6 py-3 rounded-xl flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Sparkles className="w-4 h-4" /> Generate Magic
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-xl mx-auto w-full flex flex-col items-center justify-center py-12"
              >
                <Loader2 className="w-12 h-12 text-amber-500 animate-spin mb-6" />
                <h2 className="text-2xl font-serif font-medium text-white mb-2">Crafting your professional story...</h2>
                <p className="text-slate-400 text-center">Our AI is analyzing your skills and tailoring them to your target role.</p>
              </motion.div>
            )}

            {step === 5 && result && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full"
              >
                <div className="text-center mb-10">
                  <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl font-serif font-medium text-white">Your Documents are Ready</h2>
                  <p className="text-slate-400 mt-2">Review, copy, and land that dream job.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6" id="printable-result">
                  {/* Resume Summary Card */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
                      <div className="flex items-center gap-2 text-amber-500">
                        <FileText className="w-5 h-5" />
                        <h3 className="font-medium text-white">Resume Summary</h3>
                      </div>
                      <button
                        onClick={() => copyToClipboard(result.resume, 'resume')}
                        className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-slate-800 no-print"
                        title="Copy to clipboard"
                      >
                        {copiedResume ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none flex-grow text-slate-300">
                      <ReactMarkdown>{result.resume}</ReactMarkdown>
                    </div>
                  </div>

                  {/* Cover Letter Card */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
                      <div className="flex items-center gap-2 text-amber-500">
                        <FileText className="w-5 h-5" />
                        <h3 className="font-medium text-white">Cover Letter</h3>
                      </div>
                      <button
                        onClick={() => copyToClipboard(result.coverLetter, 'coverLetter')}
                        className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-slate-800 no-print"
                        title="Copy to clipboard"
                      >
                        {copiedCoverLetter ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none flex-grow text-slate-300 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                      <ReactMarkdown>{result.coverLetter}</ReactMarkdown>
                    </div>
                  </div>
                </div>

                <div className="mt-10 flex justify-center gap-4 no-print">
                  <button
                    onClick={() => {
                      setStep(1);
                      setResult(null);
                    }}
                    className="text-slate-400 hover:text-white font-medium px-6 py-3 rounded-xl transition-colors border border-slate-800 hover:bg-slate-800"
                  >
                    Generate Another
                  </button>
                  <button
                    onClick={downloadPDF}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium px-6 py-3 rounded-xl flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4" /> Download as PDF
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
