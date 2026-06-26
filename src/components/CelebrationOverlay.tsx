import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Trophy, Star, CheckCircle, PlusCircle, Calendar, Coins, ArrowRight } from "lucide-react";
import { AnimatedCoin } from "./AnimatedEmoji";

interface Particle {
  id: number;
  x: number; // percentage left
  delay: number; // seconds
  duration: number; // seconds
  size: number; // pixels
  type: "emoji" | "paper";
  content: string; // emoji character or color hex
  rotation: number;
}

interface CelebrationOverlayProps {
  isOpen: boolean;
  type: "complete" | "create" | "sync" | null;
  title: string;
  subTitle: string;
  xpGained?: number;
  goldGained?: number;
  onClose: () => void;
}

const EMOJIS = ["🎉", "✨", "🏆", "🎯", "🚀", "🌟", "👏", "🥳", "🥇", "💪"];
const PAPERS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#06B6D4"];

export default function CelebrationOverlay({
  isOpen,
  type,
  title,
  subTitle,
  xpGained,
  goldGained,
  onClose
}: CelebrationOverlayProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  // Generate a random set of falling particles when opened
  useEffect(() => {
    if (isOpen) {
      const newParticles: Particle[] = [];
      const particleCount = 50;

      for (let i = 0; i < particleCount; i++) {
        const isEmoji = Math.random() > 0.45;
        const content = isEmoji
          ? EMOJIS[Math.floor(Math.random() * EMOJIS.length)]
          : PAPERS[Math.floor(Math.random() * PAPERS.length)];

        newParticles.push({
          id: i,
          x: Math.random() * 100, // horizontal spread
          delay: Math.random() * 2, // stagger entry
          duration: 3 + Math.random() * 3, // speed variation
          size: isEmoji ? 16 + Math.random() * 16 : 8 + Math.random() * 12,
          type: isEmoji ? "emoji" : "paper",
          content,
          rotation: Math.random() * 360
        });
      }
      setParticles(newParticles);

      // Auto-close celebration after 6 seconds
      const timer = setTimeout(() => {
        onClose();
      }, 6000);

      return () => clearTimeout(timer);
    } else {
      setParticles([]);
    }
  }, [isOpen, type]);

  if (!isOpen) return null;

  // Visual highlights depending on celebration type
  const getHeaderStyle = () => {
    switch (type) {
      case "complete":
        return {
          bgColor: "bg-emerald-50 dark:bg-emerald-950/40",
          textColor: "text-emerald-600 dark:text-emerald-400",
          iconColor: "text-emerald-500",
          icon: <CheckCircle className="w-12 h-12" />,
          borderColor: "border-emerald-200/50 dark:border-emerald-800/50",
          shadowColor: "shadow-emerald-500/10"
        };
      case "create":
        return {
          bgColor: "bg-blue-50 dark:bg-blue-950/40",
          textColor: "text-blue-600 dark:text-blue-400",
          iconColor: "text-blue-500",
          icon: <PlusCircle className="w-12 h-12" />,
          borderColor: "border-blue-200/50 dark:border-blue-800/50",
          shadowColor: "shadow-blue-500/10"
        };
      case "sync":
        return {
          bgColor: "bg-indigo-50 dark:bg-indigo-950/40",
          textColor: "text-indigo-600 dark:text-indigo-400",
          iconColor: "text-indigo-500",
          icon: <Calendar className="w-12 h-12" />,
          borderColor: "border-indigo-200/50 dark:border-indigo-800/50",
          shadowColor: "shadow-indigo-500/10"
        };
      default:
        return {
          bgColor: "bg-slate-50 dark:bg-slate-950/40",
          textColor: "text-slate-600 dark:text-slate-400",
          iconColor: "text-slate-500",
          icon: <Sparkles className="w-12 h-12" />,
          borderColor: "border-slate-200/50 dark:border-slate-800/50",
          shadowColor: "shadow-slate-500/10"
        };
    }
  };

  const style = getHeaderStyle();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden pointer-events-none select-none">
      {/* Background Dimming Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm pointer-events-auto"
        onClick={onClose}
      />

      {/* RAINFALL ANIMATION CONTAINER */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ y: -50, x: `${p.x}vw`, opacity: 0, rotate: p.rotation }}
            animate={{
              y: "110vh",
              opacity: [0, 1, 1, 0],
              rotate: p.rotation + 720,
              x: [`${p.x}vw`, `${p.x + (Math.random() * 10 - 5)}vw`]
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              ease: "linear",
              repeat: 0
            }}
            className="absolute top-0 pointer-events-none"
            style={{
              width: p.size,
              height: p.size,
              zIndex: 60
            }}
          >
            {p.type === "emoji" ? (
              <span style={{ fontSize: `${p.size}px` }}>{p.content}</span>
            ) : (
              <div
                className="rounded-sm"
                style={{
                  width: "100%",
                  height: "100%",
                  backgroundColor: p.content,
                  transform: Math.random() > 0.5 ? "skewX(15deg)" : "skewX(-15deg)"
                }}
              />
            )}
          </motion.div>
        ))}
      </div>

      {/* GLOWING CELEBRATION MODAL CARD (Canva & Gemini-inspired) */}
      <motion.div
        initial={{ scale: 0.85, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 15, opacity: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300, delay: 0.1 }}
        className={`relative max-w-md w-[92%] bg-white dark:bg-slate-900 border ${style.borderColor} rounded-[2.5rem] p-8 shadow-2xl ${style.shadowColor} text-center space-y-6 pointer-events-auto z-55`}
      >
        {/* Animated Background Sparks */}
        <div className="absolute -inset-1 rounded-[2.5rem] bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 opacity-20 blur-xl group-hover:opacity-100 transition duration-1000 -z-10 animate-pulse"></div>

        {/* Floating Top Badge */}
        <div className="absolute -top-10 left-1/2 transform -translate-x-1/2">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
            className={`w-20 h-20 ${style.bgColor} rounded-full border ${style.borderColor} shadow-lg flex items-center justify-center ${style.textColor}`}
          >
            {style.icon}
          </motion.div>
        </div>

        <div className="pt-8 space-y-2">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-gradient-to-r from-amber-500 to-yellow-500 text-white shadow-sm"
          >
            <Star className="w-3 h-3 fill-current" /> Milestones Met
          </motion.div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {subTitle}
          </p>
        </div>

        {/* Dynamic Rewards & Earnings Display */}
        {(xpGained !== undefined || goldGained !== undefined) && (
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-950/60 rounded-3xl border border-slate-100 dark:border-slate-800/80"
          >
            {xpGained !== undefined && (
              <div className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-900/30">
                <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-black text-lg">
                  <Trophy className="w-4.5 h-4.5 text-blue-500" />
                  <span>+{xpGained}</span>
                </div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">RPG Experience</span>
              </div>
            )}
            {goldGained !== undefined && (
              <div className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-900/30">
                <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-black text-lg">
                  <AnimatedCoin size="md" />
                  <span>+{goldGained}</span>
                </div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">Focus Gold</span>
              </div>
            )}
          </motion.div>
        )}

        {/* Sparkle details */}
        <div className="flex items-center justify-center gap-2 text-slate-400 text-xs">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-spin" />
          <span className="italic">Keep riding the momentum wave!</span>
          <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
        </div>

        {/* Footer actions */}
        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-black rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            <span>Awesome, Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Auto Close Timer Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-b-[2.5rem] overflow-hidden">
          <motion.div
            initial={{ width: "100%" }}
            animate={{ width: "0%" }}
            transition={{ duration: 6, ease: "linear" }}
            className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500"
          />
        </div>
      </motion.div>
    </div>
  );
}
