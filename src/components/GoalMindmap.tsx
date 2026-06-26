import React from "react";
import { X, Sparkles, HelpCircle, Check, Target, Circle, Milestone } from "lucide-react";
import { motion } from "motion/react";

interface MilestoneItem {
  id: string;
  title: string;
  completed: boolean;
}

interface GoalRoadmap {
  id: string;
  title: string;
  description: string;
  category: string;
  milestones: MilestoneItem[];
  weeklyObjective: string;
  dailyAction: string;
}

interface GoalMindmapProps {
  goal: GoalRoadmap;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onClose: () => void;
}

export default function GoalMindmap({ goal, onToggleMilestone, onClose }: GoalMindmapProps) {
  const centralX = 110;
  const centralY = 200;
  
  const getMilestoneY = (index: number, total: number) => {
    if (total === 1) return 200;
    const spacing = 320 / (total - 1 || 1);
    return 40 + index * spacing;
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "Career & Tech":
        return { text: "text-indigo-600", bg: "bg-indigo-50", stroke: "#4f46e5", fill: "#f5f3ff" };
      case "Personal Education":
        return { text: "text-blue-600", bg: "bg-blue-50", stroke: "#2563eb", fill: "#eff6ff" };
      case "Fitness & Health":
        return { text: "text-emerald-600", bg: "bg-emerald-50", stroke: "#10b981", fill: "#ecfdf5" };
      case "Finance & Growth":
        return { text: "text-amber-600", bg: "bg-amber-50", stroke: "#d97706", fill: "#fffbeb" };
      default:
        return { text: "text-slate-600", bg: "bg-slate-50", stroke: "#475569", fill: "#f8fafc" };
    }
  };

  const colors = getCategoryColor(goal.category);
  const totalMilestones = goal.milestones.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity"
      ></div>

      {/* Mindmap Card Container */}
      <div className="relative bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-3xl h-[580px] flex flex-col justify-between shadow-2xl z-10 overflow-hidden animate-scale-in">
        
        {/* Pattern Background Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none"></div>

        {/* Card Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 relative z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
          <div className="space-y-1">
            <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-800 ${colors.bg} ${colors.text}`}>
              {goal.category} Mindmap
            </span>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" />
              {goal.title}
            </h3>
          </div>
          
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl transition-all cursor-pointer text-slate-400 hover:text-slate-800 dark:hover:text-white"
            title="Close Mindmap"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SVG Canvas Area */}
        <div className="flex-grow relative overflow-auto p-4 flex items-center justify-center">
          <svg 
            viewBox="0 0 620 400" 
            className="w-full max-w-2xl h-auto select-none"
          >
            {/* Definitions for arrow markers and gradients */}
            <defs>
              <marker
                id="arrow-completed"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
              </marker>
              <marker
                id="arrow-pending"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={colors.stroke} />
              </marker>
              <linearGradient id="central-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#818cf8" />
              </linearGradient>
            </defs>

            {/* Link Connection Paths */}
            {goal.milestones.map((mile, idx) => {
              const startX = centralX + 70;
              const startY = centralY;
              const endX = 360;
              const endY = getMilestoneY(idx, totalMilestones);
              
              const controlX1 = startX + 70;
              const controlY1 = startY;
              const controlX2 = endX - 70;
              const controlY2 = endY;
              
              const pathD = `M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`;
              
              return (
                <g key={`link-${mile.id}`}>
                  {/* Subtle link shadow line */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#e2e8f0"
                    className="dark:stroke-slate-800"
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                  {/* Real Link Path with color coding */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={mile.completed ? "#10b981" : colors.stroke}
                    strokeWidth={2}
                    strokeDasharray={mile.completed ? "none" : "5,5"}
                    strokeLinecap="round"
                    markerEnd={mile.completed ? "url(#arrow-completed)" : "url(#arrow-pending)"}
                    className="transition-all duration-500"
                  />
                  {/* Pulsing light flow indicator if pending */}
                  {!mile.completed && (
                    <circle r="4" fill="#818cf8">
                      <animateMotion
                        dur="3s"
                        repeatCount="indefinite"
                        path={pathD}
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Central Node representing the Goal */}
            <g transform={`translate(${centralX}, ${centralY})`}>
              <rect
                x="-80"
                y="-30"
                width="160"
                height="60"
                rx="16"
                fill="url(#central-gradient)"
                className="shadow-lg filter drop-shadow-md"
              />
              <circle
                cx="-80"
                cy="0"
                r="10"
                fill="#ffffff"
                stroke="#4f46e5"
                strokeWidth="2"
              />
              <text
                x="0"
                y="-8"
                fill="#ffffff"
                fontSize="10"
                fontWeight="bold"
                textAnchor="middle"
                className="font-mono tracking-wider uppercase opacity-85"
              >
                GOAL TARGET
              </text>
              <text
                x="0"
                y="10"
                fill="#ffffff"
                fontSize="11"
                fontWeight="extrabold"
                textAnchor="middle"
                className="font-sans"
              >
                {goal.title.length > 20 ? goal.title.substring(0, 18) + "..." : goal.title}
              </text>
            </g>

            {/* Milestones Checklist Nodes */}
            {goal.milestones.map((mile, idx) => {
              const x = 360;
              const y = getMilestoneY(idx, totalMilestones);
              
              return (
                <g 
                  key={`node-${mile.id}`} 
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer group"
                  onClick={() => onToggleMilestone(goal.id, mile.id)}
                >
                  {/* Outer shadow card */}
                  <rect
                    x="0"
                    y="-25"
                    width="230"
                    height="50"
                    rx="12"
                    fill={mile.completed ? "#ecfdf5" : "#ffffff"}
                    stroke={mile.completed ? "#10b981" : "#e2e8f0"}
                    strokeWidth={mile.completed ? 2 : 1.5}
                    className="dark:fill-slate-900 dark:stroke-slate-800 dark:group-hover:stroke-indigo-500/50 group-hover:stroke-indigo-500 transition-all duration-300 filter drop-shadow-xs"
                  />
                  
                  {/* Bullet color tag indicator */}
                  <rect
                    x="0"
                    y="-25"
                    width="6"
                    height="50"
                    rx="2"
                    fill={mile.completed ? "#10b981" : colors.stroke}
                  />

                  {/* Complete/Incomplete icon bubble */}
                  <g transform="translate(20, 0)">
                    <circle
                      r="10"
                      fill={mile.completed ? "#10b981" : "#f1f5f9"}
                      className="dark:fill-slate-800"
                    />
                    {mile.completed ? (
                      <path
                        d="M -4 0 L -1 3 L 4 -3"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ) : (
                      <circle
                        r="3"
                        fill={colors.stroke}
                      />
                    )}
                  </g>

                  {/* Milestone title text */}
                  <text
                    x="40"
                    y="4"
                    fill={mile.completed ? "#64748b" : "#1e293b"}
                    className="dark:fill-slate-300 font-sans font-bold"
                    fontSize="10"
                    textDecoration={mile.completed ? "line-through" : "none"}
                  >
                    {mile.title.length > 30 ? mile.title.substring(0, 27) + "..." : mile.title}
                  </text>

                  {/* Completion badge */}
                  <text
                    x="220"
                    y="-10"
                    fill={mile.completed ? "#10b981" : "#94a3b8"}
                    fontSize="8"
                    fontWeight="black"
                    textAnchor="end"
                    className="font-mono tracking-widest uppercase"
                  >
                    {mile.completed ? "DONE" : "PENDING"}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Tip Legend / Helper */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 relative z-10">
          <div className="flex items-center gap-1.5 font-medium">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Interactive Node: Click any milestone box inside the SVG diagram to toggle completeness!</span>
          </div>
          <span className="text-[10px] bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 font-bold px-2 py-0.5 rounded-lg whitespace-nowrap">
            Real-time Connected Sync
          </span>
        </div>

      </div>
    </div>
  );
}
