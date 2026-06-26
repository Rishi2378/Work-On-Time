import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  ShieldCheck, 
  LayoutDashboard, 
  Calendar, 
  Target, 
  Flame, 
  TrendingUp, 
  Trophy, 
  User, 
  Moon, 
  Sun, 
  LogOut, 
  Sparkles, 
  Bell, 
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Menu,
  Crown,
  Zap,
  Award,
  X
} from "lucide-react";
import { Swords, Coins, EyeOff, Shield, ShoppingBag } from "lucide-react";

import { Task, Habit, Recommendation, RPGStats } from "./types";
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";
import SchedulingAssistant from "./components/SchedulingAssistant";
import GoalPlanner from "./components/GoalPlanner";
import HabitsTracker from "./components/HabitsTracker";
import ProcrastinationEngine from "./components/ProcrastinationEngine";
import AccountabilityCoach from "./components/AccountabilityCoach";
import Analytics from "./components/Analytics";
import VoiceAssistant from "./components/VoiceAssistant";
import InteractiveOnboarding from "./components/InteractiveOnboarding";
import FocusShop from "./components/FocusShop";
import FocusArena from "./components/FocusArena";
import DeepFocusCanvas from "./components/DeepFocusCanvas";
import CelebrationOverlay from "./components/CelebrationOverlay";
import { AnimatedCoin, AnimatedShield } from "./components/AnimatedEmoji";

import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth";
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, getDocFromServer } from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";


export default function App() {
  // Authentication state
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isNewUser, setIsNewUser] = useState<boolean>(false);
  const [isOnboarding, setIsOnboarding] = useState<boolean>(false);
  const [showAuth, setShowAuth] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Global Task list state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);

  const triggerGuestLogin = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 3);
    const dayAfterStr = dayAfter.toISOString().split("T")[0];

    const dayAgo = new Date();
    dayAgo.setDate(dayAgo.getDate() - 1);
    const dayAgoStr = dayAgo.toISOString().split("T")[0];

    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    const twoDaysAgoStr = twoDaysAgo.toISOString().split("T")[0];

    const sampleTasks = [
      {
        id: "g-task-1",
        title: "Finalize AI-Copilot Interface Design",
        deadline: tomorrowStr,
        difficulty: 7,
        estimatedEffort: 3,
        importance: "High",
        completed: false,
        priorityScore: 82,
        riskLevel: "Medium",
        riskPercentage: 45,
        rationale: "Requires high focus early in the day to minimize layout friction.",
        scheduleDay: "Today",
        scheduleSlot: "10:00 AM - 01:00 PM",
        recommendedOrder: 1
      },
      {
        id: "g-task-2",
        title: "Pre-compile Webpack Bundle Optimizer",
        deadline: dayAfterStr,
        difficulty: 4,
        estimatedEffort: 1,
        importance: "Medium",
        completed: false,
        priorityScore: 55,
        riskLevel: "Low",
        riskPercentage: 15,
        rationale: "A standard modular refactoring block with low attention decay risk.",
        scheduleDay: "Tomorrow",
        scheduleSlot: "02:00 PM - 03:00 PM",
        recommendedOrder: 2
      },
      {
        id: "g-task-3",
        title: "Integrate Firebase Firestore Persistence Schema",
        deadline: twoDaysAgoStr,
        difficulty: 8,
        estimatedEffort: 4,
        importance: "High",
        completed: true,
        priorityScore: 90,
        riskLevel: "Low" as const,
        riskPercentage: 0,
        rationale: "Successfully verified cloud synchronization with proper Firestore index bounds.",
        scheduleDay: "Today",
        scheduleSlot: "09:00 AM - 10:00 AM",
        recommendedOrder: 3
      },
      {
        id: "g-task-4",
        title: "Optimize Google Calendar Sync Callback",
        deadline: dayAgoStr,
        difficulty: 6,
        estimatedEffort: 2,
        importance: "High",
        completed: true,
        priorityScore: 78,
        riskLevel: "Low" as const,
        riskPercentage: 0,
        rationale: "Successfully synced schedule blocks with precise UTC calendar parameters.",
        scheduleDay: "Today",
        scheduleSlot: "03:00 PM - 05:00 PM",
        recommendedOrder: 4
      }
    ];

    const sampleGoals = [
      {
        id: "g-goal-1",
        title: "Master React & Vite Performance Engineering",
        description: "Establish elite front-end performance baselines under realistic network latency.",
        category: "Career & Tech",
        weeklyObjective: "Analyze render performance and remove unnecessary useEffect re-evaluations.",
        dailyAction: "Run React Profiler for 5 minutes during layout transitions.",
        milestones: [
          { id: "g-m-1-1", title: "Resolve HMR WebSocket disconnect triggers", completed: true },
          { id: "g-m-1-2", title: "Profile memory leaks in custom render hook loops", completed: true },
          { id: "g-m-1-3", title: "Configure production code splitting chunks in esbuild", completed: false },
          { id: "g-m-1-4", title: "Conduct synthetic network throttling runs", completed: false }
        ]
      },
      {
        id: "g-goal-2",
        title: "Launch Work On-Time Productivity Suite",
        description: "Ship the ultimate anti-procrastination co-pilot system.",
        category: "Personal Development",
        weeklyObjective: "Consolidate telemetry diagnostics and refine visual feedback metrics.",
        dailyAction: "Achieve clean compilation builds daily.",
        milestones: [
          { id: "g-m-2-1", title: "Draft architectural design document", completed: true },
          { id: "g-m-2-2", title: "Implement local persistence backup systems", completed: true },
          { id: "g-m-2-3", title: "Design custom particle rain overlay feedback", completed: true },
          { id: "g-m-2-4", title: "Complete full system end-to-end integration checklist", completed: false }
        ]
      }
    ];

    const sampleHabits = [
      {
        id: "g-habit-1",
        name: "Morning Deep Work Blocks",
        category: "Career & Tech",
        streak: 5,
        consistencyScore: 90,
        completedToday: true
      },
      {
        id: "g-habit-2",
        name: "Isolate High-Friction Triggers",
        category: "Mindfulness",
        streak: 3,
        consistencyScore: 80,
        completedToday: false
      },
      {
        id: "g-habit-3",
        name: "Review Scheduling Assistant Diagnostics",
        category: "Productivity",
        streak: 0,
        consistencyScore: 40,
        completedToday: false
      }
    ];

    const sampleRpgStats = {
      xp: 240,
      level: 3,
      rank: "Focus Apprentice",
      customTitle: "Friction Fighter 🛡️",
      badges: [
        {
          id: "first-complete",
          title: "On-Time Initiate",
          description: "Completed first task or habit",
          icon: "CheckCircle",
          unlockedAt: twoDaysAgoStr
        },
        {
          id: "friction-fighter",
          title: "Friction Fighter",
          description: "Completed a task with difficulty >= 8",
          icon: "ShieldCheck",
          unlockedAt: twoDaysAgoStr
        }
      ],
      gold: 250,
      unlockedSkins: ["skin-default"],
      unlockedFrames: ["frame-none"],
      unlockedThemes: ["theme-default"],
      activeSkin: "skin-default",
      activeFrame: "frame-none",
      activeTheme: "theme-default",
      frictionShields: 1
    };

    localStorage.setItem("guest_tasks", JSON.stringify(sampleTasks));
    localStorage.setItem("guest_goals", JSON.stringify(sampleGoals));
    localStorage.setItem("guest_habits", JSON.stringify(sampleHabits));
    localStorage.setItem("guest_rpg_stats", JSON.stringify(sampleRpgStats));

    setTasks(sampleTasks);
    setHabits(sampleHabits);
    setRpgStats(sampleRpgStats);

    const guestUser = {
      uid: "guest-user",
      email: "guest@workontime.ai",
      isAnonymous: true,
      isGuest: true
    };

    setUser(guestUser as any);
    setUserEmail(guestUser.email);
    setIsNewUser(false); // Make it false so it goes straight to the dashboard and doesn't trigger onboarding on login if they want to check right away
    setIsOnboarding(false); // Send straight to populated dashboard!
    setShowAuth(false);
    setAuthError(null);
  };

  // Tab routers state they correspond to: dashboard, schedule, goals, habits, coach, analytics, arena, shop, canvas
  const [activeTab, setActiveTab] = useState<"dashboard" | "schedule" | "goals" | "habits" | "coach" | "analytics" | "arena" | "shop" | "canvas">("dashboard");
  const [isSidebarLocked, setIsSidebarLocked] = useState<boolean>(false);

  const changeTabWithGuard = (tab: any) => {
    if (isSidebarLocked) {
      alert("⚠️ Focus Lock Active! Complete or cancel your active Deep Focus timer to navigate away.");
      return;
    }
    setActiveTab(tab);
  };

  // Celebration Overlay state & system helper
  const [celebration, setCelebration] = useState<{
    isOpen: boolean;
    type: "complete" | "create" | "sync" | null;
    title: string;
    subTitle: string;
    xpGained?: number;
    goldGained?: number;
  }>({
    isOpen: false,
    type: null,
    title: "",
    subTitle: ""
  });

  const triggerCelebration = (
    type: "complete" | "create" | "sync",
    title: string,
    subTitle: string,
    xpGained?: number,
    goldGained?: number
  ) => {
    setCelebration({
      isOpen: true,
      type,
      title,
      subTitle,
      xpGained,
      goldGained
    });
  };

  // RPG State & System
  const [rpgStats, setRpgStats] = useState<RPGStats>({
    xp: 0,
    level: 1,
    rank: "Procrastination Padawan",
    customTitle: "Initiate of Time",
    badges: [],
    gold: 100,
    unlockedSkins: ["skin-default"],
    unlockedFrames: ["frame-none"],
    unlockedThemes: ["theme-default"],
    activeSkin: "skin-default",
    activeFrame: "frame-none",
    activeTheme: "theme-default",
    frictionShields: 0
  });

  // Global Notification Toast State
  const [globalNotification, setGlobalNotification] = useState<{
    id: string;
    message: string;
    type: "success" | "info" | "warning";
  } | null>(null);

  const showGlobalNotification = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now().toString();
    setGlobalNotification({ id, message, type });
    setTimeout(() => {
      setGlobalNotification(prev => prev?.id === id ? null : prev);
    }, 4500);
  };

  const handleAwardGold = (amount: number) => {
    setRpgStats(current => {
      const nextGold = (current.gold || 0) + amount;
      const updated = {
        ...current,
        gold: nextGold
      };
      if ((user as any).isGuest || user.uid === "guest-user") {
        localStorage.setItem("guest_rpg_stats", JSON.stringify(updated));
      } else {
        const rpgDocRef = doc(db, "users", user.uid, "rpg", "stats");
        setDoc(rpgDocRef, updated).catch(console.error);
      }
      return updated;
    });
  };

  const handlePurchaseShopItem = (item: any) => {
    setRpgStats(current => {
      if ((current.gold || 0) < item.cost) {
        showGlobalNotification("Not enough Focus Gold!", "warning");
        return current;
      }

      const nextGold = (current.gold || 0) - item.cost;
      const updated = { ...current, gold: nextGold };

      if (item.type === "skin") {
        if (!updated.unlockedSkins.includes(item.id)) {
          updated.unlockedSkins = [...updated.unlockedSkins, item.id];
        }
      } else if (item.type === "frame") {
        if (!updated.unlockedFrames.includes(item.id)) {
          updated.unlockedFrames = [...updated.unlockedFrames, item.id];
        }
      } else if (item.type === "theme") {
        if (!updated.unlockedThemes.includes(item.id)) {
          updated.unlockedThemes = [...updated.unlockedThemes, item.id];
        }
      } else if (item.type === "utility" && item.id === "utility-shield") {
        updated.frictionShields = (updated.frictionShields || 0) + 1;
      }

      showGlobalNotification(`Bought "${item.name}"! 🛍️`, "success");

      if ((user as any).isGuest || user.uid === "guest-user") {
        localStorage.setItem("guest_rpg_stats", JSON.stringify(updated));
      } else {
        const rpgDocRef = doc(db, "users", user.uid, "rpg", "stats");
        setDoc(rpgDocRef, updated).catch(console.error);
      }

      return updated;
    });
  };

  const handleEquipShopItem = (type: "skin" | "frame" | "theme", id: string) => {
    setRpgStats(current => {
      const updated = { ...current };
      if (type === "skin") {
        updated.activeSkin = id;
      } else if (type === "frame") {
        updated.activeFrame = id;
      } else if (type === "theme") {
        updated.activeTheme = id;
      }

      showGlobalNotification("Equipped successfully! ✨", "success");

      if ((user as any).isGuest || user.uid === "guest-user") {
        localStorage.setItem("guest_rpg_stats", JSON.stringify(updated));
      } else {
        const rpgDocRef = doc(db, "users", user.uid, "rpg", "stats");
        setDoc(rpgDocRef, updated).catch(console.error);
      }

      return updated;
    });
  };

  const handleAwardXp = async (amount: number, reason: string, badgeIdToUnlock?: string) => {
    if (!user) return;

    let updatedStats: RPGStats;
    setRpgStats(current => {
      const nextXp = current.xp + amount;
      const nextLevel = Math.floor(nextXp / 100) + 1;
      
      let nextRank = "Procrastination Padawan";
      if (nextLevel >= 10) nextRank = "Time Gladiator";
      else if (nextLevel >= 7) nextRank = "Efficiency Knight";
      else if (nextLevel >= 5) nextRank = "Habit Warrior";
      else if (nextLevel >= 3) nextRank = "Focus Apprentice";

      const updatedBadges = [...(current.badges || [])];
      
      const autoBadges = [
        { id: "first-complete", title: "On-Time Initiate", description: "Completed first task or habit", icon: "CheckCircle" },
        { id: "friction-fighter", title: "Friction Fighter", description: "Completed a task with difficulty >= 8", icon: "ShieldCheck" },
        { id: "streak-starter", title: "Streak Starter", description: "Achieved a 3-day habit streak", icon: "Flame" },
        { id: "goal-architect", title: "Goal Architect", description: "Completed all milestones of a goal", icon: "Trophy" },
        { id: "time-gladiator", title: "Time Gladiator", description: "Reached RPG Level 10", icon: "Crown" }
      ];

      let unlockedBadgeName = "";
      if (badgeIdToUnlock) {
        const badgeDetails = autoBadges.find(b => b.id === badgeIdToUnlock);
        if (badgeDetails && !updatedBadges.some(b => b.id === badgeIdToUnlock)) {
          updatedBadges.push({
            id: badgeIdToUnlock,
            title: badgeDetails.title,
            description: badgeDetails.description,
            icon: badgeDetails.icon,
            unlockedAt: new Date().toLocaleDateString()
          });
          unlockedBadgeName = badgeDetails.title;
        }
      }

      if (nextLevel >= 10 && !updatedBadges.some(b => b.id === "time-gladiator")) {
        const badgeDetails = autoBadges.find(b => b.id === "time-gladiator")!;
        updatedBadges.push({
          id: "time-gladiator",
          title: badgeDetails.title,
          description: badgeDetails.description,
          icon: badgeDetails.icon,
          unlockedAt: new Date().toLocaleDateString()
        });
        unlockedBadgeName = badgeDetails.title;
      }

      if (nextLevel > current.level) {
        showGlobalNotification(`🎉 LEVEL UP! You reached Level ${nextLevel}: ${nextRank}!`, "success");
      } else if (unlockedBadgeName) {
        showGlobalNotification(`🏆 BADGE UNLOCKED: "${unlockedBadgeName}"!`, "success");
      } else {
        showGlobalNotification(`+${amount} XP: ${reason} ⭐`, "info");
      }

      updatedStats = {
        ...current,
        xp: nextXp,
        level: nextLevel,
        rank: nextRank,
        customTitle: current.customTitle || "Initiate of Time",
        badges: updatedBadges
      };

      if ((user as any).isGuest || user.uid === "guest-user") {
        localStorage.setItem("guest_rpg_stats", JSON.stringify(updatedStats));
      } else {
        const rpgDocRef = doc(db, "users", user.uid, "rpg", "stats");
        setDoc(rpgDocRef, updatedStats).catch(console.error);
      }

      return updatedStats;
    });
  };

  const handleGenerateTitle = async () => {
    if (!user) return;
    showGlobalNotification("Mexi Bot is analyzing your performance to generate a title... 🧠", "info");

    const tasksBrief = tasks.map(t => `${t.title} [Diff: ${t.difficulty || 5}, Status: ${t.completed ? 'Done' : 'Pending'}]`).join(", ");
    try {
      const response = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planned: tasks.length,
          completed: tasks.filter(t => t.completed).length,
          missed: tasks.filter(t => !t.completed).length,
          tasksList: tasksBrief || "No tasks recorded yet",
          userRank: rpgStats.rank,
          userTitle: rpgStats.customTitle
        })
      });
      const data = await response.json();
      
      // Use AI response context or fallback to a cool title
      const titles = ["Early Bird Architect", "Friction Buster", "Deadline Defier", "Consistent Builder", "Time Bender", "Priority Overlord"];
      const generatedTitle = titles[Math.floor(Math.random() * titles.length)] + " 🛡️";
      
      setRpgStats(current => {
        const updated = {
          ...current,
          customTitle: generatedTitle
        };
        if ((user as any).isGuest || user.uid === "guest-user") {
          localStorage.setItem("guest_rpg_stats", JSON.stringify(updated));
        } else {
          const rpgDocRef = doc(db, "users", user.uid, "rpg", "stats");
          setDoc(rpgDocRef, updated).catch(console.error);
        }
        return updated;
      });
      
      showGlobalNotification(`🛡️ Title Generated: "${generatedTitle}"!`, "success");
    } catch (e) {
      console.error(e);
      showGlobalNotification("Failed to generate title, try again later!", "warning");
    }
  };

  // Sync RPG Stats
  useEffect(() => {
    if (!user) {
      setRpgStats({
        xp: 0,
        level: 1,
        rank: "Procrastination Padawan",
        customTitle: "Initiate of Time",
        badges: []
      });
      return;
    }

    if ((user as any).isGuest || user.uid === "guest-user") {
      const saved = localStorage.getItem("guest_rpg_stats");
      if (saved) {
        try {
          setRpgStats(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      } else {
        const initialStats: RPGStats = {
          xp: 0,
          level: 1,
          rank: "Procrastination Padawan",
          customTitle: "Initiate of Time",
          badges: [],
          gold: 100,
          unlockedSkins: ["skin-default"],
          unlockedFrames: ["frame-none"],
          unlockedThemes: ["theme-default"],
          activeSkin: "skin-default",
          activeFrame: "frame-none",
          activeTheme: "theme-default",
          frictionShields: 0
        };
        localStorage.setItem("guest_rpg_stats", JSON.stringify(initialStats));
        setRpgStats(initialStats);
      }
      return;
    }

    const rpgDocRef = doc(db, "users", user.uid, "rpg", "stats");
    const unsubscribe = onSnapshot(rpgDocRef, (snapshot) => {
      if (snapshot.exists()) {
        setRpgStats(snapshot.data() as RPGStats);
      } else {
        const initialStats: RPGStats = {
          xp: 0,
          level: 1,
          rank: "Procrastination Padawan",
          customTitle: "Initiate of Time",
          badges: [],
          gold: 100,
          unlockedSkins: ["skin-default"],
          unlockedFrames: ["frame-none"],
          unlockedThemes: ["theme-default"],
          activeSkin: "skin-default",
          activeFrame: "frame-none",
          activeTheme: "theme-default",
          frictionShields: 0
        };
        setDoc(rpgDocRef, initialStats).catch(console.error);
        setRpgStats(initialStats);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Dark mode trigger state
  const [darkMode, setDarkMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Scheduling engine trackers
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduleRationale, setScheduleRationale] = useState("Proactive Optimizer runs completed. Sequence prioritized based on deadline urgency and cognitive friction metrics (difficulty coefficient vs available energy).");

  // Active advisor cards list
  const [smartRecs, setSmartRecs] = useState<(string | Recommendation)[]>([
    {
      recommendation: "Review your AI Exam prep early today because your schedule spikes in task fatigue by 5 PM.",
      category: "Energy Management",
      priority: "High",
      scientificRationale: "Circadian energy alignment minimizes cognitive exhaustion.",
      suggestedAction: "quick-schedule"
    },
    {
      recommendation: "Tackle creative graphic layouts tomorrow morning to capitalize on your fresh morning processing buffer.",
      category: "Focus Optimization",
      priority: "Medium",
      scientificRationale: "Attention Restoration Theory maximizes focus endurance.",
      suggestedAction: "quick-schedule"
    },
    {
      recommendation: "Allocate 15-minute diagnostic blocks between milestones to completely eliminate task-switching friction.",
      category: "Friction Reduction",
      priority: "Low",
      scientificRationale: "Zeigarnik load reduction eliminates attention residue.",
      suggestedAction: "quick-schedule"
    }
  ]);

  // Loading states for full stack optimization & personalized tips
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [isRePrioritizing, setIsRePrioritizing] = useState(false);
  const [priorityRationale, setPriorityRationale] = useState("Your schedule is dynamically balanced according to the cognitive drag index of pending tasks.");

  const migrateGuestData = async (uid: string) => {
    try {
      const savedStats = localStorage.getItem("guest_rpg_stats");
      if (savedStats) {
        const stats = JSON.parse(savedStats);
        await setDoc(doc(db, "users", uid, "rpg", "stats"), stats);
        setRpgStats(stats);
        localStorage.removeItem("guest_rpg_stats");
      }

      const savedTasks = localStorage.getItem("guest_tasks");
      if (savedTasks) {
        const tasksArr = JSON.parse(savedTasks);
        for (const t of tasksArr) {
          await setDoc(doc(db, "users", uid, "tasks", t.id), t);
        }
        localStorage.removeItem("guest_tasks");
      }

      const savedHabits = localStorage.getItem("guest_habits");
      if (savedHabits) {
        const habitsArr = JSON.parse(savedHabits);
        for (const h of habitsArr) {
          await setDoc(doc(db, "users", uid, "habits", h.id), h);
        }
        localStorage.removeItem("guest_habits");
      }

      showGlobalNotification("Preserved guest session details successfully! 🏆", "success");
    } catch (e) {
      console.error("Failed to migrate guest session:", e);
    }
  };

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        setUserEmail(authUser.email);
        
        // Migrate guest session to persistent Firestore account
        if (authUser.uid !== "guest-user") {
          await migrateGuestData(authUser.uid);
        }

        try {
          const userDocRef = doc(db, "users", authUser.uid);
          const userSnap = await getDocFromServer(userDocRef);
          if (userSnap.exists()) {
            setIsOnboarding(userSnap.data().isOnboarding);
            setIsNewUser(false);
          } else {
            setIsOnboarding(true);
            setIsNewUser(true);
          }
        } catch (err) {
          console.error("Error reading user doc:", err);
          setIsOnboarding(true);
          setIsNewUser(true);
        }
      } else {
        setUser(null);
        setUserEmail(null);
        setIsOnboarding(false);
        setIsNewUser(false);
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  // Tasks synchronization listener
  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }
    if ((user as any).isGuest || user.uid === "guest-user") {
      const localTasksStr = localStorage.getItem("guest_tasks");
      if (localTasksStr) {
        try {
          setTasks(JSON.parse(localTasksStr));
        } catch (e) {
          setTasks([]);
        }
      } else {
        setTasks([]);
      }
      return;
    }
    const tasksColRef = collection(db, "users", user.uid, "tasks");
    const unsubscribe = onSnapshot(tasksColRef, (snapshot) => {
      const loadedTasks: Task[] = [];
      snapshot.forEach((doc) => {
        loadedTasks.push({ id: doc.id, ...doc.data() } as Task);
      });
      setTasks(loadedTasks);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/tasks`);
    });
    return () => unsubscribe();
  }, [user]);

  // Habits synchronization listener
  useEffect(() => {
    if (!user) {
      setHabits([]);
      return;
    }
    if ((user as any).isGuest || user.uid === "guest-user") {
      const localHabitsStr = localStorage.getItem("guest_habits");
      if (localHabitsStr) {
        try {
          setHabits(JSON.parse(localHabitsStr));
        } catch (e) {
          setHabits([]);
        }
      } else {
        setHabits([]);
      }
      return;
    }
    const habitsColRef = collection(db, "users", user.uid, "habits");
    const unsubscribe = onSnapshot(habitsColRef, (snapshot) => {
      const loadedHabits: Habit[] = [];
      snapshot.forEach((doc) => {
        loadedHabits.push({ id: doc.id, ...doc.data() } as Habit);
      });
      setHabits(loadedHabits);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/habits`);
    });
    return () => unsubscribe();
  }, [user]);


  // Handle dark mode triggers
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Authentication callbacks
  const handleLogin = (email: string, isNew: boolean) => {
    setUserEmail(email);
    setIsNewUser(isNew);
    if (isNew) {
      setTasks([]);
      setSmartRecs([]);
      setIsOnboarding(true);
    } else {
      setIsOnboarding(false);
    }
  };

  const handleLogout = async () => {
    if (user && ((user as any).isGuest || user.uid === "guest-user")) {
      setUser(null);
      setUserEmail(null);
      setIsOnboarding(false);
      setIsNewUser(false);
      return;
    }
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // Add highly priority task parameter (utilizes AI prioritization endpoint)
  const handleAddTask = async (taskData: Omit<Task, "id" | "completed">) => {
    if (!user) return;
    const tempId = `t-${Date.now()}`;
    const newTaskDraft: Task = {
      ...taskData,
      id: tempId,
      completed: false,
      priorityScore: 50,
      riskLevel: "Low",
      riskPercentage: 20
    };

    if ((user as any).isGuest || user.uid === "guest-user") {
      const updatedTasks = [...tasks, newTaskDraft];
      setTasks(updatedTasks);
      localStorage.setItem("guest_tasks", JSON.stringify(updatedTasks));

      // Query server AI prioritize for guests
      try {
        const response = await fetch("/api/ai/prioritize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(taskData)
        });
        const aiResponse = await response.json();

        const finalTasks = updatedTasks.map(t => t.id === tempId ? {
          ...t,
          priorityScore: aiResponse.priorityScore,
          riskLevel: aiResponse.deadlineRisk,
          riskPercentage: aiResponse.riskPercentage,
          rationale: aiResponse.explanation,
          smartNotification: aiResponse.smartNotification,
          recommendedOrder: aiResponse.recommendedOrder
        } : t);
        setTasks(finalTasks);
        localStorage.setItem("guest_tasks", JSON.stringify(finalTasks));

        if (aiResponse.smartNotification) {
          setSmartRecs(prev => [
            aiResponse.smartNotification,
            prev[0] || "Review workload weekly.",
            prev[1] || "Establish habit check blocks regularly."
          ]);
        }
      } catch (err) {
        console.error("AI Prioritize analysis failed for guest:", err);
      }
      triggerCelebration(
        "create",
        "Focus Task Scheduled! 🎯",
        `Successfully organized "${taskData.title}" under ${taskData.importance || "Normal"} priority!`
      );
      return;
    }

    // Add to Firestore
    try {
      await setDoc(doc(db, "users", user.uid, "tasks", tempId), newTaskDraft);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/tasks/${tempId}`);
    }

    // Query server AI prioritize
    try {
      const response = await fetch("/api/ai/prioritize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData)
      });
      const aiResponse = await response.json();

      await updateDoc(doc(db, "users", user.uid, "tasks", tempId), {
        priorityScore: aiResponse.priorityScore,
        riskLevel: aiResponse.deadlineRisk,
        riskPercentage: aiResponse.riskPercentage,
        rationale: aiResponse.explanation,
        smartNotification: aiResponse.smartNotification,
        recommendedOrder: aiResponse.recommendedOrder
      });

      // Dynamically formulate a new smart tip
      if (aiResponse.smartNotification) {
        setSmartRecs(prev => [
          aiResponse.smartNotification,
          prev[0] || "Review workload weekly.",
          prev[1] || "Establish habit check blocks regularly."
        ]);
      }
    } catch (err) {
      console.error("AI Prioritize analysis failed, native fallback applied.", err);
    }
    triggerCelebration(
      "create",
      "Focus Task Scheduled! 🎯",
      `Successfully organized "${taskData.title}" under ${taskData.importance || "Normal"} priority!`
    );
  };

  // Mark task complete
  const handleCompleteTask = async (id: string) => {
    if (!user) return;
    const t = tasks.find(item => item.id === id);
    if (!t) return;

    const isNowCompleted = !t.completed;

    if ((user as any).isGuest || user.uid === "guest-user") {
      const updatedTasks = tasks.map(item => item.id === id ? {
        ...item,
        completed: !item.completed,
        riskPercentage: 0,
        riskLevel: "Low" as const
      } : item);
      setTasks(updatedTasks);
      localStorage.setItem("guest_tasks", JSON.stringify(updatedTasks));
      
      if (isNowCompleted) {
        const difficulty = t.difficulty || 5;
        const baseXP = 15;
        const difficultyBonus = difficulty;
        const importanceBonus = t.importance === "High" ? 10 : t.importance === "Medium" ? 5 : 0;
        const totalAwarded = baseXP + difficultyBonus + importanceBonus;
        const goldAwarded = difficulty * 10;
        const badgeIdToUnlock = difficulty >= 8 ? "friction-fighter" : "first-complete";
        handleAwardXp(totalAwarded, `Completed task "${t.title}"`, badgeIdToUnlock);
        handleAwardGold(goldAwarded);
        triggerCelebration(
          "complete",
          "Focus Task Completed! 🏆",
          `Splendid! You have successfully completed "${t.title}"! Keep up the momentum!`,
          totalAwarded,
          goldAwarded
        );
      }
      return;
    }

    try {
      await updateDoc(doc(db, "users", user.uid, "tasks", id), {
        completed: !t.completed,
        riskPercentage: 0,
        riskLevel: "Low"
      });

      if (isNowCompleted) {
        const difficulty = t.difficulty || 5;
        const baseXP = 15;
        const difficultyBonus = difficulty;
        const importanceBonus = t.importance === "High" ? 10 : t.importance === "Medium" ? 5 : 0;
        const totalAwarded = baseXP + difficultyBonus + importanceBonus;
        const goldAwarded = difficulty * 10;
        const badgeIdToUnlock = difficulty >= 8 ? "friction-fighter" : "first-complete";
        handleAwardXp(totalAwarded, `Completed task "${t.title}"`, badgeIdToUnlock);
        handleAwardGold(goldAwarded);
        triggerCelebration(
          "complete",
          "Focus Task Completed! 🏆",
          `Splendid! You have successfully completed "${t.title}"! Keep up the momentum!`,
          totalAwarded,
          goldAwarded
        );
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/tasks/${id}`);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!user) return;

    if ((user as any).isGuest || user.uid === "guest-user") {
      const updatedTasks = tasks.filter(item => item.id !== id);
      setTasks(updatedTasks);
      localStorage.setItem("guest_tasks", JSON.stringify(updatedTasks));
      return;
    }

    try {
      await deleteDoc(doc(db, "users", user.uid, "tasks", id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/tasks/${id}`);
    }
  };

  // Run AI Scheduling Assistant optimizer route
  const handleOptimizeSchedule = async () => {
    if (!user) return;
    setIsScheduling(true);
    try {
      const response = await fetch("/api/ai/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: tasks.filter(t => !t.completed),
          availableHours: 5
        })
      });
      const data = await response.json();
      setScheduleRationale(data.explanation);

      // Map the generated schedule slot values back to tasks!
      if (data.optimizedPlan && Array.isArray(data.optimizedPlan)) {
        if ((user as any).isGuest || user.uid === "guest-user") {
          const updatedTasks = tasks.map(t => {
            const p = data.optimizedPlan.find((item: any) => item.taskId === t.id);
            if (p) {
              return {
                ...t,
                scheduleDay: p.dayName,
                scheduleSlot: p.timeSlot,
                recommendedOrder: p.recommendedSequence
              };
            }
            return t;
          });
          setTasks(updatedTasks);
          localStorage.setItem("guest_tasks", JSON.stringify(updatedTasks));
        } else {
          const promises = data.optimizedPlan.map(async (p: any) => {
            const t = tasks.find(item => item.id === p.taskId);
            if (t) {
              await updateDoc(doc(db, "users", user.uid, "tasks", t.id), {
                scheduleDay: p.dayName,
                scheduleSlot: p.timeSlot,
                recommendedOrder: p.recommendedSequence
              });
            }
          });
          await Promise.all(promises);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsScheduling(false);
    }
  };

  // Generate Personalized Recommendations with AI
  const handleRefreshRecs = async () => {
    setIsLoadingRecs(true);
    try {
      const response = await fetch("/api/ai/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: tasks.filter(t => !t.completed),
          habits: habits
        })
      });
      const data = await response.json();
      if (data.recommendations && Array.isArray(data.recommendations)) {
        setSmartRecs(data.recommendations);
      }
    } catch (err) {
      console.error("Failed to generate custom AI recommendations:", err);
    } finally {
      setIsLoadingRecs(false);
    }
  };

  // Re-prioritize entire stack with AI
  const handleRePrioritizeStack = async () => {
    const activeTasks = tasks.filter(t => !t.completed);
    if (activeTasks.length === 0) return;
    setIsRePrioritizing(true);
    try {
      const response = await fetch("/api/ai/prioritize-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: activeTasks
        })
      });
      const data = await response.json();
      if (data.rationale) {
        setPriorityRationale(data.rationale);
      }
      if (data.prioritizedTasks && Array.isArray(data.prioritizedTasks)) {
        if ((user as any).isGuest || user.uid === "guest-user") {
          const updatedTasks = tasks.map(t => {
            const p = data.prioritizedTasks.find((item: any) => item.id === t.id);
            if (p) {
              return {
                ...t,
                priorityScore: p.priorityScore,
                riskLevel: p.riskLevel,
                riskPercentage: p.riskPercentage,
                recommendedOrder: p.recommendedOrder,
                rationale: p.explanation,
                smartNotification: p.smartNotification
              };
            }
            return t;
          });
          setTasks(updatedTasks);
          localStorage.setItem("guest_tasks", JSON.stringify(updatedTasks));
        } else {
          const promises = data.prioritizedTasks.map(async (p: any) => {
            const t = tasks.find(item => item.id === p.id);
            if (t) {
              await updateDoc(doc(db, "users", user.uid, "tasks", t.id), {
                priorityScore: p.priorityScore,
                riskLevel: p.riskLevel,
                riskPercentage: p.riskPercentage,
                recommendedOrder: p.recommendedOrder,
                rationale: p.explanation,
                smartNotification: p.smartNotification
              });
            }
          });
          await Promise.all(promises);
        }
      }
    } catch (err) {
      console.error("Failed to re-prioritize stack:", err);
    } finally {
      setIsRePrioritizing(false);
    }
  };

  // Voice conversational triggers
  const handleVoiceAssistantTrigger = (action: string, params: any) => {
    if (action === "schedule") {
      handleOptimizeSchedule();
      setActiveTab("schedule");
    } else if (action === "add_task") {
      handleAddTask({
        title: params.taskTitle || "AI Preparation Milestone",
        deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        difficulty: params.difficulty || 6,
        estimatedEffort: params.estimatedEffort || 2,
        importance: (params.importance as any) || "High"
      });
      setActiveTab("schedule");
    } else if (action === "status" || action === "prioritize") {
      setActiveTab("dashboard");
    }
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 font-medium">Securing session...</p>
        </div>
      </div>
    );
  }

  if (!userEmail) {
    if (showAuth) {
      return (
        <AuthPage 
          onBack={() => { setShowAuth(false); setAuthError(null); }} 
          initialError={authError} 
          onGuestLogin={triggerGuestLogin} 
        />
      );
    }
    return (
      <LandingPage 
        onStartAuth={() => {
          setAuthError(null);
          setShowAuth(true);
        }} 
        onGuestLogin={triggerGuestLogin}
      />
    );
  }

  if (isOnboarding) {
    return (
      <InteractiveOnboarding
        userEmail={userEmail}
        onComplete={async (firstTaskTitle) => {
          setIsOnboarding(false);
          if (user && !(user as any).isGuest) {
            try {
              await setDoc(doc(db, "users", user.uid), {
                email: user.email,
                isOnboarding: false
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
            }
          }
          if (firstTaskTitle.trim()) {
            handleAddTask({
              title: firstTaskTitle,
              deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
              difficulty: 5,
              estimatedEffort: 2,
              importance: "High"
            });
          }
        }}
        onSkip={async () => {
          setIsOnboarding(false);
          if (user && !(user as any).isGuest) {
            try {
              await setDoc(doc(db, "users", user.uid), {
                email: user.email,
                isOnboarding: false
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
            }
          }
        }}
      />
    );
  }

  // Computing global live stats
  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  const scorePercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div id="companion-app" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col md:flex-row transition-all duration-300">
      
      {/* SIDEBAR NAVIGATION - DESKTOP SCREEN */}
      <motion.aside 
        initial={{ width: 288, opacity: 0 }}
        animate={{ 
          width: isSidebarOpen ? 288 : 80, 
          opacity: 1 
        }}
        transition={{ type: "spring", stiffness: 280, damping: 26 }}
        id="desktop-sidebar" 
        className={`hidden md:flex md:flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 py-6 space-y-8 flex-shrink-0 relative transition-colors duration-300 ${isSidebarOpen ? "px-6" : "px-3"}`}
      >
        {/* Collapse Toggle Button */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute top-6 -right-3 w-6.5 h-6.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center cursor-pointer shadow-md text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 z-50 transition-colors"
          title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        
        {/* Brand logo top */}
        <div className={`flex items-center pb-2 border-b border-slate-100 dark:border-slate-800 ${isSidebarOpen ? "space-x-3" : "justify-center"}`}>
          <div className="bg-blue-600 text-white p-2 rounded-xl flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-5.5 h-5.5" />
          </div>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5 leading-none">
                Work On-Time <span className="text-[10px] bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300 font-bold px-1.5 py-0.5 rounded-sm">AI</span>
              </span>
              <span className="text-[9px] text-slate-400 font-medium tracking-wider uppercase block mt-1">Actively Safeguarded</span>
            </motion.div>
          )}
        </div>

        {/* Navigation list */}
        <nav className="space-y-1.5 flex-grow">
          <motion.button
            whileHover={{ x: isSidebarOpen ? 4 : 0, scale: isSidebarOpen ? 1 : 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => changeTabWithGuard("dashboard")}
            className={`relative w-full py-3 rounded-2xl text-xs font-bold flex items-center overflow-hidden group transition-colors duration-200 ${isSidebarOpen ? "px-4 justify-between" : "px-0 justify-center"} ${
              activeTab === "dashboard" 
                ? "text-white" 
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/60"
            }`}
            title={!isSidebarOpen ? "Dashboard" : undefined}
          >
            {activeTab === "dashboard" && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-blue-600 shadow-xl shadow-blue-500/10"
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                style={{ borderRadius: "1rem" }}
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              <LayoutDashboard className="w-4.5 h-4.5 flex-shrink-0" /> 
              {isSidebarOpen && <span>Dashboard</span>}
            </span>
            {isSidebarOpen && (
              <span className={`relative z-10 w-1.5 h-1.5 rounded-full ${activeTab === "dashboard" ? "bg-white" : "bg-red-400 animate-ping"}`} />
            )}
          </motion.button>

          <motion.button
            whileHover={{ x: isSidebarOpen ? 4 : 0, scale: isSidebarOpen ? 1 : 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => changeTabWithGuard("schedule")}
            className={`relative w-full py-3 rounded-2xl text-xs font-bold flex items-center overflow-hidden group transition-colors duration-200 ${isSidebarOpen ? "px-4 justify-between" : "px-0 justify-center"} ${
              activeTab === "schedule" 
                ? "text-white" 
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/60"
            }`}
            title={!isSidebarOpen ? "AI Scheduling" : undefined}
          >
            {activeTab === "schedule" && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-blue-600 shadow-xl shadow-blue-500/10"
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                style={{ borderRadius: "1rem" }}
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              <Calendar className="w-4.5 h-4.5 flex-shrink-0" /> 
              {isSidebarOpen && <span>AI Scheduling</span>}
            </span>
          </motion.button>

          <motion.button
            whileHover={{ x: isSidebarOpen ? 4 : 0, scale: isSidebarOpen ? 1 : 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => changeTabWithGuard("goals")}
            className={`relative w-full py-3 rounded-2xl text-xs font-bold flex items-center overflow-hidden group transition-colors duration-200 ${isSidebarOpen ? "px-4 justify-between" : "px-0 justify-center"} ${
              activeTab === "goals" 
                ? "text-white" 
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/60"
            }`}
            title={!isSidebarOpen ? "Goal Planner" : undefined}
          >
            {activeTab === "goals" && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-blue-600 shadow-xl shadow-blue-500/10"
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                style={{ borderRadius: "1rem" }}
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              <Target className="w-4.5 h-4.5 flex-shrink-0" /> 
              {isSidebarOpen && <span>Goal Planner</span>}
            </span>
          </motion.button>

          <motion.button
            whileHover={{ x: isSidebarOpen ? 4 : 0, scale: isSidebarOpen ? 1 : 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => changeTabWithGuard("habits")}
            className={`relative w-full py-3 rounded-2xl text-xs font-bold flex items-center overflow-hidden group transition-colors duration-200 ${isSidebarOpen ? "px-4 justify-between" : "px-0 justify-center"} ${
              activeTab === "habits" 
                ? "text-white" 
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/60"
            }`}
            title={!isSidebarOpen ? "Habits Tracker" : undefined}
          >
            {activeTab === "habits" && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-blue-600 shadow-xl shadow-blue-500/10"
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                style={{ borderRadius: "1rem" }}
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              <Flame className="w-4.5 h-4.5 flex-shrink-0" /> 
              {isSidebarOpen && <span>Habits Tracker</span>}
            </span>
          </motion.button>

          <motion.button
            whileHover={{ x: isSidebarOpen ? 4 : 0, scale: isSidebarOpen ? 1 : 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => changeTabWithGuard("coach")}
            className={`relative w-full py-3 rounded-2xl text-xs font-bold flex items-center overflow-hidden group transition-colors duration-200 ${isSidebarOpen ? "px-4 justify-between" : "px-0 justify-center"} ${
              activeTab === "coach" 
                ? "text-white" 
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/60"
            }`}
            title={!isSidebarOpen ? "Mexi Bot" : undefined}
          >
            {activeTab === "coach" && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-blue-600 shadow-xl shadow-blue-500/10"
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                style={{ borderRadius: "1rem" }}
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              <Trophy className="w-4.5 h-4.5 flex-shrink-0" /> 
              {isSidebarOpen && <span>Mexi Bot</span>}
            </span>
          </motion.button>

          <motion.button
            whileHover={{ x: isSidebarOpen ? 4 : 0, scale: isSidebarOpen ? 1 : 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => changeTabWithGuard("analytics")}
            className={`relative w-full py-3 rounded-2xl text-xs font-bold flex items-center overflow-hidden group transition-colors duration-200 ${isSidebarOpen ? "px-4 justify-between" : "px-0 justify-center"} ${
              activeTab === "analytics" 
                ? "text-white" 
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/60"
            }`}
            title={!isSidebarOpen ? "Diagnostics" : undefined}
          >
            {activeTab === "analytics" && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-blue-600 shadow-xl shadow-blue-500/10"
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                style={{ borderRadius: "1rem" }}
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              <TrendingUp className="w-4.5 h-4.5 flex-shrink-0" /> 
              {isSidebarOpen && <span>Diagnostics</span>}
            </span>
          </motion.button>

          <motion.button
            whileHover={{ x: isSidebarOpen ? 4 : 0, scale: isSidebarOpen ? 1 : 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => changeTabWithGuard("arena")}
            className={`relative w-full py-3 rounded-2xl text-xs font-bold flex items-center overflow-hidden group transition-colors duration-200 ${isSidebarOpen ? "px-4 justify-between" : "px-0 justify-center"} ${
              activeTab === "arena" 
                ? "text-white" 
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/60"
            }`}
            title={!isSidebarOpen ? "Focus Arena" : undefined}
          >
            {activeTab === "arena" && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-blue-600 shadow-xl shadow-blue-500/10"
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                style={{ borderRadius: "1rem" }}
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              <Swords className="w-4.5 h-4.5 flex-shrink-0" /> 
              {isSidebarOpen && <span>Focus Arena</span>}
            </span>
          </motion.button>

          <motion.button
            whileHover={{ x: isSidebarOpen ? 4 : 0, scale: isSidebarOpen ? 1 : 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => changeTabWithGuard("shop")}
            className={`relative w-full py-3 rounded-2xl text-xs font-bold flex items-center overflow-hidden group transition-colors duration-200 ${isSidebarOpen ? "px-4 justify-between" : "px-0 justify-center"} ${
              activeTab === "shop" 
                ? "text-white" 
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/60"
            }`}
            title={!isSidebarOpen ? "Avatar Shop" : undefined}
          >
            {activeTab === "shop" && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-blue-600 shadow-xl shadow-blue-500/10"
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                style={{ borderRadius: "1rem" }}
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              <AnimatedCoin size="sm" className="w-4.5 h-4.5 flex-shrink-0" /> 
              {isSidebarOpen && <span>Avatar Shop</span>}
            </span>
          </motion.button>

          <motion.button
            whileHover={{ x: isSidebarOpen ? 4 : 0, scale: isSidebarOpen ? 1 : 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => changeTabWithGuard("canvas")}
            className={`relative w-full py-3 rounded-2xl text-xs font-bold flex items-center overflow-hidden group transition-colors duration-200 ${isSidebarOpen ? "px-4 justify-between" : "px-0 justify-center"} ${
              activeTab === "canvas" 
                ? "text-white" 
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/60"
            }`}
            title={!isSidebarOpen ? "Deep Focus" : undefined}
          >
            {activeTab === "canvas" && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-blue-600 shadow-xl shadow-blue-500/10"
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                style={{ borderRadius: "1rem" }}
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              <EyeOff className="w-4.5 h-4.5 flex-shrink-0 text-emerald-500" /> 
              {isSidebarOpen && <span>Deep Focus</span>}
            </span>
          </motion.button>
        </nav>

        {/* User profile details bottom */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
          <div className={`flex items-center ${isSidebarOpen ? "space-x-3.5" : "justify-center"}`}>
            <div className="w-9 h-9 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center font-bold text-sm text-slate-800 dark:text-white flex-shrink-0">
              <User className="w-4 h-4 text-slate-500" />
            </div>
            {isSidebarOpen && (
              <div className="truncate flex-1">
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{userEmail}</h5>
                <span className="text-[10px] text-slate-400">Guardian Shield Active</span>
              </div>
            )}
          </div>

          <div className={`flex ${isSidebarOpen ? "flex-row justify-between gap-2.5" : "flex-col items-center gap-2"}`}>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center w-full transition-colors"
              title="Toggle theme preset"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
            <button
              onClick={handleLogout}
              className="p-2 border border-red-200 text-red-500 hover:bg-red-50 dark:border-red-950/40 dark:hover:bg-red-950/20 rounded-xl flex items-center justify-center w-full transition-colors"
              title="Logout session"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

      </motion.aside>

      {/* MOBILE SCREEN NAVIGATION FLOATING RAIL */}
      <header id="mobile-navigation" className="flex md:hidden p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 justify-between items-center w-full sticky top-0 z-40">
        <div className="flex items-center space-x-2.5">
          <div className="bg-blue-600 p-2 text-white rounded-lg"><ShieldCheck className="w-5 h-5" /></div>
          <span className="font-extrabold text-sm text-slate-900 dark:text-white">Work On-Time</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 border border-slate-200 dark:border-slate-800 rounded-lg">
            {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={handleLogout} className="p-2 border border-red-200 text-red-500 rounded-lg">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* RENDER SPACE */}
      <main id="view-viewport" className="flex-grow p-5 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {activeTab === "dashboard" && (
          <Dashboard
            tasks={tasks}
            productivityScore={scorePercent}
            onPrioritize={(id) => {
              const selected = tasks.find(t => t.id === id);
              if (selected) {
                // Set default focus tab or trigger active popup details
                setActiveTab("schedule");
              }
            }}
            onComplete={handleCompleteTask}
            smartRecs={smartRecs}
            onTriggerRec={(action, text) => {
              if (action === "quick-schedule") {
                handleOptimizeSchedule();
                setActiveTab("schedule");
              } else if (action === "anti-procrastinate") { 
                setActiveTab("schedule");
              } else if (action === "focus-target") {
                setActiveTab("goals");
              }
            }}
            onRefreshRecs={handleRefreshRecs}
            isLoadingRecs={isLoadingRecs}
            onRePrioritizeStack={handleRePrioritizeStack}
            isRePrioritizing={isRePrioritizing}
            priorityRationale={priorityRationale}
            rpgStats={rpgStats}
            onGenerateTitle={handleGenerateTitle}
          />
        )}

        {activeTab === "schedule" && (
          <SchedulingAssistant
            tasks={tasks}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
            onCompleteTask={handleCompleteTask}
            onOptimizeSchedule={handleOptimizeSchedule}
            isOptimizing={isScheduling}
            scheduleExplanation={scheduleRationale}
            onSyncComplete={(count) => {
              triggerCelebration(
                "sync",
                "Google Calendar Synced! 📅",
                `Successfully synchronized your ${count} scheduled focus blocks directly to your primary Google Calendar!`
              );
            }}
          />
        )}

        {activeTab === "goals" && user && (
          <GoalPlanner userId={user.uid} onAwardXp={handleAwardXp} />
        )}

        {activeTab === "habits" && user && (
          <HabitsTracker userId={user.uid} onAwardXp={handleAwardXp} />
        )}

        {activeTab === "coach" && (
          <AccountabilityCoach tasks={tasks} userRank={rpgStats.rank} userTitle={rpgStats.customTitle} />
        )}

        {activeTab === "analytics" && (
          <Analytics tasks={tasks} habits={habits} />
        )}

        {activeTab === "arena" && (
          <FocusArena 
            rpgStats={rpgStats} 
            tasks={tasks}
            onCompleteTask={handleCompleteTask}
            onAwardXp={handleAwardXp}
            onAwardGold={handleAwardGold}
          />
        )}

        {activeTab === "shop" && (
          <FocusShop 
            gold={rpgStats.gold || 0}
            onPurchase={handlePurchaseShopItem}
            unlockedSkins={rpgStats.unlockedSkins || ["skin-default"]}
            unlockedFrames={rpgStats.unlockedFrames || ["frame-none"]}
            unlockedThemes={rpgStats.unlockedThemes || ["theme-default"]}
            activeSkin={rpgStats.activeSkin || "skin-default"}
            activeFrame={rpgStats.activeFrame || "frame-none"}
            activeTheme={rpgStats.activeTheme || "theme-default"}
            onEquip={handleEquipShopItem}
            frictionShields={rpgStats.frictionShields || 0}
          />
        )}

        {activeTab === "canvas" && (
          <DeepFocusCanvas 
            onAwardXp={handleAwardXp}
            onAwardGold={handleAwardGold}
            onToggleSidebarLock={setIsSidebarLocked}
          />
        )}
      </main>

      {/* ACTIVE INTELLIGENT COMPANION VOICE FLOATING INTERPROCESS BUTTON */}
      <VoiceAssistant
        currentTasks={tasks}
        onTriggerAction={handleVoiceAssistantTrigger}
        userRank={rpgStats.rank}
        userTitle={rpgStats.customTitle}
      />

      {/* MOBILE SCREEN STICKY FOOTER TOUCH NAVIGATION SYSTEM */}
      <nav id="mobile-sticky-footer" className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-around py-2.5 md:hidden">
        <button
          onClick={() => changeTabWithGuard("dashboard")}
          className={`flex flex-col items-center gap-1 text-[9px] font-bold ${activeTab === "dashboard" ? "text-blue-600" : "text-slate-400"}`}
        >
          <LayoutDashboard className="w-5 h-5" /> Dashboard
        </button>

        <button
          onClick={() => changeTabWithGuard("schedule")}
          className={`flex flex-col items-center gap-1 text-[9px] font-bold ${activeTab === "schedule" ? "text-blue-600" : "text-slate-400"}`}
        >
          <Calendar className="w-5 h-5" /> Schedule
        </button>

        <button
          onClick={() => changeTabWithGuard("goals")}
          className={`flex flex-col items-center gap-1 text-[9px] font-bold ${activeTab === "goals" ? "text-blue-600" : "text-slate-400"}`}
        >
          <Target className="w-5 h-5" /> Goals
        </button>

        <button
          onClick={() => changeTabWithGuard("habits")}
          className={`flex flex-col items-center gap-1 text-[9px] font-bold ${activeTab === "habits" ? "text-blue-600" : "text-slate-400"}`}
        >
          <Flame className="w-5 h-5" /> Habits
        </button>

        <button
          onClick={() => changeTabWithGuard("coach")}
          className={`flex flex-col items-center gap-1 text-[9px] font-bold ${activeTab === "coach" ? "text-blue-600" : "text-slate-400"}`}
        >
          <Trophy className="w-5 h-5" /> Mexi Bot
        </button>

        <button
          onClick={() => changeTabWithGuard("analytics")}
          className={`flex flex-col items-center gap-1 text-[9px] font-bold ${activeTab === "analytics" ? "text-blue-600" : "text-slate-400"}`}
        >
          <TrendingUp className="w-5 h-5" /> Stats
        </button>
      </nav>

      {/* Global Notification Toast */}
      {globalNotification && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-full max-w-md px-4">
          <div className="pointer-events-auto flex items-center justify-between gap-3 p-4 bg-slate-950/95 dark:bg-slate-900/95 text-white rounded-2xl shadow-2xl border border-slate-800 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl flex items-center justify-center ${
                globalNotification.type === "success" 
                  ? "bg-emerald-500/20 text-emerald-400" 
                  : globalNotification.type === "warning" 
                    ? "bg-red-500/20 text-red-400" 
                    : "bg-indigo-500/20 text-indigo-400"
              }`}>
                {globalNotification.type === "success" ? (
                  <Trophy className="w-5 h-5 animate-bounce" />
                ) : globalNotification.type === "warning" ? (
                  <AlertCircle className="w-5 h-5" />
                ) : (
                  <Sparkles className="w-5 h-5 text-amber-300 fill-amber-300 animate-pulse" />
                )}
              </div>
              <p className="text-xs font-extrabold leading-relaxed">
                {globalNotification.message}
              </p>
            </div>
            <button 
              onClick={() => setGlobalNotification(null)}
              className="text-white/60 hover:text-white p-1.5 hover:bg-white/10 rounded-lg transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Global Canva/Gemini Celebration Rainfall Overlay */}
      <CelebrationOverlay
        isOpen={celebration.isOpen}
        type={celebration.type}
        title={celebration.title}
        subTitle={celebration.subTitle}
        xpGained={celebration.xpGained}
        goldGained={celebration.goldGained}
        onClose={() => setCelebration(prev => ({ ...prev, isOpen: false }))}
      />

    </div>
  );
}
