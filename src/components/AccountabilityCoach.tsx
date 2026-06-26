import React, { useState } from "react";
import { Sparkles, Trophy, Shuffle, Compass, ShieldCheck, Flame, RefreshCw, Star } from "lucide-react";
import { Task } from "../types";

interface AccountabilityCoachProps {
  tasks: Task[];
  userRank?: string;
  userTitle?: string;
}

interface CoachReport {
  performanceSummary: string;
  improvementSuggestions: string[];
  recoveryStrategy: string;
  recommendedActionNext: string;
}

export default function AccountabilityCoach({ tasks, userRank = "Procrastination Padawan", userTitle = "Initiate of Time" }: AccountabilityCoachProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<CoachReport | null>(null);

  const planned = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const missed = tasks.filter(t => !t.completed).length; // simple proxy

  const handleConsultCoach = async () => {
    setIsLoading(true);

    const tasksBrief = tasks.map(t => `${t.title} [Status: ${t.completed ? 'Done' : 'Pending'}]`).join(", ");

    try {
      const response = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planned,
          completed,
          missed,
          tasksList: tasksBrief || "No tasks programmed yet",
          userRank,
          userTitle
        })
      });

      const data = await response.json();
      setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="coach-panel" className="space-y-6 pb-12 animate-fade-in">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-indigo-600" />
            Mexi Bot (AI Coach)
          </h2>
          <p className="text-xs text-slate-500">Get custom suggestions, progress check-ins, and helpful tips to finish your work easily.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Statistics block Left */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white pb-2 border-b">My Progress Overview</h3>
            
            <div className="bg-indigo-50/50 dark:bg-indigo-950/20 p-3.5 rounded-2xl border border-indigo-100/30 dark:border-indigo-950/30 space-y-1">
              <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">Your Arena Status</span>
              <p className="text-xs font-black text-slate-800 dark:text-indigo-300">{userRank}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 italic">"{userTitle}"</p>
            </div>

            <div className="space-y-3.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500">Planned Tasks</span>
                <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">{planned} Tasks</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500">Finished Tasks</span>
                <span className="text-xs font-bold font-mono text-emerald-600">{completed} Tasks</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500">Remaining Tasks</span>
                <span className="text-xs font-bold font-mono text-amber-500">{missed} Tasks</span>
              </div>
            </div>

            <button
              onClick={handleConsultCoach}
              disabled={isLoading}
              className="w-full mt-4 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/10 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Thinking...
                </>
              ) : (
                <>
                  <Star className="w-4 h-4 text-amber-300 fill-amber-300 animate-pulse" /> Ask Mexi Bot
                </>
              )}
            </button>
          </div>

          {/* Psychological profile trigger */}
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400">Your Work Habits</span>
            <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">Best Time to Work</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
              Based on your tasks, you get the most work done during the mornings. Try scheduling your harder tasks early in the day!
            </p>
          </div>
        </div>

        {/* Audit Report display right column */}
        <div className="lg:col-span-2">
          {isLoading && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center rounded-3xl space-y-4 animate-pulse">
              <RefreshCw className="w-12 h-12 text-indigo-600 mx-auto animate-spin" />
              <h4 className="font-extrabold text-slate-950 dark:text-white">Drafting Mexi Bot's Advice</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">Analyzing your checklist to build a personalized action plan to help you finish stress-free.</p>
            </div>
          )}

          {!isLoading && !report && (
            <div className="bg-indigo-50/20 dark:bg-slate-950/20 border border-dashed border-slate-300 dark:border-slate-800 p-12 rounded-3xl text-center space-y-3.5">
              <Compass className="w-12 h-12 text-indigo-400 mx-auto" />
              <h4 className="font-bold text-slate-800 dark:text-slate-200">No Advice Requested Yet</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">Click 'Ask Mexi Bot' above! The AI will look at your tasks and suggest friendly, helpful steps to stay on track.</p>
            </div>
          )}

          {!isLoading && report && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6 animate-slide-in">
              
              {/* Performance coaching summary */}
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-black tracking-widest text-indigo-700 dark:text-indigo-400">Mexi Bot's Summary</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  "{report.performanceSummary}"
                </p>
              </div>

              {/* Action Suggestion bullets */}
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[9px] uppercase font-black tracking-widest text-indigo-700 dark:text-indigo-400">Simple Tips to Try</span>
                <div className="space-y-2.5">
                  {report.improvementSuggestions.map((sug, index) => (
                    <div key={index} className="flex items-start space-x-3.5 p-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                      <span className="bg-indigo-50 dark:bg-indigo-950/40 p-1.5 rounded-lg flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs flex-shrink-0">
                        {index + 1}
                      </span>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                        {sug}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recovery strategies for missed parameters */}
              <div className="p-4 bg-red-50/50 dark:bg-red-950/10 border border-red-100 dark:border-red-950/20 rounded-2xl space-y-1">
                <span className="text-[9px] uppercase font-black text-red-600 dark:text-red-400 tracking-wider">Strategy to Catch Up</span>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                  {report.recoveryStrategy}
                </p>
              </div>

              {/* Next Immediate step indicator */}
              <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-950/20 rounded-2xl space-y-1">
                <span className="text-[9px] uppercase font-black text-emerald-700 dark:text-emerald-400 tracking-wider">Your Easiest Next Step</span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {report.recommendedActionNext}
                </p>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
