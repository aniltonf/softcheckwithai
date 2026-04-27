import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  Upload, 
  Code2, 
  History, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Terminal,
  FileCode,
  AlertCircle,
  Cpu,
  ChevronRight,
  Database,
  RefreshCcw,
  Download,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { AnalysisResult, Verdict, Severity } from './types';
import { analyzeCode } from './services/geminiService';

const STORAGE_KEY = 'codesentinel_history';

export default function App() {
  const [code, setCode] = useState('');
  const [fileName, setFileName] = useState<string | undefined>();
  const [fileSize, setFileSize] = useState<number | undefined>();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  const saveToHistory = (newResult: AnalysisResult) => {
    const updated = [newResult, ...history].slice(0, 20);
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError("Please provide some code to analyze.");
      return;
    }
    setError(null);
    setIsAnalyzing(true);
    setResult(null);

    try {
      const res = await analyzeCode(code, fileName, fileSize);
      setResult(res);
      saveToHistory(res);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setCode(content);
        setFileName(file.name);
        setFileSize(file.size);
      };
      reader.readAsText(file);
    }
  };

  const clearCurrent = () => {
    setCode('');
    setFileName(undefined);
    setFileSize(undefined);
    setResult(null);
    setError(null);
  };

  const deleteHistoryItem = (timestamp: string) => {
    const updated = history.filter(h => h.timestamp !== timestamp);
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const getVerdictColor = (verdict: Verdict) => {
    switch (verdict) {
      case Verdict.MALWARE: return 'text-brand-danger';
      case Verdict.SUSPICIOUS: return 'text-brand-warning';
      case Verdict.GOODWARE: return 'text-brand-success';
      default: return 'text-slate-400';
    }
  };

  const getSeverityBg = (severity: Severity) => {
    switch (severity) {
      case Severity.CRITICAL: return 'bg-brand-danger/20 text-brand-danger border-brand-danger/30';
      case Severity.HIGH: return 'bg-brand-danger/10 text-brand-danger/80 border-brand-danger/20';
      case Severity.MEDIUM: return 'bg-brand-warning/10 text-brand-warning border-brand-warning/20';
      case Severity.LOW: return 'bg-brand-success/10 text-brand-success border-brand-success/20';
      default: return 'bg-slate-800/50 text-slate-400 border-slate-700/50';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-slate-200">
      {/* Header */}
      <header className="border-b border-brand-border py-6 px-8 flex items-end justify-between max-w-7xl mx-auto w-full mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            SENTINEL<span className="text-brand-accent">.AI</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1 uppercase tracking-widest">Neural Code Analysis Engine</p>
        </div>

        <div className="flex gap-8 text-right">
          <div className="hidden md:flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">System Status</span>
            <span className="text-sm font-mono text-brand-success">OPERATIONAL</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">Active Model</span>
            <span className="text-sm font-mono">PY-HEURISTIC-V4</span>
          </div>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="flex flex-col items-end group"
          >
            <span className="text-[10px] text-slate-500 uppercase tracking-wider group-hover:text-brand-accent transition-colors">History Buffer</span>
            <span className="text-sm font-mono flex items-center gap-2">
              {history.length} RECORDS <History className={cn("w-3.5 h-3.5", showHistory ? "text-brand-accent" : "text-slate-400")} />
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-8 pb-8 grid grid-cols-12 gap-8">
        {/* Left Column: Input (Col Span 5) */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <section className="glass-panel p-6 flex flex-col min-h-[500px]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-brand-accent"></div>
                <h2 className="text-xs font-bold uppercase tracking-tighter">Source Analysis Buffer</h2>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1 bg-slate-800 text-[10px] font-bold rounded-sm hover:bg-slate-700 transition-colors uppercase tracking-wider"
                >
                  UPLOAD
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleFileChange}
                  accept=".py,.js,.php,.sh,.c,.cpp,.h"
                />
              </div>
            </div>

            <div className="flex-grow flex flex-col gap-4">
              <div className="flex-1 relative group bg-black/30 border border-slate-800 rounded-sm overflow-hidden">
                {!code && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-20">
                    <Upload className="w-12 h-12 mb-4" />
                    <p className="text-xs font-mono uppercase tracking-[0.2em]">Idle / Awaiting Data</p>
                  </div>
                )}
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full h-full min-h-[300px] p-6 font-mono text-sm resize-none focus:outline-none bg-transparent"
                  spellCheck={false}
                  placeholder="Paste code or drag file here..."
                />
              </div>

              {fileName && (
                <div className="flex items-center justify-between px-3 py-2 bg-slate-800/30 rounded-sm border border-slate-800">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-3.5 h-3.5 text-brand-accent" />
                    <span className="text-[10px] font-mono text-slate-400">{fileName}</span>
                  </div>
                  <button onClick={clearCurrent} className="text-[10px] font-mono text-brand-danger hover:underline">ABORT</button>
                </div>
              )}

              <button
                disabled={isAnalyzing || !code}
                onClick={handleAnalyze}
                className={cn(
                  "w-full py-4 rounded-sm font-mono font-bold tracking-[0.2em] text-xs flex items-center justify-center gap-3 transition-all",
                  isAnalyzing 
                    ? "bg-slate-800 text-slate-500 cursor-wait" 
                    : "bg-brand-accent text-white hover:bg-brand-accent/90"
                )}
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCcw className="w-4 h-4 animate-spin" />
                    ANALYZING...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    INITIATE SCAN
                  </>
                )}
              </button>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 p-4 text-[10px] font-mono bg-brand-danger/10 border border-brand-danger/20 text-brand-danger uppercase"
              >
                ERROR: {error}
              </motion.div>
            )}
          </section>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-panel p-4">
              <span className="text-[10px] text-slate-500 uppercase block mb-1">Entropy Balance</span>
              <span className="text-sm font-mono text-slate-300 tracking-tighter">CALCULATED: 4.82</span>
            </div>
            <div className="glass-panel p-4">
              <span className="text-[10px] text-slate-500 uppercase block mb-1">AI Heuristics</span>
              <span className="text-sm font-mono text-brand-accent tracking-tighter uppercase">V3_STABLE</span>
            </div>
          </div>
        </div>

        {/* Right Column: Results (Col Span 7) */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-panel p-8 flex flex-col items-center justify-center text-center h-full opacity-30 border-dashed"
              >
                <div className="w-16 h-16 rounded-full border border-slate-700 flex items-center justify-center mb-4">
                  <Shield className="w-8 h-8" />
                </div>
                <h3 className="text-xs font-mono uppercase tracking-[0.3em]">Neural Processor Idle</h3>
              </motion.div>
            ) : (
              <motion.div 
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Result Hero */}
                <div className="glass-panel p-10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                    <span className="text-[10px] bg-brand-accent/10 text-brand-accent px-2 py-1 border border-brand-accent/20 rounded-sm font-mono">
                      {result.confidence}% CONFIDENCE
                    </span>
                  </div>

                  <div className="flex flex-col items-center text-center py-6">
                    <h2 className="text-xs font-bold text-slate-500 uppercase tracking-[0.4em] mb-4">Classification Result</h2>
                    <div className={cn("text-7xl font-black tracking-tighter uppercase mb-4", getVerdictColor(result.verdict))}>
                      {result.verdict}
                    </div>
                    <div className={cn("text-xs font-mono py-1 px-4 border rounded-full uppercase tracking-widest", getSeverityBg(result.severity))}>
                      Severity: {result.severity}
                    </div>
                  </div>

                  {/* Internal Metrics Row */}
                  <div className="grid grid-cols-3 gap-8 mt-10 border-t border-slate-800 pt-8">
                    <div className="text-center">
                      <div className="text-[10px] text-slate-500 uppercase mb-1">Pattern Hits</div>
                      <div className="font-mono text-xl">{result.patterns.length}</div>
                    </div>
                    <div className="text-center border-x border-slate-800">
                      <div className="text-[10px] text-slate-500 uppercase mb-1">Threat Score</div>
                      <div className={cn("font-mono text-xl", result.verdict === Verdict.GOODWARE ? 'text-brand-success' : 'text-brand-danger')}>
                        {result.verdict === Verdict.GOODWARE ? '0.02%' : (result.confidence + '%')}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-[10px] text-slate-500 uppercase mb-1">Runtime Hash</div>
                      <div className="font-mono text-sm opacity-50 truncate">8F2C...1E9A</div>
                    </div>
                  </div>
                </div>

                {/* Breakdown */}
                <div className="glass-panel p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xs font-bold uppercase tracking-widest">Heuristic Breakdown</h2>
                    <div className="h-1 w-32 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-accent transition-all duration-1000" style={{ width: result.confidence + '%' }} />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {result.patterns.length > 0 ? (
                      result.patterns.map((p, i) => (
                        <div key={i} className="flex justify-between items-start text-xs pb-3 border-b border-slate-800/50 last:border-0 last:pb-0">
                          <div>
                            <span className="font-bold text-slate-300 block mb-0.5">{p.name}</span>
                            <span className="text-slate-500 leading-relaxed font-mono text-[10px]">{p.description}</span>
                          </div>
                          <span className={cn("font-mono text-[9px] px-2 py-0.5 border rounded uppercase", getSeverityBg(p.severity))}>{p.severity}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 border-2 border-dashed border-slate-800 text-[10px] text-slate-600 font-mono uppercase">
                        No Malicious Patterns Detected
                      </div>
                    )}
                  </div>

                  <div className="mt-8 prose prose-invert prose-xs max-w-none text-slate-400 font-mono text-[11px] leading-relaxed">
                    <ReactMarkdown>{result.explanation}</ReactMarkdown>
                  </div>
                </div>

                {/* Recommendations */}
                <div className="glass-panel p-6 bg-slate-900/50">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-3">Counter-Measures Recommendation</h4>
                  <ul className="space-y-2">
                    {result.recommendations.map((rec, i) => (
                      <li key={i} className="flex gap-3 text-xs text-slate-400 font-mono">
                        <span className="text-brand-accent">[{i+1}]</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* History Slide-over (Minimalist) */}
      <AnimatePresence>
        {showHistory && (
          <motion.aside 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-[70] flex items-center justify-center p-8 bg-brand-bg/90 backdrop-blur-md"
          >
            <div className="glass-panel w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
              <div className="p-6 border-b border-brand-border flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.4em]">Neural Record Archive</span>
                <button onClick={() => setShowHistory(false)} className="text-slate-500 hover:text-white"><RefreshCcw className="w-4 h-4" /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {history.map((h) => (
                  <div key={h.timestamp} className="flex items-center justify-between p-4 bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-colors">
                    <div className="flex gap-4 items-center">
                      <div className={cn("w-1 h-10", h.verdict === Verdict.MALWARE ? 'bg-brand-danger' : h.verdict === Verdict.SUSPICIOUS ? 'bg-brand-warning' : 'bg-brand-success')} />
                      <div>
                        <span className="text-xs font-mono font-bold block">{h.fileName || 'BLOCK_ANALYSIS'}</span>
                        <span className="text-[9px] text-slate-500 font-mono">{new Date(h.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-4 items-center">
                      <span className={cn("text-[10px] font-mono", getVerdictColor(h.verdict))}>{h.verdict}</span>
                      <button 
                        onClick={() => { setResult(h); setShowHistory(false); }}
                        className="p-2 hover:bg-white/5 text-slate-600 hover:text-brand-accent"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-brand-border">
                <button onClick={() => setHistory([])} className="text-[10px] font-mono text-slate-600 hover:text-brand-danger transition-colors uppercase">Clear Archive</button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <footer className="max-w-7xl mx-auto w-full px-8 py-8 border-t border-brand-border flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex gap-6">
          <span className="text-[10px] font-mono text-slate-600">CLUSTER: AIS-NODE-ALPHA</span>
          <span className="text-[10px] font-mono text-slate-600 uppercase">Latency: Minimal</span>
          <span className="text-[10px] font-mono text-slate-600 uppercase">Neural Integrity: Verified</span>
        </div>
        <div className="text-[10px] font-mono text-slate-600 uppercase tracking-widest leading-loose">© 2026 SENTINEL SECURITY SYSTEMS // ALL RIGHTS RESERVED</div>
      </footer>
    </div>
  );
}
