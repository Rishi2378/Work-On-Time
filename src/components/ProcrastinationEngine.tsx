import React, { useState } from "react";
import { Sparkles, ShieldAlert, Heart, ArrowRight, Wand2, RefreshCw, Layers, ExternalLink } from "lucide-react";
import { Task } from "../types";

interface ProcrastinationEngineProps {
  tasks: Task[];
}

interface BreakdownResult {
  subactions: { stepNumber: number; title: string; durationMin: number }[];
  learningResources: { title: string; linkDescription: string; reason: string }[];
  quickStartPlan: string;
  motivationalTip: string;
}

export default function ProcrastinationEngine({ tasks }: ProcrastinationEngineProps) {
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [blockerType, setBlockerType] = useState("Too difficult");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<BreakdownResult | null>(null);

  const selectedTask = tasks.find(t => t.id === selectedTaskId);

  const handleDeconstruct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId) return;

    setIsLoading(true);

    try {
      const target = tasks.find(t => t.id === selectedTaskId);
      const response = await fetch("/api/ai/procrastinate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: target?.title || "Intimidating Task",
          blockerType,
          estimatedEffort: target?.estimatedEffort || 2
        })
      });

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const blockerOptions = [
    { value: "Too difficult", label: "This feels too hard/stressful" },
    { value: "Too large", label: "This is too big/overwhelming" },
    { value: "Not motivated", label: "I can't find the motivation" },
    { value: "Need help", label: "I'm stuck and need help" }
  ];

  return (
    <div id="anti-procrastination-panel" className="space-y-6 pb-12 animate-fade-in">
      
      {/* Header banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-yellow-500 fill-yellow-400" />
            Step-by-Step Task Simplifier
          </h2>
          <p className="text-xs text-slate-500">Break large, stressful tasks into small, easy steps that you can finish in 5-10 minutes.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Input setup */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl h-fit space-y-4">
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-300" /> Help Me Start a Task
          </h3>

          <form onSubmit={handleDeconstruct} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500">Which task are you putting off?</label>
              <select
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-1 focus:ring-blue-500 text-xs dark:text-white"
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                required
              >
                <option value="">-- Select a Task --</option>
                {tasks.filter(t => !t.completed).map(t => (
                  <option key={t.id} value={t.id}>{t.title} (Due: {t.deadline})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500">What is stopping you?</label>
              <div className="space-y-2">
                {blockerOptions.map((opt) => (
                  <label 
                    key={opt.value} 
                    className={`flex items-center space-x-2.5 p-2.5 border rounded-xl text-xs font-medium cursor-pointer transition-all ${
                      blockerType === opt.value 
                        ? "bg-blue-50 dark:bg-blue-950/20 border-blue-500/80 text-blue-700 dark:text-blue-400" 
                        : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-950"
                    }`}
                  >
                    <input
                      type="radio"
                      name="blocker"
                      value={opt.value}
                      checked={blockerType === opt.value}
                      onChange={() => setBlockerType(opt.value)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !selectedTaskId}
              className="w-full py-3.5 bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-slate-950 font-extrabold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Analyzing Task...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" /> Simplify This Task
                </>
              )}
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: Deconstructed steps */}
        <div className="lg:col-span-2 space-y-6">
          {isLoading && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4 animate-pulse">
              <RefreshCw className="w-12 h-12 text-blue-600 mx-auto animate-spin" />
              <h4 className="font-extrabold text-slate-900 dark:text-white font-display">Breaking Down Task</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">Creating simple, ultra-short steps so you can start working with absolute ease.</p>
            </div>
          )}

          {!isLoading && !result && (
            <div className="bg-gradient-to-br from-indigo-50/20 to-slate-100/40 dark:from-slate-950/20 dark:to-slate-900/40 border border-dashed border-slate-300 dark:border-slate-800 p-12 rounded-3xl text-center space-y-3">
              <ShieldAlert className="w-12 h-12 text-slate-400 mx-auto" />
              <h4 className="font-bold text-slate-800 dark:text-slate-200">Ready to Break Down Your Task</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">Choose a task you are putting off, tell us what's stopping you, and watch the AI simplify it into short active steps.</p>
            </div>
          )}

          {!isLoading && result && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6 animate-slide-in">
              
              {/* Highlight Target task */}
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-[10px] bg-red-50 text-red-700 dark:bg-red-950/30 px-2.5 py-0.5 rounded-full font-bold">Task Selected</span>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-1.5">{selectedTask?.title}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-slate-400 block uppercase tracking-wider">What's Blocking You</span>
                  <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-400">{blockerType}</span>
                </div>
              </div>

              {/* Quick Start Vector (The 5 Minute rule) */}
              <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-950/20 rounded-2xl space-y-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-emerald-600 fill-emerald-500" /> Easy 5-Minute Start
                </span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-relaxed font-display">
                  "{result.quickStartPlan}"
                </p>
              </div>

              {/* Cascading actions */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-500" /> Your Step-by-Step Action Plan
                </span>
                
                <div className="space-y-2.5">
                  {result.subactions.map((sub, index) => (
                    <div 
                      key={index} 
                      className="p-3.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100/50 dark:hover:bg-slate-800 rounded-2xl border border-transparent hover:border-slate-200/40 flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3.5">
                        <span className="w-6 h-6 bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 text-xs font-black rounded-lg flex items-center justify-center">
                          {sub.stepNumber}
                        </span>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {sub.title}
                        </p>
                      </div>

                      <span className="text-[10px] font-semibold text-slate-400">
                        {sub.durationMin} mins
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Resources */}
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Handy Helper Resources</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {result.learningResources.map((res, index) => (
                    <div key={index} className="p-3.5 bg-indigo-50/20 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
                      <h4 className="font-extrabold text-xs text-indigo-700 dark:text-indigo-400 flex items-center gap-1">
                        {res.title} <ExternalLink className="w-3 h-3" />
                      </h4>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">Link: {res.linkDescription}</p>
                      <p className="text-[10px] text-slate-400 leading-snug">{res.reason}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Motivational Advice line */}
              <div className="p-4 bg-yellow-50/30 border border-yellow-105 rounded-2xl italic text-xs text-yellow-800 dark:text-slate-300 leading-relaxed">
                "Friendly Coach Tip: {result.motivationalTip}"
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
