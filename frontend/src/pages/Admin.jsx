import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, RefreshCw, LogOut, CheckCircle, Upload } from "lucide-react";

const API = "http://localhost:8000";

export default function Admin() {
  const [file, setFile] = useState(null);
  const [documents, setDocuments] = useState({});
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem("isAdmin")) navigate("/login");
    fetchDocuments();
  }, [navigate]);

  const fetchDocuments = async () => {
    const res = await fetch(`${API}/documents`);
    const data = await res.json();
    setDocuments(data);
  };

  const uploadDocument = async () => {
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API}/documents`, { method: "POST", body: formData });
    const data = await res.json();
    setDocuments((prev) => ({ ...prev, [data.id]: data.filename }));
    setFile(null);
    setUploading(false);
    setSuccess(`"${data.filename}" indexed successfully`);
    setTimeout(() => setSuccess(""), 3000);
  };

  const deleteDocument = async (id) => {
    await fetch(`${API}/documents/${id}`, { method: "DELETE" });
    setDocuments((prev) => { const u = { ...prev }; delete u[id]; return u; });
  };

  const logout = () => { localStorage.removeItem("isAdmin"); navigate("/login"); };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const fileExt = (name) => name?.split(".").pop().toUpperCase() || "";
  const extColor = (ext) => ({ PDF: "text-red-400 border-red-500/30 bg-red-500/10", DOCX: "text-blue-400 border-blue-500/30 bg-blue-500/10", TXT: "text-green-400 border-green-500/30 bg-green-500/10" }[ext] || "text-white/40 border-white/10 bg-white/5");

  return (
    <div className="min-h-screen bg-[#020010] text-white">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(40)].map((_, i) => (
          <motion.div key={i} className="absolute w-px h-px bg-white rounded-full"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 5 }}
          />
        ))}
      </div>
      <div className="fixed top-0 right-0 w-[600px] h-[400px] bg-purple-900/10 rounded-full blur-3xl pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <span className="text-cyan-400 font-mono">◈</span>
          <span className="font-bold tracking-widest text-sm uppercase text-white/80">NeuralDocs</span>
          <span className="text-xs bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full font-mono">ADMIN</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/")} className="text-white/30 hover:text-white text-xs font-mono transition">→ Q&A</button>
          <button onClick={logout} className="flex items-center gap-1.5 text-white/30 hover:text-red-400 text-xs font-mono transition">
            <LogOut className="w-3 h-3" /> LOGOUT
          </button>
        </div>
      </nav>

      <div className="relative z-10 max-w-3xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-xl font-bold font-mono text-white/80 tracking-wider">DOCUMENT INDEXER</h1>
          <p className="text-white/20 text-xs font-mono mt-1">Upload documents to the knowledge base</p>
        </div>

        {/* Success */}
        <AnimatePresence>
          {success && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl px-4 py-3 text-xs font-mono">
              <CheckCircle className="w-4 h-4" /> ✓ {success}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload */}
        <div className="bg-white/3 border border-white/10 rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-white/5">
            <div className="w-2 h-2 rounded-full bg-cyan-400/60" />
            <span className="text-xs font-mono text-white/40 tracking-widest uppercase">Upload Module</span>
          </div>

          <div className="p-5">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById("fileInput").click()}
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition ${dragOver ? "border-cyan-500/60 bg-cyan-500/5" : "border-white/10 hover:border-white/20"}`}
            >
              <Upload className={`w-8 h-8 mx-auto mb-3 ${dragOver ? "text-cyan-400" : "text-white/20"}`} />
              {file ? (
                <div>
                  <p className="text-cyan-400 font-mono text-sm">{file.name}</p>
                  <p className="text-white/20 text-xs font-mono mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              ) : (
                <div>
                  <p className="text-white/40 font-mono text-sm">DROP FILE HERE</p>
                  <p className="text-white/20 text-xs font-mono mt-1">or click to browse · PDF, DOCX, TXT</p>
                </div>
              )}
              <input id="fileInput" type="file" accept=".txt,.pdf,.docx" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={uploadDocument}
              disabled={!file || uploading}
              className="mt-4 w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600/70 to-purple-600/70 hover:from-cyan-500/70 hover:to-purple-500/70 disabled:opacity-20 text-white text-xs font-mono tracking-widest uppercase transition"
            >
              {uploading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>■</motion.span>
                  INDEXING...
                </span>
              ) : "INDEX DOCUMENT"}
            </motion.button>
          </div>
        </div>

        {/* Documents */}
        <div className="bg-white/3 border border-white/10 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-400/60" />
              <span className="text-xs font-mono text-white/40 tracking-widest uppercase">Knowledge Base</span>
              <span className="text-xs font-mono text-purple-400/60 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">
                {Object.keys(documents).length} docs
              </span>
            </div>
            <button onClick={fetchDocuments} className="text-white/20 hover:text-white/60 transition">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-5">
            {Object.keys(documents).length === 0 ? (
              <div className="text-center py-10">
                <p className="text-white/10 font-mono text-sm">NO DOCUMENTS INDEXED</p>
              </div>
            ) : (
              <div className="space-y-2">
                {Object.entries(documents).map(([id, name]) => (
                  <motion.div key={id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between bg-black/20 border border-white/5 hover:border-white/10 rounded-xl px-4 py-3 transition group">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-mono border px-2 py-0.5 rounded ${extColor(fileExt(name))}`}>
                        {fileExt(name)}
                      </span>
                      <div>
                        <p className="text-white/70 text-sm font-mono">{name}</p>
                        <p className="text-white/20 text-xs font-mono">id:{id}</p>
                      </div>
                    </div>
                    <button onClick={() => deleteDocument(id)} className="text-red-400/50 hover:text-red-400 transition p-2 rounded-lg hover:bg-red-500/10">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
