import React, { useState } from "react";
import { Sparkles, Calendar, TrendingUp, AlertTriangle, Play, CheckCircle, Flame, Clock, X, Target, Award, Edit2, Trash2, Plus, Check, RefreshCw, HelpCircle, ArrowRight, Crown, Zap, ShieldCheck, Trophy } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Task, Recommendation, RPGStats } from "../types";

interface DashboardProps {
  tasks: Task[];
  productivityScore: number;
  onPrioritize: (tId: string) => void;
  onComplete: (tId: string) => void;
  smartRecs: (string | Recommendation)[];
  onTriggerRec: (action: string, arg?: any) => void;
  onRefreshRecs?: () => Promise<void>;
  isLoadingRecs?: boolean;
  onRePrioritizeStack?: () => Promise<void>;
  isRePrioritizing?: boolean;
  priorityRationale?: string;
  rpgStats?: RPGStats;
  onGenerateTitle?: () => Promise<void>;
}

export default function Dashboard({
  tasks,
  productivityScore,
  onPrioritize,
  onComplete,
  smartRecs,
  onTriggerRec,
  onRefreshRecs,
  isLoadingRecs = false,
  onRePrioritizeStack,
  isRePrioritizing = false,
  priorityRationale = "",
  rpgStats,
  onGenerateTitle
}: DashboardProps) {
  const [showWelcome, setShowWelcome] = useState(true);

  // Daily Focus Goal State
  const [dailyFocus, setDailyFocus] = useState<{ text: string; completed: boolean }>(() => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const saved = window.localStorage.getItem("ontime_daily_focus");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === "object") {
            return {
              text: typeof parsed.text === "string" ? parsed.text : "",
              completed: !!parsed.completed
            };
          }
        }
      }
    } catch (e) {
      console.warn("localStorage is not accessible in this environment:", e);
    }
    return { text: "", completed: false };
  });
  const [focusInput, setFocusInput] = useState(dailyFocus?.text || "");
  const [isEditingFocus, setIsEditingFocus] = useState(!dailyFocus?.text);

  // Notification Toast State
  const [notification, setNotification] = useState<{
    id: string;
    message: string;
    type: "success" | "info" | "warning";
  } | null>(null);

  const showNotification = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now().toString();
    setNotification({ id, message, type });
    // Auto-dismiss after 4.5 seconds
    setTimeout(() => {
      setNotification(prev => prev?.id === id ? null : prev);
    }, 4500);
  };

  const saveFocus = (newFocus: { text: string; completed: boolean }) => {
    setDailyFocus(newFocus);
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem("ontime_daily_focus", JSON.stringify(newFocus));
      }
    } catch (e) {
      console.warn("Failed to write to localStorage:", e);
    }
  };

  const handleSetFocus = (text: string) => {
    if (!text.trim()) return;
    saveFocus({ text: text.trim(), completed: false });
    setFocusInput(text.trim());
    setIsEditingFocus(false);
    showNotification(`Daily Focus Set: "${text.trim()}" 🎯`, "info");
  };

  const handleToggleComplete = () => {
    const nextCompleted = !dailyFocus.completed;
    saveFocus({ ...dailyFocus, completed: nextCompleted });
    if (nextCompleted) {
      showNotification(`Focus Goal Achieved: "${dailyFocus.text}"! 🏆 Outstanding work!`, "success");
    } else {
      showNotification(`Daily Focus is active again: "${dailyFocus.text}"`, "info");
    }
  };

  const handleClearFocus = () => {
    const oldText = dailyFocus.text;
    saveFocus({ text: "", completed: false });
    setFocusInput("");
    setIsEditingFocus(true);
    if (oldText) {
      showNotification(`Cleared Daily Focus. Ready for your next target! 🌟`, "warning");
    }
  };

  const focusSuggestions = [
    "Finish High Priority Tasks 🚀",
    "Deep Work Session (2 Hours) 🧠",
    "Organize Workspace & Schedule 📅",
    "Clear Backlog & Inbox Zero 📥"
  ];

  // Compute basic stats
  const completedTasks = tasks.filter(t => t.completed);
  const pendingTasks = tasks.filter(t => !t.completed);

  // Categorize risks
  const highRiskTasks = pendingTasks.filter(t => (t.riskPercentage || 0) >= 70);
  const medRiskTasks = pendingTasks.filter(t => (t.riskPercentage || 0) >= 40 && (t.riskPercentage || 0) < 70);
  const lowRiskTasks = pendingTasks.filter(t => (t.riskPercentage || 0) < 40);

  // Urgent action plan (top completed / ordered)
  const actionPlanTasks = [...pendingTasks]
    .sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0))
    .slice(0, 3);

  return (
    <div id="dashboard-panel" className="space-y-8 pb-12 animate-fade-in relative">
      
      {/* Goal Notification Toast */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-full max-w-sm px-4">
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 120, damping: 14 }}
              className="pointer-events-auto flex items-center justify-between gap-3 p-4 bg-slate-950/95 dark:bg-slate-900/95 text-white rounded-2xl shadow-2xl border border-slate-800 backdrop-blur-md"
            >
              <div className="flex items-center gap-2.5">
                <div className={`p-1.5 rounded-lg flex items-center justify-center ${
                  notification.type === "success" 
                    ? "bg-green-500/20 text-green-400" 
                    : notification.type === "warning" 
                      ? "bg-red-500/20 text-red-400" 
                      : "bg-blue-500/20 text-blue-400"
                }`}>
                  <Target className="w-4.5 h-4.5 animate-pulse" />
                </div>
                <p className="text-xs font-semibold leading-relaxed">
                  {notification.message}
                </p>
              </div>
              <button 
                onClick={() => setNotification(null)}
                className="text-white/60 hover:text-white p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Daily Focus Goal Panel */}
      <div id="daily-focus-panel" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm transition-all duration-300">
        {isEditingFocus ? (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-600 animate-pulse" />
                  Set Your Daily Focus Goal
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  What is the single most important outcome you want to achieve today?
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSetFocus(focusInput);
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={focusInput}
                onChange={(e) => setFocusInput(e.target.value)}
                placeholder="e.g. Complete Design Pitch Deck, Fix Bug #104, Clean Email Inbox..."
                maxLength={80}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              <button
                type="submit"
                disabled={!focusInput.trim()}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 text-white font-medium rounded-xl text-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" /> Set Focus
              </button>
            </form>

            {/* Focus Suggestions */}
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Quick Suggestions:</span>
              <div className="flex flex-wrap gap-2">
                {focusSuggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setFocusInput(suggestion);
                      handleSetFocus(suggestion);
                    }}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-blue-50 dark:bg-slate-950 dark:hover:bg-blue-950/30 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium transition-all text-left cursor-pointer"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <button
                  onClick={handleToggleComplete}
                  className={`p-2.5 rounded-2xl border transition-all flex-shrink-0 cursor-pointer ${
                    dailyFocus.completed
                      ? "bg-green-100 border-green-200 text-green-600 dark:bg-green-950/30 dark:border-green-900/50 dark:text-green-400"
                      : "bg-slate-50 border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-slate-400 hover:text-blue-600 dark:bg-slate-950 dark:border-slate-800 dark:hover:border-slate-700"
                  }`}
                  title={dailyFocus.completed ? "Mark as Active" : "Mark as Completed"}
                >
                  {dailyFocus.completed ? (
                    <Check className="w-5 h-5 stroke-[3px]" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-700 hover:border-blue-500 transition-colors" />
                  )}
                </button>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      dailyFocus.completed
                        ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                        : "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400"
                    }`}>
                      {dailyFocus.completed ? "Achieved" : "Today's Target Focus"}
                    </span>
                    {dailyFocus.completed && (
                      <span className="text-xs text-amber-500 dark:text-amber-400 flex items-center gap-1 font-semibold animate-bounce">
                        <Award className="w-3.5 h-3.5" /> Fantastic Work!
                      </span>
                    )}
                  </div>
                  <h4 className={`text-base md:text-lg font-bold tracking-tight text-slate-900 dark:text-white transition-all ${
                    dailyFocus.completed ? "line-through text-slate-400 dark:text-slate-500" : ""
                  }`}>
                    {dailyFocus.text}
                  </h4>
                </div>
              </div>

              <div className="flex items-center gap-2 ml-14 md:ml-0">
                <button
                  onClick={() => setIsEditingFocus(true)}
                  className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl transition-all cursor-pointer"
                  title="Edit Focus"
                >
                  <Edit2 className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={handleClearFocus}
                  className="p-2 text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl transition-all cursor-pointer"
                  title="Delete Focus"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Premium Animated Progress Status Bar */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 animate-pulse text-blue-600 dark:text-blue-400" />
                  {dailyFocus.completed ? "Goal Fully Completed! 🎉" : "Daily Goal in Active Status"}
                </span>
                <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  {dailyFocus.completed ? "100% Completed" : "Active Focus Tracker (35%)"}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-50 dark:bg-slate-950 rounded-full p-0.5 border border-slate-200/60 dark:border-slate-800/80 relative overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: dailyFocus.completed ? "100%" : "35%" }}
                  transition={{ type: "spring", stiffness: 80, damping: 14 }}
                  className={`h-full rounded-full relative ${
                    dailyFocus.completed 
                      ? "bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 shadow-sm" 
                      : "bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"
                  }`}
                >
                  {/* Glowing line overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.25)_50%,transparent_100%)] bg-[length:200%_100%] animate-[shimmer_2.5s_infinite] pointer-events-none"></div>
                </motion.div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 1. Header Hero Panel */}
      {showWelcome && (
        <div id="dashboard-hero" className="relative p-6 md:p-8 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl text-white overflow-hidden shadow-xl shadow-blue-500/10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-2xl rounded-full pointer-events-none"></div>
          <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-indigo-500/20 blur-xl rounded-full pointer-events-none"></div>

          {/* Close Button */}
          <button
            id="btn-close-welcome"
            onClick={() => setShowWelcome(false)}
            className="absolute top-4 right-4 z-20 p-2 bg-white/10 hover:bg-white/20 active:bg-white/30 rounded-full text-white/80 hover:text-white transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/40"
            aria-label="Close welcome panel"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6 pr-8">
            <div className="space-y-2">
              <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-bold uppercase tracking-wider text-amber-300 inline-flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" /> My AI Work Helper
              </span>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-1">
                Welcome Back!
              </h1>
              <p className="text-sm text-indigo-100 max-w-xl">
                I am here to help you organize your tasks and find the easiest ways to get them done. Let's make today productive and stress-free!
              </p>
            </div>

            {/* Productivity score gauge */}
            <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                  <circle cx="32" cy="32" r="28" fill="transparent" stroke="rgba(255,255,255,0.15)" strokeWidth="6" />
                  <motion.circle 
                    cx="32" 
                    cy="32" 
                    r="28" 
                    fill="transparent" 
                    stroke="#34A853" 
                    strokeWidth="6" 
                    initial={{ strokeDashoffset: 2 * Math.PI * 28 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 28 * (1 - productivityScore / 100) }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    strokeDasharray={`${2 * Math.PI * 28}`}
                  />
                </svg>
                <span className="text-lg font-black text-white">{productivityScore}</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-indigo-100 uppercase tracking-wider">Productivity Score</p>
                <p className="text-lg font-black text-white">Very High</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Top row grid: Scoreboard & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Smart Recommendations Card */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 gap-2">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500 fill-amber-300" />
                Personalized Cognitive Insights
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Custom performance strategies backed by productivity science.</p>
            </div>
            
            {onRefreshRecs && (
              <button
                onClick={onRefreshRecs}
                disabled={isLoadingRecs}
                className="px-3 py-1.5 hover:bg-blue-100 dark:hover:bg-blue-950/40 rounded-xl flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20 border border-transparent hover:border-blue-200/50 transition-all cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRecs ? "animate-spin" : ""}`} />
                <span>{isLoadingRecs ? "Consulting..." : "Generate AI Advice"}</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {isLoadingRecs ? (
              <div className="text-center py-12 space-y-3">
                <RefreshCw className="w-10 h-10 text-indigo-500 animate-spin mx-auto" />
                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Mexi Bot is analyzing your tasks, daily focus and habits...</p>
                <p className="text-[10px] text-slate-400 italic">Formulating custom circadian-aligned energy strategies...</p>
              </div>
            ) : smartRecs.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <Sparkles className="w-8 h-8 text-amber-400 mx-auto mb-2 opacity-50" />
                <p className="text-xs text-slate-500">No active tips. Click "Generate AI Advice" above to run diagnostic analysis.</p>
              </div>
            ) : (
              smartRecs.map((rec, index) => {
                const isString = typeof rec === "string";
                const text = isString ? rec : rec.recommendation;
                const category = isString ? "Focus Optimization" : rec.category;
                const priority = isString ? "Medium" : rec.priority;
                const rationale = isString ? "" : rec.scientificRationale;
                const suggestedAction = isString ? "quick-schedule" : rec.suggestedAction;

                const priorityColors = 
                  priority === "High" 
                    ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border-red-200 dark:border-red-900/40" 
                    : priority === "Medium"
                      ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-200 dark:border-amber-900/40"
                      : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40";

                return (
                  <div 
                    key={index} 
                    className="p-4 bg-slate-50 dark:bg-slate-950/30 hover:bg-indigo-50/10 dark:hover:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl flex flex-col md:flex-row md:items-start justify-between gap-4 animate-slide-in"
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[9px] uppercase font-black tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md">
                          {category}
                        </span>
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md border ${priorityColors}`}>
                          {priority} Priority
                        </span>
                      </div>

                      <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-bold font-display">
                        "{text}"
                      </p>

                      {rationale && (
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1 bg-white dark:bg-slate-900/80 p-1.5 rounded-lg border border-slate-100 dark:border-slate-850 w-fit">
                          <HelpCircle className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                          <span>🔬 Science:</span> <span className="font-normal text-slate-600 dark:text-slate-300 italic">{rationale}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex md:flex-col justify-end flex-shrink-0">
                      <button 
                        onClick={() => onTriggerRec(suggestedAction, text)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[10px] font-bold shadow-lg shadow-blue-500/10 transition-all flex items-center gap-1 w-fit self-end cursor-pointer"
                      >
                        {suggestedAction === "focus-target" ? (
                          <>
                            <Target className="w-3.5 h-3.5" /> Set Focus Goal
                          </>
                        ) : suggestedAction === "anti-procrastinate" ? (
                          <>
                            <HelpCircle className="w-3.5 h-3.5" /> Simplify Steps
                          </>
                        ) : (
                          <>
                            <Calendar className="w-3.5 h-3.5" /> Optimize Schedule
                          </>
                        )}
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Dashboard Focus Arena RPG Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-500 animate-pulse" />
                Focus Arena RPG
              </h3>
              <span className="text-[10px] uppercase font-black tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md">
                Active
              </span>
            </div>

            {rpgStats ? (
              <div className="space-y-5">
                {/* Level and Rank */}
                <div className="bg-gradient-to-r from-slate-50 to-indigo-50/30 dark:from-slate-950/40 dark:to-slate-900/10 p-4 rounded-2xl border border-slate-100 dark:border-slate-850 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Level {rpgStats.level || 1}</span>
                    <h4 className="font-extrabold text-sm text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                      {rpgStats.rank || "Procrastination Padawan"}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">{rpgStats.xp || 0} Total XP</span>
                  </div>
                </div>

                {/* Custom Title Card */}
                <div className="p-3.5 bg-indigo-600/5 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-950/30 rounded-2xl flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[9px] uppercase font-bold text-indigo-500 dark:text-indigo-400">Motivational Title</span>
                    <p className="text-xs font-black text-slate-800 dark:text-white tracking-wide">
                      {rpgStats.customTitle || "Initiate of Time"}
                    </p>
                  </div>
                  {onGenerateTitle && (
                    <button
                      onClick={onGenerateTitle}
                      className="p-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-xl transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold border border-transparent hover:border-indigo-200/40 whitespace-nowrap"
                      title="Ask Mexi Bot to generate a custom title based on productivity"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Gen Title</span>
                    </button>
                  )}
                </div>

                {/* XP Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-semibold text-slate-400">
                    <span>XP progress to Level {(rpgStats.level || 1) + 1}</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300">{(rpgStats.xp || 0) % 100} / 100 XP</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-50 dark:bg-slate-950 rounded-full border border-slate-200/60 dark:border-slate-850/80 p-0.5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(rpgStats.xp || 0) % 100}%` }}
                      transition={{ type: "spring", stiffness: 60, damping: 15 }}
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
                    />
                  </div>
                </div>

                {/* Badges Grid */}
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-850">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Badge Achievements</span>
                  <div className="flex flex-wrap gap-2.5">
                    {[
                      { id: "first-complete", title: "On-Time Initiate", desc: "Completed first task or habit", icon: "CheckCircle" },
                      { id: "friction-fighter", title: "Friction Fighter", desc: "Completed a task with difficulty >= 8", icon: "ShieldCheck" },
                      { id: "streak-starter", title: "Streak Starter", desc: "Achieved a 3-day habit streak", icon: "Flame" },
                      { id: "goal-architect", title: "Goal Architect", desc: "Completed all milestones of a goal", icon: "Trophy" },
                      { id: "time-gladiator", title: "Time Gladiator", desc: "Reached RPG Level 10", icon: "Crown" }
                    ].map(b => {
                      const isUnlocked = rpgStats.badges?.some(ub => ub.id === b.id);
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => alert(`🏅 Badge: ${b.title}\n\n${b.desc}\nStatus: ${isUnlocked ? "Unlocked! 🎉" : "Locked 🔒"}`)}
                          className={`p-2 rounded-xl flex items-center justify-center gap-1 border transition-all cursor-pointer ${
                            isUnlocked 
                              ? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 shadow-sm" 
                              : "bg-slate-50/50 border-slate-200/50 text-slate-400 dark:bg-slate-950/20 dark:border-slate-850 grayscale opacity-45 hover:opacity-75"
                          }`}
                          title={`${b.title}: ${b.desc} (${isUnlocked ? "Unlocked" : "Locked"})`}
                        >
                          {b.icon === "CheckCircle" && <CheckCircle className="w-4 h-4" />}
                          {b.icon === "ShieldCheck" && <ShieldCheck className="w-4 h-4" />}
                          {b.icon === "Flame" && <Flame className="w-4 h-4" />}
                          {b.icon === "Trophy" && <Trophy className="w-4 h-4" />}
                          {b.icon === "Crown" && <Crown className="w-4 h-4" />}
                          <span className="text-[10px] font-bold">{b.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-6">RPG engine initializing...</p>
            )}
          </div>
          <p className="text-[9px] text-slate-400 leading-tight">Complete tasks, habits, and goal milestones to earn XP, unlock achievements, and rank up your profile!</p>
        </div>
      </div>

      {/* 3. Real-time Threat Center & Priority Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Deadline Risk Center */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="text-red-500 w-5 h-5 animate-bounce" />
                Deadlines Needing Attention
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Tasks that are getting close to their due date.</p>
            </div>
          </div>

          <div className="space-y-3">
            {pendingTasks.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">All clear! No current tasks showing active threat factors.</p>
            ) : (
              [...pendingTasks]
                .sort((a, b) => (b.riskPercentage || 0) - (a.riskPercentage || 0))
                .map((task) => {
                  const riskColor = 
                    (task.riskPercentage || 0) >= 70 
                      ? "text-red-600 bg-red-50 border-red-200 ring-red-500" 
                      : (task.riskPercentage || 0) >= 40 
                        ? "text-amber-600 bg-amber-50 border-amber-200 ring-amber-500" 
                        : "text-emerald-600 bg-emerald-50 border-emerald-200 ring-emerald-500";
                  
                  const borderLColor = (task.riskPercentage || 0) >= 70 
                    ? "border-l-red-500 dark:border-l-red-600" 
                    : (task.riskPercentage || 0) >= 40 
                      ? "border-l-amber-500 dark:border-l-amber-600" 
                      : "border-l-emerald-500 dark:border-l-emerald-600";
                  
                  return (
                    <div 
                      key={task.id} 
                      className={`p-4 bg-slate-50 dark:bg-slate-800 border-y border-r border-l-4 border-slate-200 dark:border-slate-800 ${borderLColor} rounded-r-2xl rounded-l-md flex flex-col space-y-3 transition-all hover:shadow-md hover:shadow-slate-100 dark:hover:shadow-none`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-1 flex-1 pr-2">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{task.title}</h4>
                          <div className="flex items-center gap-2.5 text-[10px] text-slate-500">
                            <span className="font-bold">Effort: {task.estimatedEffort}h</span>
                            <span>•</span>
                            <span>Due: {task.deadline}</span>
                          </div>

                          {/* Extra Premium Indicator bar for Risk */}
                          <div className="w-full pt-1">
                            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${task.riskPercentage || 10}%` }}
                                transition={{ duration: 0.8, ease: "easeOut" }}
                                className={`h-full rounded-full ${
                                  (task.riskPercentage || 0) >= 70 
                                    ? "bg-red-500 shadow-sm shadow-red-500/50" 
                                    : (task.riskPercentage || 0) >= 40 
                                      ? "bg-amber-400 shadow-sm shadow-amber-400/50" 
                                      : "bg-emerald-500 shadow-sm shadow-emerald-500/50"
                                }`}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Circular/Pill risk label */}
                        <div className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${riskColor} border flex-shrink-0`}>
                          Delay Risk: {task.riskPercentage || 0}%
                        </div>
                      </div>

                      {/* Smart dynamic reminder notification block */}
                      {task.smartNotification && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 p-2 border border-slate-100 dark:border-slate-800 rounded-xl leading-relaxed italic">
                          "{task.smartNotification}"
                        </p>
                      )}

                      {/* Procrastination resolution anchor */}
                      <div className="flex justify-between items-center pt-2">
                        <div className="w-2/3 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${task.riskPercentage || 10}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className={`h-full rounded-full ${
                              (task.riskPercentage || 0) >= 70 
                                ? "bg-red-500" 
                                : (task.riskPercentage || 0) >= 40 
                                  ? "bg-amber-400" 
                                  : "bg-emerald-500"
                            }`}
                          />
                        </div>
                        <button
                          onClick={() => onTriggerRec("anti-procrastinate", task)}
                          className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-bold rounded-lg text-[10px] transition-all flex items-center gap-1.5"
                        >
                          Show Easy Steps to Start
                        </button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* Today's Action Plan */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 gap-2">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="text-blue-600 w-5 h-5" />
                AI-Prioritized Stack
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Calculated sequence based on risk metrics & deadline weights.</p>
            </div>

            {onRePrioritizeStack && (
              <button
                onClick={onRePrioritizeStack}
                disabled={isRePrioritizing || pendingTasks.length === 0}
                className="px-3 py-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-950/40 rounded-xl flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20 border border-transparent hover:border-indigo-200/50 transition-all cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isRePrioritizing ? "animate-spin" : ""}`} />
                <span>{isRePrioritizing ? "Sorting Stack..." : "Optimize Stack"}</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {isRePrioritizing ? (
              <div className="text-center py-12 space-y-3">
                <RefreshCw className="w-10 h-10 text-blue-500 animate-spin mx-auto" />
                <p className="text-xs text-slate-500 font-bold">Mexi Bot is analyzing your overall workload queue...</p>
                <p className="text-[10px] text-slate-400 italic">Calculating relative risk percentage & sequence ratios...</p>
              </div>
            ) : actionPlanTasks.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-2 animate-bounce" />
                <p className="font-bold text-sm text-slate-800 dark:text-slate-200">Zero Critical Risks Found</p>
                <p className="text-xs text-slate-500">Perfect guardian coverage. Take some time to refine long-term roadmaps.</p>
              </div>
            ) : (
              <>
                {actionPlanTasks.map((task, idx) => (
                  <div 
                    key={task.id} 
                    className="p-4 bg-slate-50 dark:bg-slate-800 hover:border-blue-100 dark:hover:border-slate-700 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center space-x-3.5">
                      <span className="w-7 h-7 bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 font-extrabold text-xs rounded-xl flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">{task.title}</h4>
                        <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-amber-500" />
                          Est. Duration: {task.estimatedEffort}h | Priority Score: {task.priorityScore || 80}
                        </p>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          onComplete(task.id);
                          showNotification(`Task Completed: "${task.title}"! 🎉 Great job!`, "success");
                        }}
                        className="p-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 rounded-xl justify-center items-center flex cursor-pointer"
                        title="Mark Complete"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onPrioritize(task.id)}
                        className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-sm shadow-blue-500/10 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-white" /> Action
                      </button>
                    </div>
                  </div>
                ))}

                {priorityRationale && (
                  <div className="p-4 bg-indigo-50/30 dark:bg-indigo-950/10 border border-indigo-100/40 dark:border-indigo-950/20 rounded-2xl space-y-1.5 animate-fade-in">
                    <span className="text-[9px] uppercase font-black tracking-widest text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-indigo-500" />
                      Mexi Bot's Queue Analysis
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {priorityRationale}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
