import React from "react";
import { Coins, Shield, Sparkles, Paintbrush, User, Check, Palette, ShieldCheck } from "lucide-react";
import { AnimatedCoin, AnimatedShield } from "./AnimatedEmoji";

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  type: "skin" | "frame" | "theme" | "utility";
  visual: string; // Tailwind bg color, border, or icon
}

interface FocusShopProps {
  gold: number;
  onPurchase: (item: ShopItem) => void;
  unlockedSkins: string[];
  unlockedFrames: string[];
  unlockedThemes: string[];
  activeSkin: string;
  activeFrame: string;
  activeTheme: string;
  onEquip: (type: "skin" | "frame" | "theme", id: string) => void;
  frictionShields: number;
}

export const SHOP_ITEMS: ShopItem[] = [
  // Skins
  { id: "skin-default", name: "Classic Mexi", description: "The original helpful steel companion.", cost: 0, type: "skin", visual: "bg-blue-600" },
  { id: "skin-cyberpunk", name: "Cyberpunk Mexi", description: "Neon pink accents with retro-futuristic plating.", cost: 150, type: "skin", visual: "bg-pink-600 border-2 border-cyan-400" },
  { id: "skin-zen", name: "Cozy Zen Mexi", description: "Organic bamboo green finish with calming aura.", cost: 200, type: "skin", visual: "bg-emerald-600 border-2 border-teal-200" },
  { id: "skin-gold", name: "Imperial Gold Mexi", description: "A solid-gold luxury plating for master focus gladiator.", cost: 500, type: "skin", visual: "bg-amber-500 border-2 border-yellow-300 animate-pulse" },

  // Frames
  { id: "frame-none", name: "No Frame", description: "Keep it simple and focused.", cost: 0, type: "frame", visual: "border-transparent" },
  { id: "frame-neon", name: "Neon Cyber Aura", description: "Double-pulsing cyan and magenta frame.", cost: 100, type: "frame", visual: "border-4 border-cyan-500 shadow-[0_0_10px_#06b6d4]" },
  { id: "frame-royal", name: "Royal Crown", description: "Sophisticated deep indigo frame with gold studs.", cost: 180, type: "frame", visual: "border-4 border-indigo-700 shadow-[0_0_8px_#4338ca]" },
  { id: "frame-champion", name: "Gladiator Crown", description: "Pulsing gold and ruby gladiator border.", cost: 350, type: "frame", visual: "border-4 border-rose-500 animate-bounce" },

  // Themes
  { id: "theme-default", name: "Gladiator Arena", description: "The default light/dark slate interface.", cost: 0, type: "theme", visual: "bg-slate-200 dark:bg-slate-900" },
  { id: "theme-cyber", name: "Retro Cyberpunk", description: "Vibrant neon pink and cyan dark workspace.", cost: 250, type: "theme", visual: "bg-slate-950 text-cyan-400 border border-pink-500" },
  { id: "theme-zen", name: "Cozy Zen Library", description: "Soothing sage green and cream tones.", cost: 300, type: "theme", visual: "bg-stone-100 dark:bg-stone-900 border border-emerald-500" },

  // Utilities
  { id: "utility-shield", name: "Streak Friction Shield", description: "Protects any habit streak from resetting on a missed day.", cost: 80, type: "utility", visual: "bg-gradient-to-r from-blue-500 to-indigo-600" },
];

export default function FocusShop({
  gold,
  onPurchase,
  unlockedSkins,
  unlockedFrames,
  unlockedThemes,
  activeSkin,
  activeFrame,
  activeTheme,
  onEquip,
  frictionShields,
}: FocusShopProps) {
  const isUnlocked = (item: ShopItem) => {
    if (item.type === "skin") return unlockedSkins.includes(item.id);
    if (item.type === "frame") return unlockedFrames.includes(item.id);
    if (item.type === "theme") return unlockedThemes.includes(item.id);
    return false;
  };

  const isActive = (item: ShopItem) => {
    if (item.type === "skin") return activeSkin === item.id;
    if (item.type === "frame") return activeFrame === item.id;
    if (item.type === "theme") return activeTheme === item.id;
    return false;
  };

  return (
    <div id="focus-shop-panel" className="space-y-6 pb-12 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-200 dark:border-slate-800 pb-4 gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <AnimatedCoin size="lg" />
            Focus Gold & Avatar Shop
          </h2>
          <p className="text-xs text-slate-500">
            Earn Focus Gold by completing tasks and habits. Spend them to unlock cosmetic upgrades or Friction Shields.
          </p>
        </div>

        {/* Currency Display */}
        <div className="flex items-center gap-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200/50 dark:border-amber-900/40 px-4 py-2.5 rounded-2xl shadow-sm">
          <div className="flex items-center gap-1.5">
            <AnimatedCoin size="md" />
            <span className="text-sm font-black text-amber-700 dark:text-amber-400">{gold} Gold</span>
          </div>
          <div className="w-px h-6 bg-amber-200 dark:bg-amber-800" />
          <div className="flex items-center gap-1.5">
            <AnimatedShield size="md" />
            <span className="text-sm font-black text-indigo-700 dark:text-indigo-400">{frictionShields} Shields</span>
          </div>
        </div>
      </div>

      {/* Grid of Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Utilities & Boosts */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-4 shadow-xs">
          <h3 className="font-extrabold text-xs text-indigo-600 uppercase tracking-widest font-mono flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Power-Ups & Utility
          </h3>
          <div className="space-y-4">
            {SHOP_ITEMS.filter((i) => i.type === "utility").map((item) => (
              <div
                key={item.id}
                className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className={`p-3 rounded-xl text-white ${item.visual} flex items-center justify-center`}>
                    <AnimatedShield size="lg" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-white">{item.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">{item.description}</p>
                    <p className="text-[10px] text-indigo-600 font-extrabold uppercase mt-1">Currently owned: {frictionShields}</p>
                  </div>
                </div>
                <button
                  onClick={() => onPurchase(item)}
                  disabled={gold < item.cost}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs whitespace-nowrap self-end sm:self-auto"
                >
                  Buy: {item.cost} Gold
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Live Preview of Equipped Avatar */}
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between shadow-xs">
          <h3 className="font-extrabold text-xs text-slate-500 uppercase tracking-widest font-mono">My Live Avatar Profile</h3>
          <div className="flex flex-col items-center justify-center py-6 space-y-3">
            {/* The Avatar Frame Frame */}
            <div
              className={`w-28 h-28 rounded-full flex items-center justify-center p-1.5 transition-all duration-300 ${
                SHOP_ITEMS.find((f) => f.id === activeFrame)?.visual || "border-transparent"
              }`}
            >
              {/* The Skin Layer */}
              <div
                className={`w-full h-full rounded-full flex items-center justify-center text-white font-extrabold text-3xl shadow-md transition-all duration-300 ${
                  SHOP_ITEMS.find((s) => s.id === activeSkin)?.visual || "bg-blue-600"
                }`}
              >
                <User className="w-12 h-12 text-white" />
              </div>
            </div>

            <div className="text-center">
              <span className="text-[10px] bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full">
                Equipped Status
              </span>
              <p className="text-sm font-black text-slate-800 dark:text-white mt-1">
                {SHOP_ITEMS.find((s) => s.id === activeSkin)?.name}
              </p>
              <p className="text-xs text-slate-500">
                Frame: {SHOP_ITEMS.find((f) => f.id === activeFrame)?.name}
              </p>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 text-center italic">
            Equipped items display prominently inside your Arena combat layout!
          </p>
        </div>
      </div>

      {/* Cosmetics Catalog Grid */}
      <div className="space-y-6">
        {/* Skins Catalog */}
        <div className="space-y-3">
          <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1">
            <Paintbrush className="w-4 h-4 text-purple-500" /> Mexi Bot Plating Skins
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SHOP_ITEMS.filter((i) => i.type === "skin").map((item) => {
              const unlocked = isUnlocked(item);
              const active = isActive(item);

              return (
                <div
                  key={item.id}
                  className={`p-4 bg-white dark:bg-slate-900 border rounded-2xl flex flex-col justify-between gap-3 shadow-xs transition-all ${
                    active ? "border-purple-500 ring-2 ring-purple-500/20" : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <div className="space-y-2">
                    <div className={`w-10 h-10 rounded-full ${item.visual} flex items-center justify-center shadow-inner`}>
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white">{item.name}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    {active ? (
                      <span className="w-full py-1.5 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 text-[10px] font-black uppercase rounded-lg flex items-center justify-center gap-1 border border-purple-100 dark:border-purple-900">
                        <Check className="w-3.5 h-3.5" /> Equipped
                      </span>
                    ) : unlocked ? (
                      <button
                        onClick={() => onEquip("skin", item.id)}
                        className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold rounded-lg transition-all"
                      >
                        Equip Skin
                      </button>
                    ) : (
                      <button
                        onClick={() => onPurchase(item)}
                        disabled={gold < item.cost}
                        className="w-full py-1.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1"
                      >
                        Buy: {item.cost} Gold
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Frames Catalog */}
        <div className="space-y-3">
          <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-pink-500" /> Avatar Profile Frames
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SHOP_ITEMS.filter((i) => i.type === "frame").map((item) => {
              const unlocked = isUnlocked(item);
              const active = isActive(item);

              return (
                <div
                  key={item.id}
                  className={`p-4 bg-white dark:bg-slate-900 border rounded-2xl flex flex-col justify-between gap-3 shadow-xs transition-all ${
                    active ? "border-pink-500 ring-2 ring-pink-500/20" : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <div className="space-y-2">
                    <div
                      className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${
                        activeSkin === "skin-default"
                          ? "bg-blue-600"
                          : activeSkin === "skin-cyberpunk"
                          ? "bg-pink-600"
                          : activeSkin === "skin-zen"
                          ? "bg-emerald-600"
                          : "bg-amber-500"
                      } ${item.visual}`}
                    >
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white">{item.name}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    {active ? (
                      <span className="w-full py-1.5 bg-pink-50 dark:bg-pink-950/30 text-pink-700 dark:text-pink-400 text-[10px] font-black uppercase rounded-lg flex items-center justify-center gap-1 border border-pink-100 dark:border-pink-900">
                        <Check className="w-3.5 h-3.5" /> Equipped
                      </span>
                    ) : unlocked ? (
                      <button
                        onClick={() => onEquip("frame", item.id)}
                        className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold rounded-lg transition-all"
                      >
                        Equip Frame
                      </button>
                    ) : (
                      <button
                        onClick={() => onPurchase(item)}
                        disabled={gold < item.cost}
                        className="w-full py-1.5 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1"
                      >
                        Buy: {item.cost} Gold
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workspace Themes Catalog */}
        <div className="space-y-3">
          <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1">
            <Palette className="w-4 h-4 text-cyan-500" /> Interactive Workplace Arena Themes
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SHOP_ITEMS.filter((i) => i.type === "theme").map((item) => {
              const unlocked = isUnlocked(item);
              const active = isActive(item);

              return (
                <div
                  key={item.id}
                  className={`p-4 bg-white dark:bg-slate-900 border rounded-2xl flex flex-col justify-between gap-3 shadow-xs transition-all ${
                    active ? "border-cyan-500 ring-2 ring-cyan-500/20" : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <div className="space-y-2">
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white">{item.name}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    {active ? (
                      <span className="w-full py-1.5 bg-cyan-50 dark:bg-cyan-950/30 text-cyan-700 dark:text-cyan-400 text-[10px] font-black uppercase rounded-lg flex items-center justify-center gap-1 border border-cyan-100 dark:border-cyan-900">
                        <Check className="w-3.5 h-3.5" /> Activated
                      </span>
                    ) : unlocked ? (
                      <button
                        onClick={() => onEquip("theme", item.id)}
                        className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold rounded-lg transition-all"
                      >
                        Activate Theme
                      </button>
                    ) : (
                      <button
                        onClick={() => onPurchase(item)}
                        disabled={gold < item.cost}
                        className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1"
                      >
                        Buy: {item.cost} Gold
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
