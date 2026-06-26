import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, Square, Volume2, VolumeX, ShieldAlert, Zap, Compass, Wind, EyeOff } from "lucide-react";

interface DeepFocusCanvasProps {
  onAwardXp: (amount: number, reason: string) => void;
  onAwardGold: (amount: number) => void;
  onToggleSidebarLock: (isLocked: boolean) => void;
}

export default function DeepFocusCanvas({
  onAwardXp,
  onAwardGold,
  onToggleSidebarLock,
}: DeepFocusCanvasProps) {
  const [timeLeft, setTimeLeft] = useState(1500); // 25 min default
  const [isRunning, setIsRunning] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(25);
  const [isLocked, setIsLocked] = useState(false);

  // Sound generator state
  const [ambientSound, setAmbientSound] = useState<"none" | "rain" | "ocean" | "cosmic">("none");
  const [volume, setVolume] = useState(0.3);

  // Audio nodes refs for procedural synthesis (Web Audio API)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioWorkletNode | ScriptProcessorNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const synthOscRef = useRef<OscillatorNode | null>(null);

  // Breathing loop guide: "inhale" (4s) -> "hold" (4s) -> "exhale" (4s) -> "hold" (4s)
  const [breathingPhase, setBreathingPhase] = useState<"Breathe In" | "Hold" | "Breathe Out" | "Hold Room">("Breathe In");
  const [breathingScale, setBreathingScale] = useState(1); // 1 to 1.8

  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Breathing loop helper
  useEffect(() => {
    let breathingInterval: NodeJS.Timeout;
    if (isRunning) {
      let step = 0;
      breathingInterval = setInterval(() => {
        step = (step + 1) % 4;
        if (step === 0) {
          setBreathingPhase("Breathe In");
          setBreathingScale(1.8);
        } else if (step === 1) {
          setBreathingPhase("Hold");
          setBreathingScale(1.8);
        } else if (step === 2) {
          setBreathingPhase("Breathe Out");
          setBreathingScale(1);
        } else {
          setBreathingPhase("Hold Room");
          setBreathingPhase("Hold");
          setBreathingScale(1);
        }
      }, 4000);
    } else {
      setBreathingPhase("Breathe In");
      setBreathingScale(1);
    }

    return () => clearInterval(breathingInterval);
  }, [isRunning]);

  // General Timer hook
  useEffect(() => {
    if (isRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isRunning]);

  const handleSessionComplete = () => {
    setIsRunning(false);
    stopAmbientSound();
    onAwardXp(120, `Completed ${customMinutes}-min Immersive Focus Session! 🧠`);
    onAwardGold(customMinutes * 3);
    alert(`🎉 Session Complete! You stayed focused for ${customMinutes} minutes. You earned 120 XP and ${customMinutes * 3} Focus Gold!`);
    setTimeLeft(customMinutes * 60);
  };

  const startTimer = () => {
    setIsRunning(true);
    if (isLocked) {
      onToggleSidebarLock(true);
    }
    // Start default audio contextualizer if set
    if (ambientSound !== "none") {
      playAmbientSound(ambientSound);
    }
  };

  const pauseTimer = () => {
    setIsRunning(false);
    stopAmbientSound();
  };

  const resetTimer = () => {
    setIsRunning(false);
    stopAmbientSound();
    setTimeLeft(customMinutes * 60);
    onToggleSidebarLock(false);
  };

  const handleSetMinutes = (mins: number) => {
    setCustomMinutes(mins);
    setTimeLeft(mins * 60);
  };

  const toggleScreenLock = () => {
    const nextLocked = !isLocked;
    setIsLocked(nextLocked);
    if (isRunning) {
      onToggleSidebarLock(nextLocked);
    }
  };

  // --- PROCEDURAL AMBIENT SOUND GENERATION (Web Audio API) ---
  const playAmbientSound = (type: "rain" | "ocean" | "cosmic") => {
    stopAmbientSound();

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.connect(ctx.destination);
      gainNodeRef.current = gain;

      if (type === "rain") {
        // Synthesizing rain using custom white noise & lowpass filter
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(400, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(gain);
        whiteNoise.start();

        noiseNodeRef.current = whiteNoise as any;
        filterNodeRef.current = filter;
      } else if (type === "ocean") {
        // Ocean sounds: white noise modulated by a very slow LFO for wave swelling
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(350, ctx.currentTime);

        // LFO
        const lfo = ctx.createOscillator();
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(0.08, ctx.currentTime); // 1 wave every 12s

        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(150, ctx.currentTime);

        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        whiteNoise.connect(filter);
        filter.connect(gain);

        lfo.start();
        whiteNoise.start();

        noiseNodeRef.current = whiteNoise as any;
        filterNodeRef.current = filter;
      } else if (type === "cosmic") {
        // Deep cosmic hum: Low frequency sine waves with slight modulation
        const osc1 = ctx.createOscillator();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(110, ctx.currentTime); // A2 note

        const osc2 = ctx.createOscillator();
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(110.5, ctx.currentTime); // slight detune

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(150, ctx.currentTime);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);

        osc1.start();
        osc2.start();

        synthOscRef.current = osc1;
        filterNodeRef.current = filter;
      }
    } catch (e) {
      console.warn("Failed to generate web audio synthesizer:", e);
    }
  };

  const stopAmbientSound = () => {
    try {
      if (noiseNodeRef.current) {
        noiseNodeRef.current.disconnect();
        (noiseNodeRef.current as any).stop?.();
      }
      if (synthOscRef.current) {
        synthOscRef.current.disconnect();
        synthOscRef.current.stop();
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    } catch (e) {
      // already stopped
    }
    audioCtxRef.current = null;
    noiseNodeRef.current = null;
    synthOscRef.current = null;
  };

  const handleSoundChange = (sound: "none" | "rain" | "ocean" | "cosmic") => {
    setAmbientSound(sound);
    if (isRunning) {
      if (sound === "none") {
        stopAmbientSound();
      } else {
        playAmbientSound(sound);
      }
    }
  };

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  const formatTimerTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div id="deep-focus-panel" className="max-w-4xl mx-auto space-y-8 pb-12 animate-fade-in relative z-20">
      
      {/* Immersive distraction mode banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-200 dark:border-slate-800 pb-4 gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <EyeOff className="w-6 h-6 text-indigo-600 animate-pulse" />
            Immersive Deep Focus Canvas
          </h2>
          <p className="text-xs text-slate-500">
            A beautiful, dark sensory distraction-blocker with ambient sound synthesizers and guided tactical breathing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Main Countdown & Control (Spans 2 cols) */}
        <div className="md:col-span-2 bg-slate-950 text-slate-100 border border-slate-800 p-8 rounded-3xl flex flex-col justify-between items-center min-h-[440px] shadow-2xl relative overflow-hidden">
          {/* Ambient Cosmic Visual Overlay */}
          <div className="absolute inset-0 bg-radial-gradient from-indigo-950/20 via-transparent to-transparent opacity-50 pointer-events-none" />

          {/* Top Lock Indicator */}
          <div className="w-full flex justify-between items-center relative z-10">
            <button
              onClick={toggleScreenLock}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                isLocked 
                  ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/40" 
                  : "bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              {isLocked ? "Workspace Locked" : "Shield Offline (Lock Screen)"}
            </button>

            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider font-mono">
              Sensory Vault Mode
            </span>
          </div>

          {/* Gigantic Count */}
          <div className="text-center space-y-1 my-8 relative z-10">
            <h1 className="text-7xl md:text-8xl font-black font-mono tracking-tight text-white select-none">
              {formatTimerTime(timeLeft)}
            </h1>
            <p className="text-[11px] font-semibold text-slate-400 tracking-widest uppercase">
              {isRunning ? "Locking Cognitive Channels..." : "Resting Energy Reserves"}
            </p>
          </div>

          {/* Quick Actions / Run Controls */}
          <div className="flex items-center gap-4 relative z-10 w-full justify-center">
            {isRunning ? (
              <button
                onClick={pauseTimer}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2"
              >
                <Pause className="w-4 h-4 fill-white" /> Pause Focus
              </button>
            ) : (
              <button
                onClick={startTimer}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-lg shadow-indigo-500/20 flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-white" /> Activate Focus
              </button>
            )}

            <button
              onClick={resetTimer}
              className="px-5 py-3 border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-white font-extrabold text-xs rounded-xl transition-all flex items-center gap-1.5"
            >
              <Square className="w-4 h-4" /> Reset
            </button>
          </div>

          {/* Quick preset timers */}
          {!isRunning && (
            <div className="flex items-center gap-2 mt-6 relative z-10">
              {[15, 25, 45, 60].map((m) => (
                <button
                  key={m}
                  onClick={() => handleSetMinutes(m)}
                  className={`px-3 py-1 bg-slate-900 border border-slate-800 hover:border-slate-600 text-[10px] font-black rounded-lg transition-all ${
                    customMinutes === m ? "text-indigo-400 border-indigo-600" : "text-slate-400"
                  }`}
                >
                  {m} Min
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sensory Side Panel: Synthesizers & Breathing Loop */}
        <div className="space-y-6">
          {/* A. Breathing tactical visual guide */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-xs text-center flex flex-col items-center justify-between min-h-[200px]">
            <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-cyan-500" /> Tactical breathing guide
            </h3>

            {/* Pulsing visual circle */}
            <div className="my-4 flex items-center justify-center h-24">
              <div
                className="w-12 h-12 bg-cyan-400/10 dark:bg-cyan-500/10 rounded-full flex items-center justify-center border-2 border-cyan-400/40 transition-all duration-[4000ms] ease-in-out"
                style={{ transform: `scale(${breathingScale})` }}
              >
                <div className="w-4 h-4 bg-cyan-400 rounded-full animate-ping" />
              </div>
            </div>

            <div>
              <p className="text-xs font-black text-slate-800 dark:text-cyan-300">
                {isRunning ? breathingPhase : "Awaiting activation"}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">Focus your gaze here to soothe racing thoughts.</p>
            </div>
          </div>

          {/* B. Ambient Sound Synthesizer Controls */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-4">
            <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-purple-500" /> Sound Synthesizer
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "none", name: "Silence" },
                { id: "rain", name: "Rain Noise" },
                { id: "ocean", name: "Ocean Surge" },
                { id: "cosmic", name: "Cosmic Hum" },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleSoundChange(s.id as any)}
                  className={`p-2.5 rounded-xl border text-[11px] font-bold transition-all text-center ${
                    ambientSound === s.id
                      ? "bg-purple-600 border-purple-600 text-white shadow-xs"
                      : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            {ambientSound !== "none" && (
              <div className="space-y-1.5 pt-2 border-t dark:border-slate-800">
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                  <span>Synth Volume</span>
                  <span>{Math.round(volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
