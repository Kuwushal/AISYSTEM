import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Send, Shield } from "lucide-react";

const API = "http://localhost:8000";

function TypewriterText({ text }) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, 18);
    return () => clearInterval(interval);
  }, [text]);
  return <span>{displayed}<span className="animate-pulse">▌</span></span>;
}

function Orb({ loading }) {
  return (
    <div className="relative flex items-center justify-center w-32 h-32 mx-auto mb-8">
      {/* Outer ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        className="absolute w-32 h-32 rounded-full border border-cyan-500/30"
        style={{ borderTopColor: "#06b6d4", borderRightColor: "transparent" }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
        className="absolute w-24 h-24 rounded-full border border-purple-500/30"
        style={{ borderBottomColor: "#a855f7", borderLeftColor: "transparent" }}
      />
      {/* Core */}
      <motion.div
        animate={loading ? { scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] } : { scale: [1, 1.05, 1] }}
        transition={{ duration: loading ? 0.8 : 3, repeat: Infinity, ease: "easeInOut" }}
        className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 shadow-2xl shadow-purple-500/50 flex items-center justify-center"
      >
        <span className="text-2xl">{loading ? "⚡" : "🧠"}</span>
      </motion.div>
    </div>
  );
}

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const bottomRef = useRef(null);
  const navigate = useNavigate();

  const askQuestion = async () => {
    if (!question.trim() || loading) return;
    const q = question;
    setQuestion("");
    setLoading(true);
    setAnswer(null);
    setHistory((prev) => [...prev, { q, a: null }]);

    const res = await fetch(`${API}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q }),
    });
    const data = await res.json();
    setAnswer(data);
    setHistory((prev) => {
      const updated = [...prev];
      updated[updated.length - 1].a = data.answer;
      return updated;
    });
    setLoading(false);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [answer, loading]);

  return (
    <div className="min-h-screen bg-[#020010] text-white overflow-hidden relative">
      {/* Background stars */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(80)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-px h-px bg-white rounded-full"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 5 }}
          />
        ))}
      </div>

      {/* Glow blobs */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-purple-900/20 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-cyan-900/20 rounded-full blur-3xl pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="text-cyan-400 font-mono text-sm">◈</span>
          <span className="font-bold tracking-widest text-sm uppercase text-white/80">NeuralDocs</span>
        </div>
        <button
          onClick={() => navigate("/login")}
          className="flex items-center gap-2 text-xs text-white/40 hover:text-cyan-400 transition font-mono border border-white/10 hover:border-cyan-500/40 px-3 py-1.5 rounded-lg"
        >
          <Shield className="w-3 h-3" /> ADMIN
        </button>
      </nav>

      <div className="relative z-10 max-w-2xl mx-auto px-4 pt-12 pb-40">
        {/* Hero orb */}
        {history.length === 0 && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <Orb loading={false} />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
              Ask your documents anything
            </h1>
            <p className="text-white/30 text-sm font-mono">Powered by LLaMA 3 · RAG · FAISS</p>
          </motion.div>
        )}

        {/* Chat history */}
        <div className="space-y-6">
          {history.map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              {/* Question bubble */}
              <div className="flex justify-end">
                <div className="bg-gradient-to-r from-purple-600/30 to-cyan-600/30 border border-white/10 rounded-2xl rounded-tr-sm px-4 py-3 max-w-sm text-sm text-white/90 backdrop-blur">
                  {item.q}
                </div>
              </div>

              {/* Answer bubble */}
              {item.a && (
                <div className="flex justify-start">
                  <div className="border border-cyan-500/20 bg-cyan-950/20 backdrop-blur rounded-2xl rounded-tl-sm px-5 py-4 max-w-lg text-sm text-white/80 leading-relaxed">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
                      <span className="text-cyan-400 text-xs font-mono uppercase tracking-widest">NeuralDocs</span>
                    </div>
                    {i === history.length - 1 ? <TypewriterText text={item.a} /> : item.a}
                  </div>
                </div>
              )}
            </motion.div>
          ))}

          {/* Loading state */}
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center py-6">
              <Orb loading={true} />
            </motion.div>
          )}


        </div>
        <div ref={bottomRef} />
      </div>

      {/* Floating input */}
      <div className="fixed bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-[#020010] via-[#020010]/90 to-transparent">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-end gap-3 bg-white/5 border border-white/10 hover:border-cyan-500/30 focus-within:border-cyan-500/50 rounded-2xl p-3 transition backdrop-blur-xl shadow-2xl shadow-black/50">
            <textarea
              rows={1}
              className="flex-1 bg-transparent resize-none text-white placeholder-white/20 text-sm focus:outline-none py-1 px-2 font-mono"
              placeholder="Ask anything about your documents..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askQuestion(); } }}
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={askQuestion}
              disabled={loading || !question.trim()}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 disabled:opacity-20 flex items-center justify-center shadow-lg shadow-purple-500/30 transition"
            >
              <Send className="w-4 h-4 text-white" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
