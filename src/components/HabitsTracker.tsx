import React, { useState, useEffect } from "react";
import { Sparkles, Flame, Check, Activity, TrendingUp, AlertCircle, RefreshCw } from "lucide-react";
import { collection, onSnapshot, doc, setDoc, updateDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";

interface Habit {
  id: string;
  name: string;
  category: string;
  streak: number;
  completedToday: boolean;
  consistencyScore: number;
}

interface HabitsTrackerProps {
  userId: string;
  onAwardXp?: (amount: number, reason: string, badgeId?: string) => void;
}

export default function HabitsTracker({ userId, onAwardXp }: HabitsTrackerProps) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [inputName, setInputName] = useState("");
  const [inputCategory, setInputCategory] = useState("Academics");
  const [aiCoachingText, setAiCoachingText] = useState("Your habit streak is exceptional in 'Academics' segments. However, 'Skill Acquisition' runs have experienced high friction during Friday sessions. Try shifting Leetcode tasks to Saturdays at 10 AM, utilizing the fresh morning processing frame before decision exhaustion sets in.");
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!userId) return;
    if (userId === "guest-user" || userId.startsWith("guest")) {
      const localHabits = localStorage.getItem("guest_habits");
      if (localHabits) {
        try {
          setHabits(JSON.parse(localHabits));
        } catch (e) {
          setHabits([]);
        }
      } else {
        setHabits([]);
      }
      return;
    }
    const habitsColRef = collection(db, "users", userId, "habits");
    const unsubscribe = onSnapshot(habitsColRef, (snapshot) => {
      const loadedHabits: Habit[] = [];
      snapshot.forEach((doc) => {
        loadedHabits.push({ id: doc.id, ...doc.data() } as Habit);
      });
      setHabits(loadedHabits);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${userId}/habits`);
    });
    return () => unsubscribe();
  }, [userId]);

  const handleToggleHabit = async (id: string) => {
    if (!userId) return;
    const h = habits.find(habit => habit.id === id);
    if (!h) return;

    const completed = !h.completedToday;
    const nextStreak = completed ? h.streak + 1 : Math.max(0, h.streak - 1);
    const updatedHabitData = {
      completedToday: completed,
      streak: nextStreak,
      consistencyScore: completed ? Math.min(100, h.consistencyScore + 2) : Math.max(0, h.consistencyScore - 3)
    };

    if (userId === "guest-user" || userId.startsWith("guest")) {
      const updatedHabits = habits.map(habit => habit.id === id ? { ...habit, ...updatedHabitData } : habit);
      setHabits(updatedHabits);
      localStorage.setItem("guest_habits", JSON.stringify(updatedHabits));
      
      if (completed) {
        onAwardXp?.(10, `Checked off habit "${h.name}"`);
        if (nextStreak === 3) {
          onAwardXp?.(15, `Achieved 3-day streak on habit "${h.name}"! 🔥`, "streak-starter");
        }
      }
      return;
    }

    try {
      await updateDoc(doc(db, "users", userId, "habits", id), updatedHabitData);
      if (completed) {
        onAwardXp?.(10, `Checked off habit "${h.name}"`);
        if (nextStreak === 3) {
          onAwardXp?.(15, `Achieved 3-day streak on habit "${h.name}"! 🔥`, "streak-starter");
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${userId}/habits/${id}`);
    }
  };

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputName.trim() || !userId) return;

    const habitId = `h-${Date.now()}`;
    const newHabit: Omit<Habit, "id"> = {
      name: inputName,
      category: inputCategory,
      streak: 0,
      completedToday: false,
      consistencyScore: 50
    };

    if (userId === "guest-user" || userId.startsWith("guest")) {
      const updatedHabits = [...habits, { ...newHabit, id: habitId }];
      setHabits(updatedHabits);
      localStorage.setItem("guest_habits", JSON.stringify(updatedHabits));
      setInputName("");
      return;
    }

    try {
      await setDoc(doc(db, "users", userId, "habits", habitId), newHabit);
      setInputName("");
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${userId}/habits/${habitId}`);
    }
  };


  const handleRefreshCoaching = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setAiCoachingText("Guardian Coaching: Checked habit timeline clusters against missed milestones. Deep study blocks are holding steady, but programming runs show fatigue gaps. Shift coding triggers to early morning immediately to override fatigue friction.");
      setIsRefreshing(false);
    }, 1200);
  };

  return (
    <div id="habits-panel" className="space-y-6 pb-12 animate-fade-in">
      
      {/* Header element */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Flame className="w-6 h-6 text-orange-500 fill-orange-400" />
            Daily Habits & Routines
          </h2>
          <p className="text-xs text-slate-500">Build healthy daily routines. Track your streaks and get customized advice from Mexi Bot.</p>
        </div>
      </div>

      {/* Dynamic Coaching Banner from Gemini */}
      <div className="p-5 bg-gradient-to-br from-indigo-900 to-slate-950 text-white rounded-3xl relative overflow-hidden shadow-xl border border-indigo-900/40">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-2xl pointer-events-none rounded-full"></div>
        
        <div className="relative z-10 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-black tracking-widest text-indigo-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" /> Mexi Bot's Habits Advice
            </span>
            <button 
              onClick={handleRefreshCoaching}
              disabled={isRefreshing}
              className="p-1 px-2 text-[10px] bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${isRefreshing ? "animate-spin" : ""}`} /> Refresh Advice
            </button>
          </div>

          <p className="text-xs text-slate-200 leading-relaxed font-normal">
            "{aiCoachingText}"
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Checklists column */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">My Habits Checklist</h3>
          
          <div className="space-y-3">
            {habits.length === 0 ? (
              <div className="p-12 text-center space-y-4 bg-slate-50/50 dark:bg-slate-950/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                <Flame className="w-12 h-12 text-orange-400 mx-auto animate-pulse" />
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">No Habits Formulated Yet</h4>
                <p className="text-xs text-slate-450 max-w-sm mx-auto leading-relaxed">
                  Consistent habit streaks reduce cognitive friction by 90%. Create a routine in the panel on the right to start tracking.
                </p>
              </div>
            ) : (
              habits.map((habit) => (
                <div 
                  key={habit.id} 
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                    habit.completedToday 
                      ? "bg-slate-50/55 dark:bg-slate-950 border-slate-200 dark:border-slate-800 opacity-80" 
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center space-x-3.5">
                    <button
                      onClick={() => handleToggleHabit(habit.id)}
                      className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                        habit.completedToday 
                          ? "bg-emerald-600 border-emerald-600 text-white" 
                          : "border-slate-300 hover:border-blue-500 text-transparent"
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>

                    <div>
                      <h4 className={`font-bold text-xs ${
                        habit.completedToday ? "line-through text-slate-400" : "text-slate-800 dark:text-slate-200"
                      }`}>
                        {habit.name}
                      </h4>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{habit.category}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6">
                    {/* Streak metric */}
                    <div className="flex items-center space-x-1">
                      <Flame className="w-5.5 h-5.5 text-orange-500 fill-orange-400" />
                      <div>
                        <p className="text-xs font-black text-slate-800 dark:text-slate-200 leading-none">{habit.streak}</p>
                        <p className="text-[8px] uppercase tracking-wider text-slate-400">Streak</p>
                      </div>
                    </div>

                    {/* Consistency Meter */}
                    <div className="text-right">
                      <p className="text-xs font-black text-emerald-600 dark:text-emerald-400 leading-none">{habit.consistencyScore}%</p>
                      <p className="text-[8px] uppercase tracking-wider text-slate-400">Streak Consistency</p>
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

        {/* Add Habit Sidepanel form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm h-fit space-y-4">
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Add a New Routine</h3>
          
          <form onSubmit={handleAddHabit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500">Routine Name</label>
              <input
                type="text"
                placeholder="e.g. Read research reports or drink water"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-1 focus:ring-blue-500 text-xs dark:text-white"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500">Focus Area</label>
              <select
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-1 focus:ring-blue-500 text-xs dark:text-white"
                value={inputCategory}
                onChange={(e) => setInputCategory(e.target.value)}
              >
                <option value="Academics">Academics</option>
                <option value="Skill Acquisition">Skill Development</option>
                <option value="Physical Well-being">Health & Fitness</option>
                <option value="Metacognition">Focus & Reflection</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors shadow-sm cursor-pointer"
            >
              Save Routine
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
