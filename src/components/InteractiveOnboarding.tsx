import React, { useState } from "react";
import { 
  Sparkles, 
  ShieldCheck, 
  Compass, 
  ArrowRight, 
  Play, 
  CheckCircle, 
  Flame, 
  AlertCircle, 
  Mic, 
  Layers, 
  PlusCircle, 
  Trophy 
} from "lucide-react";

interface InteractiveOnboardingProps {
  userEmail: string;
  onComplete: (firstTaskTitle: string) => void;
  onSkip: () => void;
}

export default function InteractiveOnboarding({ userEmail, onComplete, onSkip }: InteractiveOnboardingProps) {
  const [step, setStep] = useState(1);
  const [firstTask, setFirstTask] = useState("");
  const [focusArea, setFocusArea] = useState("Academics & Study");

  const totalSteps = 4;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(prev => prev + 1);
    } else {
      onComplete(firstTask);
    }
  };

  const focusPresets = [
    "Academics & Study",
    "Software & Tech Dev",
    "Creative & Design",
    "Business & Finance",
    "Personal Routines & Habits"
  ];

  return (
    <div id="onboarding-root" className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-indigo-50/50 text-slate-800 flex flex-col justify-between p-6 md:p-12 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Top logo & progress indicators */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between relative z-10">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 text-white p-2 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <ShieldCheck className="w-5.5 h-5.5" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm tracking-tight text-slate-900 leading-none">
              Work On-Time <span className="text-[9px] bg-blue-500 text-white font-bold px-1 py-0.5 rounded ml-1">CO-PILOT</span>
            </h1>
            <p className="text-[9px] text-slate-500 tracking-wider font-semibold uppercase mt-0.5">Interactive Setup</p>
          </div>
        </div>

        {/* Progress Dots */}
        <div className="flex items-center space-x-2">
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <div 
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx + 1 === step 
                  ? "w-8 bg-blue-600" 
                  : idx + 1 < step 
                    ? "w-3 bg-blue-500" 
                    : "w-2 bg-slate-200"
              }`}
            />
          ))}
          <span className="text-[10px] text-slate-500 font-bold font-mono ml-2">Step {step}/{totalSteps}</span>
        </div>
      </div>

      {/* Main card space */}
      <div className="max-w-3xl mx-auto w-full flex-grow flex items-center justify-center my-6 relative z-10">
        <div className="bg-white/95 border border-slate-200/80 rounded-3xl p-6 md:p-8 w-full shadow-2xl backdrop-blur-md space-y-6">
          
          {step === 1 && (
            <div className="space-y-5 animate-slide-in">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full text-blue-600 text-[10px] font-bold">
                <Compass className="w-3.5 h-3.5" /> Guided Walkthrough
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-snug">
                  Welcome to Your Pristine, <br />
                  <span className="text-blue-600">Zero-Friction workspace!</span>
                </h2>
                <p className="text-xs text-slate-650 leading-relaxed font-normal">
                  You are registered successfully! Your account starts with a <span className="text-emerald-600 font-bold">clean slate</span>: all historic tasks, overdue flags, and stats are set to <span className="text-emerald-600 font-bold">exactly zero</span>.
                </p>
              </div>

              <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-3.5">
                <h4 className="text-xs font-bold text-slate-700">What is your primary focus here?</h4>
                <div className="flex flex-wrap gap-2.5">
                  {focusPresets.map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setFocusArea(preset)}
                      className={`px-3 py-2 text-xs rounded-xl border transition-all cursor-pointer font-bold ${
                        focusArea === preset 
                          ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/10" 
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500 border-t border-slate-100 pt-4">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                <span>Your configuration will automatically initialize customized coaching parameters.</span>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-slide-in">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-600 text-[10px] font-bold">
                <Mic className="w-3.5 h-3.5" /> Smart Interaction
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-black text-slate-900 leading-snug">
                  Meet <span className="text-indigo-600">Mexi Bot</span>
                </h2>
                <p className="text-xs text-slate-650 leading-relaxed">
                  Work On-Time has a custom-trained natural language interaction interface. You can speak or type to your personal companion at any moment.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-150 space-y-1.5 flex flex-col justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1 bg-indigo-50 rounded-lg text-indigo-600"><Compass className="w-4 h-4" /></span>
                    <h4 className="text-xs font-extrabold text-indigo-600">"Schedule Today"</h4>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                    The AI parses your pending task queue, computes friction ratios, and programs optimized agenda blocks automatically.
                  </p>
                </div>

                <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-150 space-y-1.5 flex flex-col justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1 bg-indigo-50 rounded-lg text-indigo-600"><PlusCircle className="w-4 h-4" /></span>
                    <h4 className="text-xs font-extrabold text-indigo-600">"Add urgent task"</h4>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                    You can voice-command additions with flexible deadlines, and see them immediately placed inside the calendar schedule list.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-indigo-50/40 rounded-xl border border-indigo-100/50 text-[11px] text-indigo-700 leading-normal flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="font-medium">
                  <strong>Pro Tip:</strong> Click the floating microphone bubble at the bottom right of your screen to dictate task creation at any point.
                </p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 animate-slide-in">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 border border-red-100 rounded-full text-red-600 text-[10px] font-bold">
                <Layers className="w-3.5 h-3.5" /> Overcoming Cognitive Friction
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-black text-slate-900 leading-snug">
                  Kill Procrastination in <span className="text-red-600">One Click</span>
                </h2>
                <p className="text-xs text-slate-655 leading-relaxed">
                  When a difficult deadline approaches, our minds experience cognitive friction based on underestimation or fear. We built a dedicated **Procrastination Breakdown Engine**.
                </p>
              </div>

              <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-150 space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-150">
                  <span className="text-[10px] uppercase font-black text-slate-500">Anti-procrastination Blueprint</span>
                  <span className="px-2 py-0.5 bg-red-50 border border-red-100 text-red-600 font-bold text-[9px] rounded-full">ACTIVE DEMO</span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="w-6 h-6 bg-blue-50 border border-blue-100 text-blue-600 text-center rounded-lg flex items-center justify-center font-bold text-[10px]">1</span>
                    <span className="text-slate-600 font-medium">Break complex tasks down to 10-minute micro actions.</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="w-6 h-6 bg-blue-50 border border-blue-100 text-blue-600 text-center rounded-lg flex items-center justify-center font-bold text-[10px]">2</span>
                    <span className="text-slate-600 font-medium">Connect dynamic internet learning guidelines to stay focused.</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="w-6 h-6 bg-blue-50 border border-blue-100 text-blue-600 text-center rounded-lg flex items-center justify-center font-bold text-[10px]">3</span>
                    <span className="text-slate-600 font-medium font-bold">Initialize checklists inside the "Today's Action Plan" view.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5 animate-slide-in">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-emerald-600 text-[10px] font-bold">
                <CheckCircle className="w-3.5 h-3.5" /> Initialize Workspace
              </div>

              <div className="space-y-1.5">
                <h2 className="text-2xl font-black text-slate-900 leading-snug">
                  Launch Your <span className="text-emerald-600">Clean Slate Workspace</span>
                </h2>
                <p className="text-xs text-slate-655 leading-normal font-normal">
                  Your statistics, goals, and daily checklists are ready. Input your very first safeguarded task to complete this guided overview and gain full dashboard access.
                </p>
              </div>

              <div className="space-y-4 p-4.5 bg-slate-50/80 rounded-2xl border border-slate-150">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500">First Task Description</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Set up target roadmap milestone or Revise lecture notes 1"
                    className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-emerald-500 rounded-xl focus:outline-none text-xs text-slate-800"
                    value={firstTask}
                    onChange={(e) => setFirstTask(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Scope Category</span>
                    <div className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 font-bold">
                      🎯 Personal Goal
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Workload Priority</span>
                    <div className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-amber-600 font-bold">
                      🔥 Immediate High
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed font-bold text-center italic">
                *Clicking below completes your guided path and schedules your first real task with exactly 0 legacy bloat.*
              </p>
            </div>
          )}

          {/* Controls button footer */}
          <div className="flex justify-between items-center border-t border-slate-100 pt-5 mt-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(prev => prev - 1)}
                className="px-5 py-2.5 text-xs text-slate-500 hover:text-slate-800 font-bold transition-all cursor-pointer"
              >
                Previous Section
              </button>
            ) : (
              <button
                type="button"
                onClick={onSkip}
                className="px-5 py-2.5 text-xs text-slate-400 hover:text-red-500 font-bold transition-all cursor-pointer"
              >
                Skip Tutorial
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              disabled={step === 4 && !firstTask.trim()}
              className={`px-6 py-3 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer ${
                step === 4 && !firstTask.trim()
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-600/10"
              }`}
            >
              <span>{step === totalSteps ? "Launch Sandbox & Mexi Bot 🛡️" : "Continue Guide"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Footer copyright section */}
      <div className="max-w-4xl mx-auto w-full text-center text-[10px] text-slate-400 mt-2 relative z-10">
        Work On-Time AI &copy; 2026. Custom guided instruction for new high-performing members.
      </div>
    </div>
  );
}
