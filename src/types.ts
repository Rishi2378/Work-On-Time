export interface Task {
  id: string;
  title: string;
  deadline: string; // ISO date string or yyyy-mm-dd
  difficulty: number; // 1-10
  estimatedEffort: number; // hours
  importance: "High" | "Medium" | "Low";
  completed: boolean;
  priorityScore?: number;
  riskLevel?: "Low" | "Medium" | "High";
  riskPercentage?: number;
  rationale?: string;
  smartNotification?: string;
  scheduleDay?: string; // Today, Tomorrow, Day 3
  scheduleSlot?: string; // e.g. 10:00 AM - 12:00 PM
  recommendedOrder?: number;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  category: string;
  milestones: Milestone[];
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  consistencyScore: number; // 0-100
  history: { [date: string]: boolean }; // e.g. "2026-06-22": true
}

export interface CoachNote {
  performanceSummary: string;
  improvementSuggestions: string[];
  recoveryStrategy: string;
  recommendedActionNext: string;
}

export interface Recommendation {
  recommendation: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  scientificRationale: string;
  suggestedAction: string;
  actionArg?: string;
}

export interface RPGStats {
  xp: number;
  level: number;
  rank: string;
  customTitle: string;
  badges: {
    id: string;
    title: string;
    description: string;
    icon: string;
    unlockedAt?: string;
  }[];
  gold: number;
  unlockedSkins: string[];
  unlockedFrames: string[];
  unlockedThemes: string[];
  activeSkin: string;
  activeFrame: string;
  activeTheme: string;
  frictionShields: number;
}


