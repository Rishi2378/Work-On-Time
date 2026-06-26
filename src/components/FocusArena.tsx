import React, { useState, useEffect, useRef } from "react";
import { Swords, Trophy, Users, ShieldAlert, Heart, Play, Square, RefreshCw, Zap, Award, Flame, User } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Task } from "../types";

interface FocusArenaProps {
  tasks: Task[];
  onCompleteTask: (id: string) => void;
  onAwardXp: (amount: number, reason: string, badgeIdToUnlock?: string) => void;
  onAwardGold: (amount: number) => void;
  rpgStats: any;
}

interface Boss {
  id: string;
  name: string;
  maxHp: number;
  currentHp: number;
  description: string;
  rewardXp: number;
  rewardGold: number;
  badgeId: string;
  avatar: string; // Tailwind background style or emoji
}

export function getWorkloadComplexity(task: Task) {
  const difficulty = task.difficulty || 5;
  const effort = task.estimatedEffort || 1;
  const importanceMultiplier = task.importance === "High" ? 1.5 : task.importance === "Medium" ? 1.0 : 0.7;
  return Number((difficulty * importanceMultiplier + effort * 1.2).toFixed(1));
}

export default function FocusArena({
  tasks,
  onCompleteTask,
  onAwardXp,
  onAwardGold,
  rpgStats,
}: FocusArenaProps) {
  // --- BOSS BATTLE STATE ---
  const [activeBoss, setActiveBoss] = useState<Boss>({
    id: "infinite-doomscroller",
    name: "The Infinite Doomscroller",
    maxHp: 250,
    currentHp: 180,
    description: "A digital siren fueled by infinite-scroll algorithms and short-form autoplay. Every task completed breaks its hypnotic feedback loop!",
    rewardXp: 150,
    rewardGold: 75,
    badgeId: "first-complete",
    avatar: "📱",
  });

  const bossesList: Boss[] = [
    {
      id: "infinite-doomscroller",
      name: "The Infinite Doomscroller",
      maxHp: 250,
      currentHp: 250,
      description: "A digital siren fueled by infinite-scroll algorithms and short-form autoplay. Every task completed breaks its hypnotic feedback loop!",
      rewardXp: 150,
      rewardGold: 75,
      badgeId: "first-complete",
      avatar: "📱",
    },
    {
      id: "meeting-marathon",
      name: "The 8-Hour Meeting Marathon",
      maxHp: 400,
      currentHp: 400,
      description: "A soul-draining spectre that chants, 'This meeting could have been an email!' Strike it down to reclaim your high-agency deep work blocks.",
      rewardXp: 280,
      rewardGold: 140,
      badgeId: "goal-architect",
      avatar: "🥱",
    },
    {
      id: "notification-swarm",
      name: "The Slack & Ping Swarm",
      maxHp: 180,
      currentHp: 180,
      description: "A hyperactive storm of tiny red notification badges and urgent 'quick question?' pings. Block out the noise with completed focus segments!",
      rewardXp: 100,
      rewardGold: 50,
      badgeId: "friction-fighter",
      avatar: "💬",
    },
    {
      id: "perfectionism-basilisk",
      name: "The Perfectionism Basilisk",
      maxHp: 500,
      currentHp: 500,
      description: "A terrifying beast that petrifies creators with fear of shipping. It whispers that your code is not pristine. Slay it by shipping completed milestones!",
      rewardXp: 400,
      rewardGold: 200,
      badgeId: "goal-architect",
      avatar: "🦖",
    },
  ];

  const [attackAnimation, setAttackAnimation] = useState(false);
  const [bossDefeated, setBossDefeated] = useState(false);
  const [damageNumber, setDamageNumber] = useState<{ id: string; amount: number; isCrit: boolean } | null>(null);

  // --- PVP POMODORO DUEL STATE ---
  const [duelStep, setDuelStep] = useState<"lobby" | "searching" | "ready" | "active" | "completed">("lobby");
  const [rivalName, setRivalName] = useState("");
  const [rivalXp, setRivalXp] = useState(0);
  const [duelTimeLeft, setDuelTimeLeft] = useState(1500); // 25 min default
  const [isDuelTimerRunning, setIsDuelTimerRunning] = useState(false);
  const [wager, setWager] = useState(50);
  const [rivalProgress, setRivalProgress] = useState(0); // 0-100%
  const [userProgress, setUserProgress] = useState(0); // 0-100%
  const [rivalActive, setRivalActive] = useState(true);
  const duelIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Triggered when completing a task in the Arena
  const handleArenaTaskComplete = (taskId: string, difficulty: number, t: Task) => {
    const complexity = getWorkloadComplexity(t);
    const isCrit = t.difficulty >= 7 || complexity >= 10;
    const baseDmg = Math.round(complexity * 15);
    const dmg = isCrit ? Math.round(baseDmg * 1.5) : baseDmg;
    
    // Trigger animations
    setAttackAnimation(true);
    setTimeout(() => setAttackAnimation(false), 600);

    const dmgId = Math.random().toString();
    setDamageNumber({ id: dmgId, amount: dmg, isCrit });
    setTimeout(() => {
      setDamageNumber(null);
    }, 1500);

    onCompleteTask(taskId);

    // Compute nextHp safely outside of the setState callback
    const nextHp = Math.max(0, activeBoss.currentHp - dmg);

    if (nextHp === 0) {
      setBossDefeated(true);
      onAwardXp(activeBoss.rewardXp, `Defeated ${activeBoss.name}!`, activeBoss.badgeId);
      onAwardGold(activeBoss.rewardGold);
    } else {
      const critText = isCrit ? "CRITICAL STRIKE! " : "";
      onAwardXp(difficulty * 5 + (isCrit ? 15 : 0), `Attacked ${activeBoss.name} (${critText}Dealt ${dmg} DMG!)`);
      onAwardGold(difficulty * 3 + (isCrit ? 5 : 0));
    }

    setActiveBoss((prev) => ({ ...prev, currentHp: nextHp }));
  };

  const handleSelectBoss = (boss: Boss) => {
    setActiveBoss({ ...boss });
    setBossDefeated(false);
  };

  // --- PVP DUEL FUNCTIONS ---
  const startSearching = () => {
    setDuelStep("searching");
    setTimeout(() => {
      const rivals = ["FocusFighter_42", "ZenWarrior_99", "PomodoroEmpress", "GladiatorOfTime", "DeadlineConqueror"];
      setRivalName(rivals[Math.floor(Math.random() * rivals.length)] || "FocusFighter_42");
      setRivalXp(rpgStats.xp + Math.floor(Math.random() * 80) - 40);
      setDuelStep("ready");
    }, 2500);
  };

  const startDuel = () => {
    setDuelStep("active");
    setDuelTimeLeft(1500); // 25 mins
    setUserProgress(0);
    setRivalProgress(0);
    setRivalActive(true);
    setIsDuelTimerRunning(true);
  };

  // Run the competitive Pomodoro timer
  useEffect(() => {
    if (isDuelTimerRunning && duelStep === "active") {
      duelIntervalRef.current = setInterval(() => {
        setDuelTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(duelIntervalRef.current!);
            setIsDuelTimerRunning(false);
            setDuelStep("completed");
            onAwardXp(wager, "Won the Pomodoro Focus Duel! 🏆");
            onAwardGold(wager * 2);
            return 0;
          }

          // Random rival updates
          const increment = Math.random() > 0.4 ? 1 : 0;
          setRivalProgress((rp) => Math.min(100, rp + (increment * 100 / 1500)));

          // Simulate random rival drop-out risk (1% chance to lose connection to show real-time engagement)
          if (Math.random() < 0.0005) {
            setRivalActive(false);
          }

          return prev - 1;
        });

        setUserProgress((up) => {
          const nextVal = up + (100 / 1500);
          return Math.min(100, nextVal);
        });
      }, 1000);
    }

    return () => {
      if (duelIntervalRef.current) clearInterval(duelIntervalRef.current);
    };
  }, [isDuelTimerRunning, duelStep]);

  const forfeitDuel = () => {
    if (duelIntervalRef.current) clearInterval(duelIntervalRef.current);
    setIsDuelTimerRunning(false);
    setDuelStep("lobby");
    onAwardXp(-wager, "Forfeited Focus Duel");
    alert("You fled the arena! 50 XP has been deducted from your stats.");
  };

  const formatDuelTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const activeTodoTasks = tasks.filter((t) => !t.completed);

  return (
    <div id="focus-arena-panel" className="space-y-8 pb-12 animate-fade-in">
      {/* 1. Arena Intro Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-200 dark:border-slate-800 pb-4 gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Swords className="w-6 h-6 text-rose-500 animate-bounce" />
            Focus Gladiator Arena
          </h2>
          <p className="text-xs text-slate-500">
            Lock in your focus, wager resources, and battle academic/work deadlines to earn rewards.
          </p>
        </div>
      </div>

      {/* Grid: Boss Battles (Left) & PvP Duels (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* --- SECTION A: BOSS BATTLES --- */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-7xl font-sans opacity-10 pointer-events-none select-none">
            {activeBoss.avatar}
          </div>

          <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              <Zap className="w-4.5 h-4.5 text-amber-500" /> Active Boss Raid
            </h3>
            <span className="text-[10px] bg-red-100 text-red-700 dark:bg-red-950/30 font-black px-2.5 py-0.5 rounded-full uppercase">
              Campaign Battle
            </span>
          </div>

          {bossDefeated ? (
            <div className="text-center py-10 space-y-4">
              <div className="text-6xl">🏆</div>
              <h4 className="font-extrabold text-lg text-slate-900 dark:text-white">
                Victory! {activeBoss.name} Defeated!
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You successfully crushed your overarching deadline. You earned <b>{activeBoss.rewardXp} XP</b> and{" "}
                <b>{activeBoss.rewardGold} Focus Gold</b>!
              </p>
              <button
                onClick={() => setBossDefeated(false)}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition-all shadow-sm"
              >
                Fight Another Boss
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Active Boss Visual Block */}
              <div
                className={`relative p-5 bg-rose-50/50 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-950/30 rounded-2xl flex items-center gap-4 transition-all ${
                  attackAnimation ? "scale-95 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-shake" : ""
                }`}
              >
                <div className="text-5xl select-none relative">
                  {activeBoss.avatar}
                  {/* Hit visual flare */}
                  <AnimatePresence>
                    {attackAnimation && (
                      <motion.div
                        className="absolute inset-0 bg-rose-500/20 rounded-full blur-sm"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1.8, opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                      />
                    )}
                  </AnimatePresence>
                </div>
                <div className="flex-1 space-y-1">
                  <h4 className="font-black text-sm text-slate-900 dark:text-rose-300">{activeBoss.name}</h4>
                  <p className="text-[11px] text-slate-500 leading-normal">{activeBoss.description}</p>
                </div>

                {/* Floating Damage Number */}
                <AnimatePresence>
                  {damageNumber && (
                    <motion.div
                      key={damageNumber.id}
                      className={`absolute right-6 top-2 font-black pointer-events-none select-none drop-shadow-md flex flex-col items-center z-20 ${
                        damageNumber.isCrit 
                          ? "text-amber-500 text-xl font-extrabold sm:text-2xl" 
                          : "text-rose-600 text-base sm:text-lg"
                      }`}
                      initial={{ opacity: 0, y: 15, scale: 0.5, rotate: damageNumber.isCrit ? -10 : 0 }}
                      animate={{ opacity: 1, y: -25, scale: damageNumber.isCrit ? 1.4 : 1, rotate: damageNumber.isCrit ? 15 : -5 }}
                      exit={{ opacity: 0, scale: 0.8, y: -45 }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    >
                      <span className="flex items-center gap-1 leading-none">
                        {damageNumber.isCrit ? "💥 " : ""}
                        -{damageNumber.amount} HP
                        {damageNumber.isCrit ? " 💥" : ""}
                      </span>
                      {damageNumber.isCrit && (
                        <span className="text-[9px] uppercase tracking-wider bg-amber-500 text-white font-extrabold px-1.5 py-0.5 rounded shadow-sm leading-none mt-1">
                          CRITICAL STRIKE!
                        </span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Boss HP Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <span>🛡️ Workload Resistance</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      (Max Complexity: {activeBoss.maxHp} HP)
                    </span>
                  </span>
                  <span className="font-black text-rose-600 dark:text-rose-400 flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 fill-rose-500 animate-pulse" /> {activeBoss.currentHp} / {activeBoss.maxHp} HP
                  </span>
                </div>
                
                {/* Health bar track */}
                <div className="relative w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner border border-slate-200/40 dark:border-slate-700/30">
                  {/* Lagging damage bar (Classic RPG effect) */}
                  <motion.div
                    className="absolute top-0 left-0 h-full bg-amber-400 opacity-60"
                    initial={{ width: `${(activeBoss.currentHp / activeBoss.maxHp) * 100}%` }}
                    animate={{ width: `${(activeBoss.currentHp / activeBoss.maxHp) * 100}%` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                  />
                  
                  {/* Primary HP bar */}
                  <motion.div
                    className={`absolute top-0 left-0 h-full rounded-full bg-gradient-to-r ${
                      activeBoss.currentHp / activeBoss.maxHp < 0.3
                        ? "from-red-600 to-rose-500"
                        : activeBoss.currentHp / activeBoss.maxHp < 0.6
                        ? "from-amber-500 to-orange-500"
                        : "from-rose-600 to-red-500"
                    }`}
                    initial={{ width: `${(activeBoss.currentHp / activeBoss.maxHp) * 100}%` }}
                    animate={{ width: `${(activeBoss.currentHp / activeBoss.maxHp) * 100}%` }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />

                  {/* Critical Strike Flashing Overlay */}
                  <AnimatePresence>
                    {damageNumber?.isCrit && (
                      <motion.div
                        className="absolute inset-0 bg-white"
                        initial={{ opacity: 0.8 }}
                        animate={{ opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      />
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Slaying Queue (Attack with pending tasks) */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                  Your Combat Queue (Complete pending tasks to attack!)
                </p>

                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {activeTodoTasks.length === 0 ? (
                    <div className="p-4 border border-dashed rounded-xl text-center text-xs text-slate-400">
                      Combat Queue clear! Add tasks in Day Planner to unlock boss weapons.
                    </div>
                  ) : (
                    activeTodoTasks.map((t) => {
                      const complexity = getWorkloadComplexity(t);
                      const isCritReady = t.difficulty >= 7 || complexity >= 10;
                      const finalDmg = isCritReady ? Math.round(complexity * 15 * 1.5) : Math.round(complexity * 15);
                      return (
                        <div
                          key={t.id}
                          className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-xl flex items-center justify-between text-xs"
                        >
                          <div>
                            <h5 className="font-extrabold text-slate-900 dark:text-white leading-snug">{t.title}</h5>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1">
                              <span className="text-[9px] text-amber-600 font-bold bg-amber-50 dark:bg-amber-950/30 px-1.5 py-0.5 rounded-sm">
                                Complexity: {complexity}
                              </span>
                              <span className="text-[9px] text-slate-500 font-medium">
                                Diff: {t.difficulty}/10
                              </span>
                              {t.importance && (
                                <span className={`text-[9px] font-bold uppercase ${
                                  t.importance === "High" ? "text-red-500" : t.importance === "Medium" ? "text-amber-500" : "text-blue-500"
                                }`}>
                                  {t.importance}
                                </span>
                              )}
                              {isCritReady && (
                                <span className="text-[9px] bg-amber-500 text-white px-1.5 py-0.5 rounded font-black uppercase flex items-center gap-0.5 scale-90">
                                  ⚡ CRIT READY
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => handleArenaTaskComplete(t.id, t.difficulty || 5, t)}
                            className={`px-3.5 py-1.5 text-white font-extrabold text-[10px] rounded-lg transition-all flex items-center gap-1 shadow-sm ${
                              isCritReady
                                ? "bg-amber-500 hover:bg-amber-600 shadow-amber-500/15 animate-pulse"
                                : "bg-rose-600 hover:bg-rose-700 shadow-rose-500/10"
                            }`}
                          >
                            ⚔️ {isCritReady ? "CRIT STRIKE" : "Strike"} (-{finalDmg} HP)
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Bosses Select List */}
              <div className="space-y-2 pt-2 border-t dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Select Target Boss</p>
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {bossesList.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => handleSelectBoss(b)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                        activeBoss.id === b.id
                          ? "bg-rose-600 border-rose-600 text-white"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <span>{b.avatar}</span> {b.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* --- SECTION B: PVP FOCUS DUEL --- */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-6 shadow-sm flex flex-col justify-between">
          
          <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              <Users className="w-4.5 h-4.5 text-blue-500" /> Focus Duel (PvP Pomodoro)
            </h3>
            <span className="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-950/30 font-black px-2.5 py-0.5 rounded-full uppercase">
              Multiplayer Match
            </span>
          </div>

          {duelStep === "lobby" && (
            <div className="text-center py-10 space-y-4">
              <div className="text-5xl">⚔️</div>
              <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                Enter Competitive Focus Duel
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Wager <b>{wager} XP</b> in a real-time Pomodoro battle. Work in complete focus. If you navigate away or forfeit, your rival wins the pool!
              </p>

              <div className="flex items-center justify-center gap-3">
                <span className="text-xs font-bold text-slate-400">Wager Amount:</span>
                <div className="flex gap-1.5">
                  {[25, 50, 100].map((w) => (
                    <button
                      key={w}
                      onClick={() => setWager(w)}
                      className={`px-3 py-1 rounded-lg text-xs font-black transition-all ${
                        wager === w
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {w} XP
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={startSearching}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-2xl text-xs transition-all shadow-lg shadow-blue-500/10 flex items-center gap-2 mx-auto"
              >
                <Swords className="w-4 h-4" /> Find Focus Rival
              </button>
            </div>
          )}

          {duelStep === "searching" && (
            <div className="text-center py-12 space-y-4">
              <RefreshCw className="w-10 h-10 text-blue-600 animate-spin mx-auto" />
              <h4 className="font-extrabold text-base text-slate-900 dark:text-white">Searching Focus Lobbies...</h4>
              <p className="text-xs text-slate-400 italic">Matching with other active Time Guardians worldwide...</p>
            </div>
          )}

          {duelStep === "ready" && (
            <div className="p-5 bg-blue-50/50 dark:bg-blue-950/10 border border-blue-100 dark:border-blue-950/30 rounded-2xl space-y-4 text-center">
              <h4 className="font-black text-sm text-slate-900 dark:text-white">MATCH FOUND!</h4>
              
              <div className="flex items-center justify-around">
                {/* User */}
                <div className="text-center space-y-1">
                  <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-700 mx-auto border-2 border-indigo-500">
                    You
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">LVL {rpgStats.level}</p>
                </div>

                <span className="text-rose-500 font-extrabold text-xs">VS</span>

                {/* Rival */}
                <div className="text-center space-y-1">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center font-bold text-red-700 mx-auto border-2 border-red-500 animate-pulse">
                    Rival
                  </div>
                  <p className="text-xs font-black text-slate-800 dark:text-slate-200">{rivalName}</p>
                  <p className="text-[10px] text-slate-400">XP: {rivalXp}</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-blue-100 dark:border-blue-850/50 text-xs font-bold text-slate-600 dark:text-slate-350">
                Wager Pool: <span className="text-blue-600 font-black">{wager * 2} XP</span>
              </div>

              <button
                onClick={startDuel}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-90 text-white font-extrabold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-md"
              >
                <Play className="w-4 h-4 fill-white" /> Start 25-Min Duel Session
              </button>
            </div>
          )}

          {duelStep === "active" && (
            <div className="space-y-6">
              {/* Massive Countdown */}
              <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border text-center space-y-1">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">
                  Competitive Pomodoro Countdown
                </p>
                <h3 className="text-4xl font-black font-mono text-blue-600 dark:text-blue-400 animate-pulse">
                  {formatDuelTime(duelTimeLeft)}
                </h3>
              </div>

              {/* Progress Tracker */}
              <div className="space-y-4">
                {/* User */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[11px] font-bold">
                    <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-indigo-500" /> My Focus Progress
                    </span>
                    <span className="text-slate-900 dark:text-white font-mono">{Math.round(userProgress)}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${userProgress}%` }} />
                  </div>
                </div>

                {/* Rival */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[11px] font-bold">
                    <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-red-500" /> Rival: {rivalName}
                    </span>
                    <span className="text-slate-950 dark:text-white font-mono">{Math.round(rivalProgress)}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-350 ${rivalActive ? "bg-red-600" : "bg-slate-400"}`}
                      style={{ width: `${rivalProgress}%` }}
                    />
                  </div>
                  {!rivalActive && (
                    <span className="text-[9px] text-amber-500 font-bold block animate-bounce">
                      ⚠️ Warning: Rival seems unresponsive/idle! Maintain focus to lock in victory!
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={forfeitDuel}
                className="w-full py-2.5 border border-red-200 dark:border-red-950 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <Square className="w-3.5 h-3.5 fill-red-500" /> Abandon Duel (Forfeit Wager)
              </button>
            </div>
          )}

          {duelStep === "completed" && (
            <div className="text-center py-10 space-y-4">
              <div className="text-6xl">🏆</div>
              <h4 className="font-extrabold text-lg text-slate-900 dark:text-white">YOU WON THE DUEL!</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Rival was defeated! You held immaculate focus throughout the session. You claimed the wager pool of{" "}
                <b>{wager * 2} XP</b>!
              </p>
              <button
                onClick={() => setDuelStep("lobby")}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all shadow-sm"
              >
                Return to Arena Lobby
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
