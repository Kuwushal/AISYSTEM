import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";

function GlitchText({ text }) {
  const [glitch, setGlitch] = useState(false);
  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 150);
    }, 3000);
    return () => clearInterval(interval);
  }, []);
  return (
    <span className={`relative inline-block ${glitch ? "text-red-400" : "text-cyan-400"} transition-colors duration-75`}>
      {text}
    </span>
  );
}

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setScanning(true);
    setError("");
    setTimeout(() => {
      if (username === ADMIN_USER && password === ADMIN_PASS) {
        localStorage.setItem("isAdmin", "true");
        navigate("/admin");
      } else {
        setError("ACCESS DENIED — Invalid credentials");
        setScanning(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#020010] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Stars */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(60)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-px h-px bg-white rounded-full"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 5 }}
          />
        ))}
      </div>

      {/* Glow */}
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-purple-900/20 rounded-full blur-3xl pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative z-10 w-full max-w-sm">

        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 mx-auto mb-4 rounded-2xl border border-cyan-500/30 flex items-center justify-center bg-cyan-950/30"
          >
            <span className="text-2xl">◈</span>
          </motion.div>
          <h1 className="text-xl font-bold font-mono tracking-widest text-white uppercase">
            <GlitchText text="NEURALDOCS" />
          </h1>
          <p className="text-white/20 text-xs font-mono mt-1 tracking-widest">ADMIN ACCESS TERMINAL</p>
        </div>

        {/* Terminal card */}
        <div className="bg-white/3 border border-white/10 rounded-2xl overflow-hidden shadow-2xl shadow-black/50 backdrop-blur">
          {/* Terminal bar */}
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/5 bg-white/2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
            <span className="ml-2 text-white/20 text-xs font-mono">auth.terminal</span>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4">
            <div>
              <label className="text-cyan-400/60 text-xs font-mono mb-1.5 block tracking-widest">▸ USERNAME</label>
              <input
                className="w-full bg-black/40 border border-white/10 focus:border-cyan-500/50 text-white rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none transition placeholder-white/10"
                placeholder="enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div>
              <label className="text-cyan-400/60 text-xs font-mono mb-1.5 block tracking-widest">▸ PASSWORD</label>
              <input
                type="password"
                className="w-full bg-black/40 border border-white/10 focus:border-cyan-500/50 text-white rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none transition placeholder-white/10"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-xs font-mono bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                ✗ {error}
              </motion.div>
            )}

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={scanning}
              className="w-full mt-2 py-3 rounded-lg bg-gradient-to-r from-cyan-600/80 to-purple-600/80 hover:from-cyan-500/80 hover:to-purple-500/80 disabled:opacity-50 text-white text-sm font-mono tracking-widest uppercase transition shadow-lg shadow-purple-900/30"
            >
              {scanning ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>■</motion.span>
                  SCANNING...
                </span>
              ) : "AUTHENTICATE"}
            </motion.button>
          </form>

          <div className="px-6 pb-5 text-center">
            <span className="text-white/20 text-xs font-mono">Not admin? </span>
            <span onClick={() => navigate("/")} className="text-cyan-400/50 hover:text-cyan-400 text-xs font-mono cursor-pointer transition">
              → Go to Q&A
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
