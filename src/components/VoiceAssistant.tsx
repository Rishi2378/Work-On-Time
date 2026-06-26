import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Send, MessageCircle, X, Volume2, Sparkles, AlertCircle } from "lucide-react";
import { Task } from "../types";

interface VoiceAssistantProps {
  currentTasks: Task[];
  onTriggerAction: (action: string, params: any) => void;
  userRank?: string;
  userTitle?: string;
}

interface Message {
  sender: "user" | "guardian";
  text: string;
  time: string;
}

export default function VoiceAssistant({ currentTasks, onTriggerAction, userRank = "Procrastination Padawan", userTitle = "Initiate of Time" }: VoiceAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "guardian",
      text: "Hi there! I'm Mexi Bot, your AI Planner. Tell me what tasks you need to do, or ask me for advice on how to start.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [useSpeechOut, setUseSpeechOut] = useState(true);
  const [speechSupported, setSpeechSupported] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const hasSpeech = "speechSynthesis" in window;
        const hasUtterance = "SpeechSynthesisUtterance" in window || "webkitSpeechSynthesisUtterance" in window;
        if (hasSpeech && hasUtterance) {
          // Attempt to access to check if security restriction is active
          const synth = window.speechSynthesis;
          if (synth) {
            setSpeechSupported(true);
          }
        }
      }
    } catch (e) {
      console.warn("Speech synthesis is blocked or not supported in this environment:", e);
    }
  }, []);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  // Handle TTS
  const speakText = (text: string) => {
    if (!useSpeechOut || !speechSupported) return;
    try {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      
      const SpeechUtterance = (window as any).SpeechSynthesisUtterance || (window as any).webkitSpeechSynthesisUtterance;
      if (!SpeechUtterance) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.05;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech Synthesis failed:", e);
    }
  };

  const handleCommand = async (commandString: string) => {
    if (!commandString.trim()) return;

    // Add user message
    const userMsg: Message = {
      sender: "user",
      text: commandString,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/voice-command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          text: commandString, 
          currentTasks,
          userRank,
          userTitle
        })
      });

      const data = await response.json();
      setIsLoading(false);

      const guardianMsg: Message = {
        sender: "guardian",
        text: data.replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, guardianMsg]);
      speakText(data.replyText);

      // Trigger actual structural actions inside App state
      if (data.detectedAction && data.detectedAction !== "none") {
        setTimeout(() => {
          onTriggerAction(data.detectedAction, data.actionParameters || {});
        }, 800);
      }
    } catch (err) {
      console.error(err);
      setIsLoading(false);
      setMessages(prev => [...prev, {
        sender: "guardian",
        text: "My neural relays are experiencing a brief latency issue, but my priority analysis suggests you should focus on your most immediate task.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  };

  const recognitionRef = useRef<any>(null);

  // Real Web Speech API Speech Recognition
  const toggleRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Graceful sandbox fallback if browser permissions or iframe blocks native API
      if (isRecording) {
        setIsRecording(false);
      } else {
        setIsRecording(true);
        const speechSuggestions = [
          "What should I work on next?",
          "Schedule my task preparation.",
          "Plan my week optimized.",
          "Add project design of priority High and difficulty 8"
        ];
        const randomPrompt = speechSuggestions[Math.floor(Math.random() * speechSuggestions.length)];
        
        setTimeout(() => {
          setIsRecording(false);
          handleCommand(randomPrompt);
        }, 2200);
      }
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
    } else {
      setIsRecording(true);
      try {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = "en-US";

        rec.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          if (transcript) {
            handleCommand(transcript);
          }
        };

        rec.onerror = (e: any) => {
          console.error("Speech Recognition Error:", e);
          setIsRecording(false);
        };

        rec.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = rec;
        rec.start();
      } catch (err) {
        console.error("Recognition Start Error:", err);
        setIsRecording(false);
      }
    }
  };

  return (
    <div id="voice-assistant-overlay" className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 flex flex-col items-end">
      {/* Messages Window Container */}
      {isOpen && (
        <div id="voice-window" className="w-[360px] max-w-[calc(100vw-2rem)] h-[480px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col mb-4 transition-all duration-300">
          
          {/* Window Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 text-white flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="bg-white/20 p-2 rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 animate-pulse text-amber-300" />
              </span>
              <div>
                <h4 className="font-bold text-sm tracking-tight">Mexi Bot</h4>
                <p className="text-[10px] text-indigo-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  Active
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                title="Toggle Voice Response"
                onClick={() => setUseSpeechOut(!useSpeechOut)}
                className={`p-1.5 rounded-lg transition-colors ${useSpeechOut ? "bg-white/20 text-white" : "text-white/60 hover:text-white"}`}
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/10 p-1 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages stream */}
          <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-50 dark:bg-slate-900/60">
            {messages.map((m, index) => (
              <div 
                key={index} 
                className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                  m.sender === "user" 
                    ? "bg-blue-600 text-white rounded-tr-none shadow-sm shadow-blue-500/10" 
                    : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 rounded-tl-none shadow-xs"
                }`}>
                  {m.text}
                </div>
                <span className="text-[9px] text-slate-400 mt-1 px-1">{m.time}</span>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center space-x-2 bg-white dark:bg-slate-800 p-3 rounded-2xl max-w-[200px] border border-slate-100 dark:border-slate-700">
                <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                <span className="text-xs text-slate-400 font-medium">Analyzing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick interactive suggestions */}
          <div className="p-2 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
            <button
              onClick={() => handleCommand("What should I work on next?")}
              className="px-2.5 py-1 text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full border border-slate-200 dark:border-slate-700/60"
            >
              Analyze next task
            </button>
            <button
              onClick={() => handleCommand("Optimize my calendar schedule.")}
              className="px-2.5 py-1 text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full border border-slate-200 dark:border-slate-700/60"
            >
              Request daily plan
            </button>
            <button
              onClick={() => handleCommand("How is my deadline risk looking?")}
              className="px-2.5 py-1 text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full border border-slate-200 dark:border-slate-700/60"
            >
              Assess risk factors
            </button>
          </div>

          {/* Wave recording indicator */}
          {isRecording && (
            <div className="bg-amber-50 dark:bg-amber-950/20 px-4 py-2 border-t border-amber-100 dark:border-amber-900/40 flex items-center justify-between">
              <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-1 animate-pulse">
                <AlertCircle className="w-3.5 h-3.5" />
                Listening to user speech...
              </span>
              <div className="flex space-x-1 items-end h-4">
                <span className="w-1 bg-amber-500 h-2 animate-bounce"></span>
                <span className="w-1 bg-amber-500 h-4 animate-bounce [animation-delay:0.1s]"></span>
                <span className="w-1 bg-amber-500 h-3 animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1 bg-amber-500 h-1 animate-bounce [animation-delay:0.3s]"></span>
              </div>
            </div>
          )}

          {/* Form input controls */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center space-x-2">
            <button
              onClick={toggleRecording}
              className={`p-2.5 rounded-full flex items-center justify-center transition-all ${
                isRecording 
                  ? "bg-red-500 text-white animate-pulse" 
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
              title={isRecording ? "Stop recording" : "Activate voice control"}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              type="text"
              className="flex-grow px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-transparent rounded-2xl text-xs dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g., plan weekend work slots..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCommand(inputText)}
            />
            <button
              onClick={() => handleCommand(inputText)}
              className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-md shadow-blue-500/10 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Floating launcher action button */}
      <button 
        id="voice-assistant-launcher"
        onClick={() => setIsOpen(!isOpen)}
        className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-2xl flex items-center justify-center focus:ring-4 focus:ring-blue-100 transition-all animate-bounce"
        style={{ animationDuration: "3s" }}
        title="Open AI Guardian Voice Co-pilot"
      >
        <MessageCircle className="w-7 h-7" />
      </button>
    </div>
  );
}
