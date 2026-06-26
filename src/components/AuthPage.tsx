import React, { useState } from "react";
import { Sparkles, Shield, ChevronLeft, Mail, Lock, LogIn, UserPlus, ArrowLeft, HelpCircle, AlertTriangle } from "lucide-react";
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInAnonymously, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from "firebase/auth";
import { auth } from "../firebase";

interface AuthPageProps {
  onBack: () => void;
  initialError?: string | null;
  onGuestLogin?: () => void;
}

export default function AuthPage({ onBack, initialError, onGuestLogin }: AuthPageProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError || null);

  // Form states
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setErrorMsg("Please fill in all fields.");
      return;
    }

    if (trimmedPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    if (isSignUp && trimmedPassword !== confirmPassword.trim()) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, trimmedEmail, trimmedPassword);
      } else {
        await signInWithEmailAndPassword(auth, trimmedEmail, trimmedPassword);
      }
    } catch (err: any) {
      console.error("Email Authentication failed:", err);
      if (err.code === "auth/operation-not-allowed") {
        setErrorMsg("Email/Password provider is not enabled in your Firebase Console. Please go to your Firebase Console -> Authentication -> Sign-in method, and enable 'Email/Password'.");
      } else if (err.code === "auth/email-already-in-use") {
        setErrorMsg("This email is already registered. Try signing in.");
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        setErrorMsg("Incorrect email or password. Please try again.");
      } else if (err.code === "auth/invalid-email") {
        setErrorMsg("Please enter a valid email address.");
      } else if (err.code === "auth/weak-password") {
        setErrorMsg("Password should be at least 6 characters.");
      } else {
        setErrorMsg(err.message || "Failed to authenticate. Please check your network.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const provider = new GoogleAuthProvider();
      // Add Google Calendar scopes for real integration
      provider.addScope("https://www.googleapis.com/auth/calendar");
      provider.addScope("https://www.googleapis.com/auth/calendar.events");
      
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;
      if (token) {
        localStorage.setItem("gcal_access_token", token);
        (window as any).googleAccessToken = token;
      }
    } catch (err: any) {
      console.error("Google Authentication failed:", err);
      if (err.code === "auth/operation-not-allowed") {
        setErrorMsg("Google Sign-In is not enabled in your Firebase Console. Please go to your Firebase Console -> Authentication -> Sign-in method, and enable 'Google'.");
      } else {
        setErrorMsg("Failed to connect via Google. Please check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAnonymousLogin = async () => {
    if (onGuestLogin) {
      onGuestLogin();
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      await signInAnonymously(auth);
    } catch (err: any) {
      console.error("Anonymous Authentication failed:", err);
      if (err.code === "auth/operation-not-allowed") {
        setErrorMsg("Anonymous sign-in is not enabled in your Firebase Console. Please go to your Firebase Console -> Authentication -> Sign-in method, and enable 'Anonymous'.");
      } else {
        setErrorMsg("Failed to start anonymous guest session. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-root" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row transition-colors duration-500 relative overflow-hidden">
      
      {/* Decorative Left sidebar - Branding and value highlights */}
      <div className="hidden lg:flex lg:w-5/12 bg-blue-600 dark:bg-blue-900 p-12 flex-col justify-between text-white relative overflow-hidden">
        {/* Background ambient elements */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none"></div>
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full filter blur-3xl opacity-50"></div>
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-indigo-500 rounded-full filter blur-3xl opacity-30"></div>

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-blue-200" />
            <span>Time Guardian System</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
            Secure, Synchronized Productivity Engine
          </h2>
          <p className="text-sm text-blue-100 leading-relaxed max-w-md">
            Join thousands of high performers managing milestones, reducing task friction, and building resilient daily streaks.
          </p>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="border-t border-white/20 pt-6 space-y-4">
            <div className="flex gap-3">
              <Shield className="w-5 h-5 text-blue-200 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">Strict Zero-State Start</h4>
                <p className="text-xs text-blue-100/80 mt-1">Starting fresh or resetting gives a completely clean slate. No ghost data, no carryover burden.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <LogIn className="w-5 h-5 text-blue-200 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">Instant Cloud Sync</h4>
                <p className="text-xs text-blue-100/80 mt-1">All additions, milestones, and habit actions are continuously stored in safe Cloud Firestore instances.</p>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-blue-200">
            &copy; 2026 Work On-Time AI. Under active cognitive time-blocking directives.
          </p>
        </div>
      </div>

      {/* Main interaction section */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-12 md:p-16 relative z-10">
        
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </button>

          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-xs tracking-tight text-slate-800 dark:text-white">
              Work On-Time <span className="text-blue-600">AI</span>
            </span>
          </div>
        </div>

        {/* Central interactive card */}
        <div className="max-w-md w-full mx-auto my-auto py-10 space-y-6">
          
          <div className="text-center md:text-left space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              {isSignUp ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {isSignUp 
                ? "Start fresh with a beautiful cloud-synchronized zero state." 
                : "Log in to synchronize your active timelines, tasks, and coaching logs."}
            </p>
          </div>




          {/* Form */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Confirm Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input 
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-md flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 text-sm"
            >
              {loading ? (
                <span>Securing authorization...</span>
              ) : (
                <>
                  <span>{isSignUp ? "Sign Up" : "Sign In"}</span>
                  {isSignUp ? <UserPlus className="w-4 h-4 ml-1" /> : <LogIn className="w-4 h-4 ml-1" />}
                </>
              )}
            </button>
          </form>

          {/* Auth toggle */}
          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            {isSignUp ? "Already have an account?" : "New to Work On-Time AI?"}{" "}
            <button 
              type="button"
              onClick={() => { setIsSignUp(!isSignUp); setErrorMsg(null); }}
              className="text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
            >
              {isSignUp ? "Sign In" : "Create Account"}
            </button>
          </p>

          {/* Divider */}
          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100 dark:border-slate-800/80"></div>
            </div>
            <span className="relative bg-slate-50 dark:bg-slate-950 px-3 text-[10px] uppercase font-bold text-slate-400 tracking-wider">or authenticate with</span>
          </div>

          {/* External provider triggers */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm flex items-center justify-center space-x-3 cursor-pointer disabled:opacity-50 text-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.68 1.54 14.98 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.85 2.99c.9-2.7 3.4-4.51 6.76-4.51z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.44c-.28 1.48-1.12 2.74-2.38 3.58l3.69 2.86c2.16-1.99 3.41-4.92 3.41-8.54z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.24 14.55c-.23-.69-.36-1.42-.36-2.18s.13-1.49.36-2.18L1.39 7.2C.5 8.98 0 10.94 0 13s.5 4.02 1.39 5.8l3.85-2.99-.01-.26z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.69-2.86c-1.02.68-2.33 1.09-4.27 1.09-3.36 0-5.86-1.81-6.76-4.51l-3.85 2.99C3.37 20.33 7.35 23 12 23z"
                />
              </svg>
              <span>Sign In with Google</span>
            </button>

            <button
              type="button"
              onClick={handleAnonymousLogin}
              disabled={loading}
              className="w-full py-3 bg-slate-200/50 dark:bg-slate-900/50 hover:bg-slate-200 dark:hover:bg-slate-900/80 text-slate-600 dark:text-slate-300 font-bold rounded-2xl transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 text-xs"
            >
              <span>Skip Registration & Explore as Guest</span>
              <ChevronLeft className="w-3.5 h-3.5 rotate-180" />
            </button>
          </div>

        </div>

        {/* Support note */}
        <div className="text-center text-[10px] text-slate-400 dark:text-slate-500">
          Your credentials and active profile logs are stored securely. Contact system guardians for data portability options.
        </div>

      </div>

      {/* Error Modal Popup */}
      {errorMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setErrorMsg(null)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity"
          ></div>
          <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-w-sm w-full z-10 text-center space-y-4 animate-scale-in">
            <div className="mx-auto w-12 h-12 bg-red-100 dark:bg-red-950/50 rounded-full flex items-center justify-center text-red-600 dark:text-red-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Authentication Failed</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {errorMsg}
              </p>
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all cursor-pointer text-xs"
            >
              Understand & Retry
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
