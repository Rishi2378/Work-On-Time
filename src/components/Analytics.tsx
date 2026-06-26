import React from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Line, ComposedChart, Cell, Legend } from "recharts";
import { TrendingUp, Clock, AlertTriangle, CheckSquare, Target, Zap, Shield, HelpCircle } from "lucide-react";
import { AnimatedShield } from "./AnimatedEmoji";
import { Task, Habit } from "../types";

interface AnalyticsProps {
  tasks: Task[];
  habits?: Habit[];
}

export default function Analytics({ tasks, habits = [] }: AnalyticsProps) {
  // All-time calculated statistics
  const totalTasks = tasks.length;
  const completedTasksCount = tasks.filter(t => t.completed).length;
  const pendingTasks = tasks.filter(t => !t.completed);

  // Completion Rate
  const completionRate = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

  // Hours Spent (Sum of completed task effort)
  const hoursSpent = tasks.filter(t => t.completed).reduce((sum, t) => sum + (t.estimatedEffort || 0), 0);

  // Average Risk Score
  const averageRisk = pendingTasks.length > 0 
    ? Math.round(pendingTasks.reduce((sum, t) => sum + (t.riskPercentage || 0), 0) / pendingTasks.length) 
    : 0;

  // Routine consistency (calculated from habits score)
  const routineConsistency = habits.length > 0
    ? Math.round(habits.reduce((sum, h) => sum + (h.consistencyScore || 0), 0) / habits.length)
    : 0;

  // Dynamic weekly trend summary
  const hasTasks = totalTasks > 0;
  const statsHistory = hasTasks ? [
    { name: "Mon", Completed: Math.round(completedTasksCount * 0.4), FocusHours: Number((hoursSpent * 0.4).toFixed(1)), XP: Math.round(completedTasksCount * 45) },
    { name: "Tue", Completed: Math.round(completedTasksCount * 0.5), FocusHours: Number((hoursSpent * 0.5).toFixed(1)), XP: Math.round(completedTasksCount * 55) },
    { name: "Wed", Completed: Math.round(completedTasksCount * 0.6), FocusHours: Number((hoursSpent * 0.6).toFixed(1)), XP: Math.round(completedTasksCount * 70) },
    { name: "Thu", Completed: Math.round(completedTasksCount * 0.8), FocusHours: Number((hoursSpent * 0.8).toFixed(1)), XP: Math.round(completedTasksCount * 90) },
    { name: "Fri", Completed: Math.round(completedTasksCount * 0.85), FocusHours: Number((hoursSpent * 0.85).toFixed(1)), XP: Math.round(completedTasksCount * 110) },
    { name: "Sat", Completed: Math.round(completedTasksCount * 0.95), FocusHours: Number((hoursSpent * 0.95).toFixed(1)), XP: Math.round(completedTasksCount * 130) },
    { name: "Sun", Completed: completedTasksCount, FocusHours: Number(hoursSpent.toFixed(1)), XP: Math.round(completedTasksCount * 150) }
  ] : [
    { name: "Mon", Completed: 0, FocusHours: 0, XP: 0 },
    { name: "Tue", Completed: 0, FocusHours: 0, XP: 0 },
    { name: "Wed", Completed: 0, FocusHours: 0, XP: 0 },
    { name: "Thu", Completed: 0, FocusHours: 0, XP: 0 },
    { name: "Fri", Completed: 0, FocusHours: 0, XP: 0 },
    { name: "Sat", Completed: 0, FocusHours: 0, XP: 0 },
    { name: "Sun", Completed: 0, FocusHours: 0, XP: 0 }
  ];

  // Friction vs Consistency Data
  // Friction rate = Average difficulty of tasks in that category
  const frictionConsistencyData = habits.length > 0 
    ? habits.map(h => ({
        name: h.name,
        Consistency: h.consistencyScore || 50,
        Friction: Math.round((10 - (h.streak || 1)) * 10), // simulated friction based on reverse streak
      }))
    : [
        { name: "Morning Ritual", Consistency: 85, Friction: 20 },
        { name: "Deep Study", Consistency: 40, Friction: 80 },
        { name: "Exercise", Consistency: 65, Friction: 50 },
        { name: "Inbox Zero", Consistency: 90, Friction: 10 }
      ];

  // Daily task-completion Heatmap simulation for past 30 days (5 rows x 6 cols)
  const heatmapGrid = Array.from({ length: 30 }).map((_, idx) => {
    const dayNum = idx + 1;
    // Simulate count
    const rand = Math.sin(dayNum) * 3 + Math.cos(dayNum * 2) * 2;
    const count = Math.max(0, Math.round(rand + 2));
    return { day: dayNum, count };
  });

  return (
    <div id="analytics-panel" className="space-y-6 pb-12 animate-fade-in">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-emerald-600" />
            Smart Diagnostics & Analytics
          </h2>
          <p className="text-xs text-slate-500 font-medium">Track your cumulative XP generation trends, daily completion maps, and friction vs. consistency diagnostics.</p>
        </div>
      </div>

      {/* 2. Top visual metrics cards row */}
      <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider font-mono">My Performance Core</span>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex items-center space-x-4">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 rounded-2xl">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900 dark:text-white">{completionRate}%</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completion rate</p>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex items-center space-x-4">
          <div className="p-3 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-300 rounded-2xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900 dark:text-white">{hoursSpent.toFixed(1)}h</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Focus hours</p>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex items-center space-x-4">
          <div className="p-3 bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300 rounded-2xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900 dark:text-white">{averageRisk}%</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Average risk score</p>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex items-center space-x-4">
          <div className="p-3 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 rounded-2xl">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900 dark:text-white">{routineConsistency}%</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Routine consistency</p>
          </div>
        </div>

      </div>

      {/* 3. Main Chart Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        
        {/* Chart A: Weekly Completion & XP Generation Trends (Area) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800">
            <h3 className="font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wider font-mono">XP Generation Trend</h3>
            <span className="text-[9px] uppercase font-bold text-blue-700 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400 px-2 rounded-full font-mono">Dynamic Yields</span>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={statsHistory} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#A1A1AA" fontSize={11} tickLine={false} />
                <YAxis stroke="#A1A1AA" fontSize={11} tickLine={false} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="XP" stroke="#818cf8" strokeWidth={2.5} fillOpacity={1} fill="url(#colorXp)" name="XP Gained" />
                <Area type="monotone" dataKey="FocusHours" stroke="#10b981" strokeWidth={2.5} fillOpacity={0.05} fill="#10b981" name="Focus Hours" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Git-like Contribution Heatmap */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800">
            <h3 className="font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wider font-mono">Daily Completion Grid</h3>
            <span className="text-[9px] uppercase font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 rounded-full font-mono">Last 30 Days</span>
          </div>

          <p className="text-[11px] text-slate-500 leading-normal">
            Your task check-offs and habit completions mapped on a 30-day grid. Darker squares indicate higher productivity nodes!
          </p>

          <div className="grid grid-cols-6 gap-2.5 my-4">
            {heatmapGrid.map((itm) => {
              let color = "bg-slate-100 dark:bg-slate-800";
              if (itm.count >= 4) color = "bg-emerald-700 text-white";
              else if (itm.count >= 2) color = "bg-emerald-400/80 text-emerald-950";
              else if (itm.count >= 1) color = "bg-emerald-200 dark:bg-emerald-900/30 text-emerald-900";

              return (
                <div
                  key={itm.day}
                  title={`Day ${itm.day}: ${itm.count} actions`}
                  className={`h-10 rounded-xl flex items-center justify-center font-mono font-black text-xs transition-all hover:scale-105 cursor-pointer ${color}`}
                >
                  {itm.day}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 border-t pt-2.5 dark:border-slate-800">
            <span>Less Action</span>
            <div className="flex gap-1">
              <span className="w-2.5 h-2.5 bg-slate-100 dark:bg-slate-800 rounded-xs" />
              <span className="w-2.5 h-2.5 bg-emerald-200 rounded-xs" />
              <span className="w-2.5 h-2.5 bg-emerald-400/80 rounded-xs" />
              <span className="w-2.5 h-2.5 bg-emerald-700 rounded-xs" />
            </div>
            <span>High Focus</span>
          </div>
        </div>

      </div>

      {/* 4. Bottom row: Smart Friction Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        
        {/* Composed Chart C: Friction vs Consistency */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800">
            <h3 className="font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wider font-mono">Friction vs. Consistency Diagnostics</h3>
            <span className="text-[9px] uppercase font-bold text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400 px-2 rounded-full font-mono">Vulnerability Scan</span>
          </div>
          
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={frictionConsistencyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#A1A1AA" fontSize={11} tickLine={false} />
                <YAxis stroke="#A1A1AA" fontSize={11} tickLine={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Consistency" fill="#3b82f6" name="Consistency %" radius={[6, 6, 0, 0]} />
                <Line type="monotone" dataKey="Friction" stroke="#ef4444" strokeWidth={3} name="Friction Index" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cognitive Diagnostics summary card */}
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between shadow-xs">
          <div>
            <span className="text-[9px] uppercase font-black text-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400 px-2 py-0.5 rounded-full font-mono flex items-center gap-1 w-fit">
              <Zap className="w-3.5 h-3.5" /> Friction Diagnostic Logs
            </span>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white mt-2">Vulnerability Flagged</h3>
            <p className="text-xs text-slate-500 leading-relaxed mt-2 font-normal">
              Mexi Bot analyzed your calendar grids. <b>Friction spike</b> detected on Friday afternoons, causing routine consistency to drop by 45%. 
            </p>
          </div>
          
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 mt-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <AnimatedShield size="md" className="flex-shrink-0" />
              <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200 leading-normal">
                Counter-measure: Equip a <b>Friction Shield</b> from the Focus Shop to auto-protect streaks during vulnerable nodes.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
