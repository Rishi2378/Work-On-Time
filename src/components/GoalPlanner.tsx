import React, { useState, useEffect } from "react";
import { Compass, Target, Sparkles, CheckCircle2, Circle, Wand2, ShieldCheck, Milestone, ArrowRight } from "lucide-react";
import { collection, onSnapshot, doc, setDoc, updateDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import GoalMindmap from "./GoalMindmap";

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

interface GoalPlannerProps {
  userId: string;
  onAwardXp?: (amount: number, reason: string, badgeId?: string) => void;
}

export default function GoalPlanner({ userId, onAwardXp }: GoalPlannerProps) {
  const [goals, setGoals] = useState<GoalRoadmap[]>([]);
  const [inputTitle, setInputTitle] = useState("");
  const [inputCategory, setInputCategory] = useState("Career & Tech");
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeMindmapGoal, setActiveMindmapGoal] = useState<GoalRoadmap | null>(null);

  useEffect(() => {
    if (!userId) return;
    if (userId === "guest-user" || userId.startsWith("guest")) {
      const localGoals = localStorage.getItem("guest_goals");
      if (localGoals) {
        try {
          setGoals(JSON.parse(localGoals));
        } catch (e) {
          setGoals([]);
        }
      } else {
        setGoals([]);
      }
      return;
    }
    const goalsColRef = collection(db, "users", userId, "goals");
    const unsubscribe = onSnapshot(goalsColRef, (snapshot) => {
      const loadedGoals: GoalRoadmap[] = [];
      snapshot.forEach((doc) => {
        loadedGoals.push({ id: doc.id, ...doc.data() } as GoalRoadmap);
      });
      setGoals(loadedGoals);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${userId}/goals`);
    });
    return () => unsubscribe();
  }, [userId]);

  const handleCreateRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputTitle.trim() || !userId) return;

    setIsGenerating(true);

    try {
      const response = await fetch("/api/ai/goal-roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: inputTitle,
          category: inputCategory
        })
      });

      const data = await response.json();
      const goalId = `g-${Date.now()}`;
      
      const milestonesList = Array.isArray(data.milestones) && data.milestones.length > 0
        ? data.milestones.map((m: any, idx: number) => ({
            id: `m-${Date.now()}-${idx + 1}`,
            title: m.title || `Milestone ${idx + 1}`,
            completed: false
          }))
        : [
            { id: `m-${Date.now()}-1`, title: "Research first-stage targets", completed: false },
            { id: `m-${Date.now()}-2`, title: "Formulate testing sandbox", completed: false },
            { id: `m-${Date.now()}-3`, title: "Perform system design peer-reviews", completed: false },
            { id: `m-${Date.now()}-4`, title: "Secure validation release", completed: false }
          ];

      const newGoal: Omit<GoalRoadmap, "id"> = {
        title: inputTitle,
        category: inputCategory,
        description: data.description || `Roadmap made with love by your AI Companion for ${inputTitle}`,
        weeklyObjective: data.weeklyObjective || `Deliver high focus goals related to "${inputTitle}" core metrics.`,
        dailyAction: data.dailyAction || "Isolate immediate blocker and apply 5-minute rule.",
        milestones: milestonesList
      };

      if (userId === "guest-user" || userId.startsWith("guest")) {
        const updatedGoals = [...goals, { ...newGoal, id: goalId }];
        setGoals(updatedGoals);
        localStorage.setItem("guest_goals", JSON.stringify(updatedGoals));
        setInputTitle("");
      } else {
        await setDoc(doc(db, "users", userId, "goals", goalId), newGoal);
        setInputTitle("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleMilestone = async (goalId: string, milestoneId: string) => {
    if (!userId) return;
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    const originalMilestone = goal.milestones.find(m => m.id === milestoneId);
    const isNowCompleted = originalMilestone ? !originalMilestone.completed : false;

    const updatedMilestones = goal.milestones.map(m => {
      if (m.id === milestoneId) {
        return { ...m, completed: !m.completed };
      }
      return m;
    });

    if (activeMindmapGoal && activeMindmapGoal.id === goalId) {
      setActiveMindmapGoal({
        ...activeMindmapGoal,
        milestones: updatedMilestones
      });
    }

    if (userId === "guest-user" || userId.startsWith("guest")) {
      const updatedGoals = goals.map(g => g.id === goalId ? { ...g, milestones: updatedMilestones } : g);
      setGoals(updatedGoals);
      localStorage.setItem("guest_goals", JSON.stringify(updatedGoals));
      
      if (isNowCompleted) {
        onAwardXp?.(20, `Completed milestone on goal "${goal.title}"`);
        if (updatedMilestones.every(m => m.completed)) {
          onAwardXp?.(50, `Goal Fully Completed: "${goal.title}"! 🏆`, "goal-architect");
        }
      }
      return;
    }

    try {
      await updateDoc(doc(db, "users", userId, "goals", goalId), {
        milestones: updatedMilestones
      });

      if (isNowCompleted) {
        onAwardXp?.(20, `Completed milestone on goal "${goal.title}"`);
        if (updatedMilestones.every(m => m.completed)) {
          onAwardXp?.(50, `Goal Fully Completed: "${goal.title}"! 🏆`, "goal-architect");
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${userId}/goals/${goalId}`);
    }
  };


  return (
    <div id="goals-panel" className="space-y-6 pb-12 animate-fade-in">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-6 h-6 text-indigo-600" />
            My Long-Term Goals
          </h2>
          <p className="text-xs text-slate-500">Set your big goals and let AI break them down into easy weekly and daily checklists.</p>
        </div>
      </div>

      {/* Input Form for New Goals */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs space-y-4">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500 fill-amber-300" /> Plan a New Goal
        </h3>

        <form onSubmit={handleCreateRoadmap} className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="e.g. Design a customized fitness routine or start a side project..."
            className="flex-grow px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-1 focus:ring-blue-500 text-xs dark:text-white"
            value={inputTitle}
            onChange={(e) => setInputTitle(e.target.value)}
            required
          />

          <select
            className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-1 focus:ring-blue-500 text-xs dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            value={inputCategory}
            onChange={(e) => setInputCategory(e.target.value)}
          >
            <option value="Career & Tech">Career & Tech</option>
            <option value="Personal Education">Personal Education</option>
            <option value="Fitness & Health">Fitness & Health</option>
            <option value="Finance & Growth">Finance & Growth</option>
          </select>

          <button
            type="submit"
            disabled={isGenerating}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-2 justify-center cursor-pointer"
          >
            <Wand2 className="w-4 h-4" />
            {isGenerating ? "Planning Steps..." : "Break It Down"}
          </button>
        </form>
      </div>

      {/* Goals Roadmap Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {goals.length === 0 ? (
          <div className="lg:col-span-2 p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-3.5">
            <Compass className="w-12 h-12 text-indigo-400 mx-auto" />
            <h4 className="font-bold text-slate-800 dark:text-slate-200">No Long-Term Goals Configured</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">Input a long-term milestone or objective above! The AI will automatically formulate daily priorities, weekly guidelines, and precise tracker checklists.</p>
          </div>
        ) : (
          goals.map((goal) => {
            const completedMiles = goal.milestones.filter(m => m.completed).length;
            const totalMiles = goal.milestones.length;
            const progPercent = Math.round((completedMiles / totalMiles) * 100);

            return (
              <div key={goal.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
                
                {/* Category banner & Title */}
                <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 rounded-full px-2.5 py-0.5 uppercase tracking-wide">
                    {goal.category}
                  </span>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white mt-1 leading-snug">
                     {goal.title}
                  </h3>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className="font-mono text-xs font-black text-slate-500">{progPercent}% Done</span>
                  <button
                    type="button"
                    onClick={() => setActiveMindmapGoal(goal)}
                    className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-[10px] font-black text-indigo-700 dark:text-indigo-400 border border-indigo-150 dark:border-indigo-900/50 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <span>🗺️ Visualize</span>
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                "{goal.description}"
              </p>

              {/* Progress Line bar */}
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden animate-pulse">
                <div 
                  className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${progPercent}%` }}
                />
              </div>

              {/* Cascade blocks */}
              <div className="grid grid-cols-2 gap-3.5 pt-2">
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider font-mono">Weekly Objective</span>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 leading-snug font-sans">
                    {goal.weeklyObjective}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider font-mono">Daily Action</span>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 leading-snug font-sans">
                    {goal.dailyAction}
                  </p>
                </div>
              </div>

              {/* Milestones Checklist */}
              <div className="space-y-2 pt-3 border-t dark:border-slate-800">
                <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest flex items-center gap-1.5 mb-2.5 font-mono">
                  <Milestone className="w-3.5 h-3.5 text-indigo-500" /> Milestones Checklist
                </span>
                
                <div className="space-y-2">
                  {goal.milestones.map((mile) => (
                    <button
                      key={mile.id}
                      onClick={() => toggleMilestone(goal.id, mile.id)}
                      className="w-full p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl flex items-center justify-between text-left transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-800 cursor-pointer"
                    >
                      <span className={`text-xs font-medium flex items-center gap-2 ${
                        mile.completed ? "line-through text-slate-400" : "text-slate-700 dark:text-slate-300"
                      }`}>
                        {mile.completed ? (
                          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0" />
                        ) : (
                          <Circle className="w-4.5 h-4.5 text-slate-300 dark:text-slate-600 flex-shrink-0" />
                        )}
                        {mile.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                    </button>
                  ))}
                </div>
              </div>

            </div>
          );
        })
        )}
      </div>

      {/* Render GoalMindmap overlay if active */}
      {activeMindmapGoal && (
        <GoalMindmap
          goal={activeMindmapGoal}
          onToggleMilestone={toggleMilestone}
          onClose={() => setActiveMindmapGoal(null)}
        />
      )}

    </div>
  );
}
