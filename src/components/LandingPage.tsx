import React, { useState } from "react";
import { Sparkles, Shield, ChevronRight, Activity, Zap, Play, CheckCircle2, Menu, X, LogIn, Compass } from "lucide-react";

interface LandingPageProps {
  onStartAuth: () => void;
  onGuestLogin: () => void;
}

export default function LandingPage({ onStartAuth, onGuestLogin }: LandingPageProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div id="landing-root" className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-indigo-50/30 text-slate-900 transition-colors duration-500 flex flex-col justify-between relative overflow-hidden">
      {/* Dynamic Grid Background Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-40"></div>

      {/* Header element */}
      <header id="landing-header" className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between gap-4">
        <div id="brand-logo" className="flex items-center space-x-2 sm:space-x-3">
          <div className="bg-blue-600 text-white p-2 sm:p-2.5 rounded-2xl shadow-lg shadow-blue-500/20 flex items-center justify-center">
            <Shield className="w-5 h-5 sm:w-6 h-6" />
          </div>
          <div>
            <span className="font-bold text-base sm:text-xl tracking-tight text-slate-900 flex items-center gap-1 sm:gap-1.5 whitespace-nowrap">
              Work On-Time <span className="bg-blue-100 text-blue-600 text-[9px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full font-semibold">AI</span>
            </span>
            <p className="text-[8px] sm:text-[10px] text-slate-500 tracking-wider uppercase font-medium">Time Guardian Suite</p>
          </div>
        </div>

        {/* Desktop Header Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <button 
            onClick={onStartAuth}
            className="px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-950 transition-all cursor-pointer whitespace-nowrap"
          >
            Sign In
          </button>
          <button 
            id="btn-get-started-header"
            onClick={onGuestLogin}
            className="px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all shadow-sm cursor-pointer whitespace-nowrap"
          >
            Explore as Guest
          </button>
        </div>

        {/* Mobile menu trigger */}
        <div className="md:hidden">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 text-slate-700 hover:text-slate-950 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 shadow-sm cursor-pointer hover:bg-slate-50 transition-all"
            title="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Sliding Mobile Sidebar Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop overlay */}
          <div 
            onClick={() => setIsMobileMenuOpen(false)}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
          ></div>

          {/* Drawer container */}
          <div className="relative w-80 max-w-[85vw] h-full bg-white dark:bg-slate-900 shadow-2xl p-6 flex flex-col justify-between z-10 animate-slide-in-right border-l border-slate-100 dark:border-slate-800">
            <div className="space-y-6">
              {/* Header inside drawer */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center space-x-2">
                  <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                    <Shield className="w-4 h-4" />
                  </div>
                  <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white">
                    Work On-Time <span className="text-blue-600">AI</span>
                  </span>
                </div>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-950 dark:hover:text-white rounded-lg transition-all cursor-pointer"
                  title="Close navigation menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer actions */}
              <div className="space-y-3.5 pt-4">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Access Productivity Suit</p>
                
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onStartAuth();
                  }}
                  className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/10 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In / Create Account</span>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onGuestLogin();
                  }}
                  className="w-full px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>Explore as Guest</span>
                </button>
              </div>
            </div>

            {/* Footer inside drawer */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
              <p className="text-[10px] text-slate-400 italic text-center">
                Guard your cognitive rhythm & finish what matters.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main hero showcase */}
      <main id="landing-main" className="relative z-10 flex-grow w-full max-w-4xl mx-auto px-4 sm:px-6 py-16 lg:py-24 flex flex-col items-center justify-center text-center">
        
        {/* Centered: Rich Copy & Hero Core */}
        <div id="hero-details" className="w-full space-y-6 sm:space-y-8 flex flex-col items-center justify-center">
          <div className="inline-flex items-center space-x-2 bg-blue-50 border border-blue-100 text-blue-700 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-semibold shadow-sm">
            <Sparkles className="w-3 h-3 sm:w-3.5 h-3.5" />
            <span>Powered by Gemini & Proactive Time Coaching</span>
          </div>

          <h1 id="hero-headline" className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.15] sm:leading-[1.1] text-center">
            Stop Missing Deadlines. <br />
            <span className="text-blue-600 bg-clip-text">Start Finishing What Matters.</span>
          </h1>

          <p id="hero-subheadline" className="text-sm sm:text-lg text-slate-600 leading-relaxed font-normal max-w-2xl text-center">
            An intelligent AI productivity companion that plans, prioritizes, and active-coaches you to complete tough projects, assignments, and goals before milestones slip away.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto items-center justify-center">
            <button 
              onClick={onStartAuth}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-2xl shadow-lg shadow-blue-500/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer text-sm sm:text-base group"
            >
              Get Started Free 
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={onGuestLogin}
              className="px-6 py-4 bg-white hover:bg-slate-50 text-slate-800 font-bold border border-slate-200 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
            >
              <Play className="w-4 h-4 text-blue-600 fill-blue-600" />
              Try Guest Demo
            </button>
          </div>

          {/* Bento Value indicators */}
          <div id="bento-values" className="grid grid-cols-3 gap-3 sm:gap-8 pt-8 border-t border-slate-200/60 w-full max-w-md mx-auto">
            <div className="space-y-1 text-center">
              <h4 className="text-xl sm:text-2xl font-bold text-slate-900">82%</h4>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium leading-tight">Procrastination Reduction</p>
            </div>
            <div className="space-y-1 text-center">
              <h4 className="text-xl sm:text-2xl font-bold text-slate-900">10x</h4>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium leading-tight">Higher Goal Clarity</p>
            </div>
            <div className="space-y-1 text-center">
              <h4 className="text-xl sm:text-2xl font-bold text-slate-900">Zero</h4>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium leading-tight">Passive Reminder Fatigue</p>
            </div>
          </div>
        </div>

      </main>

      {/* Dynamic Product Showcase Gallery */}
      <section className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-200/60 dark:border-slate-800/40">
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-3 py-1 rounded-full">Explore App Highlights</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Designed to Shield Your Time & Focus
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            A premium full-suite system that adapts to your work rhythm, intercepts procrastination, and maintains accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between hover:shadow-md dark:hover:border-slate-700 transition-all">
            <div className="space-y-3">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950 relative border border-slate-100 dark:border-slate-800">
                <img 
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80" 
                  alt="AI Analytical Dashboard" 
                  className="object-cover w-full h-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Task Risk Dashboard</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Visualizes dynamic milestone risk, calculating predicted slips before they can manifest.
              </p>
            </div>
            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-4 flex items-center gap-1">Analytical Center</span>
          </div>

          {/* Card 2 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between hover:shadow-md dark:hover:border-slate-700 transition-all">
            <div className="space-y-3">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950 relative border border-slate-100 dark:border-slate-800">
                <img 
                  src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80" 
                  alt="Intelligent Planning Engine" 
                  className="object-cover w-full h-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">AI Goal Roadmapping</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Breaks massive abstract projects into manageable daily step-by-step tracks.
              </p>
            </div>
            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-4 flex items-center gap-1">Intelligent Planner</span>
          </div>

          {/* Card 3 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between hover:shadow-md dark:hover:border-slate-700 transition-all">
            <div className="space-y-3">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950 relative border border-slate-100 dark:border-slate-800">
                <img 
                  src="https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=800&q=80" 
                  alt="Daily Consistency Tracker" 
                  className="object-cover w-full h-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Consistency Habits</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Builds unshakeable momentum with daily active logging and custom streaks tracking.
              </p>
            </div>
            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-4 flex items-center gap-1">Momentum Builder</span>
          </div>

          {/* Card 4 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between hover:shadow-md dark:hover:border-slate-700 transition-all">
            <div className="space-y-3">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950 relative border border-slate-100 dark:border-slate-800">
                <img 
                  src="https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=800&q=80" 
                  alt="Voice AI Coaching Assistant" 
                  className="object-cover w-full h-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Interactive Voice Companion</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Speaks directly with you, offering supportive accountability when procrastination spikes.
              </p>
            </div>
            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-4 flex items-center gap-1">Accountability Assistant</span>
          </div>
        </div>
      </section>

      <footer id="landing-footer" className="relative z-10 w-full text-center py-6 border-t border-slate-200/40 text-xs text-slate-400">
        &copy; 2026 Work On-Time AI | Crafted for high performers under cognitive friction.
      </footer>
    </div>
  );
}
