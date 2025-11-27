import React, { useState, useEffect } from 'react';
import { AppState, AnalysisResult, Threat } from './types';
import { analyzePdf, generateThreats } from './services/geminiService';
import Dashboard from './components/Dashboard';
import { Upload, FileText, Cpu, AlertTriangle, ArrowRight, Loader2, CheckCircle, Shield, Moon, Sun } from 'lucide-react';

// Dynamic Loading Message Component
const ProcessingStatus: React.FC<{ messages: string[] }> = ({ messages }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 2000); // Change message every 2 seconds
    return () => clearInterval(interval);
  }, [messages]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
        <Loader2 className="w-16 h-16 text-blue-600 dark:text-blue-400 animate-spin relative z-10" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white transition-all duration-300 min-h-[40px] text-center">
        {messages[index]}
      </h2>
      <p className="text-slate-500 dark:text-slate-400">Processing your data securely...</p>
    </div>
  );
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    step: 'upload',
    file: null,
    analysis: null,
    threats: [],
    error: null
  });

  const [darkMode, setDarkMode] = useState(false);

  // Toggle Dark Mode
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setState(prev => ({ ...prev, file: e.target.files![0], error: null }));
    }
  };

  const startAnalysis = async () => {
    if (!state.file) return;
    
    setState(prev => ({ ...prev, step: 'analyzing', error: null }));
    
    try {
      const analysis = await analyzePdf(state.file);
      setState(prev => ({ ...prev, analysis, step: 'review' }));
    } catch (err) {
      setState(prev => ({ ...prev, step: 'upload', error: "Analysis failed. Please check your API key and file format." }));
    }
  };

  const startThreatGen = async () => {
    if (!state.analysis || !state.file) return;

    setState(prev => ({ ...prev, step: 'generating', error: null }));

    try {
      const threats = await generateThreats(state.analysis, state.file);
      setState(prev => ({ ...prev, threats, step: 'dashboard' }));
    } catch (err) {
       setState(prev => ({ ...prev, step: 'review', error: "Threat generation failed. Please try again." }));
    }
  };

  const resetApp = () => {
    setState({
      step: 'upload',
      file: null,
      analysis: null,
      threats: [],
      error: null
    });
  };

  // Render Functions
  const renderUpload = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 animate-fade-in">
      <div className="max-w-xl w-full text-center space-y-8">
        <div className="space-y-2">
            <div className="flex justify-center mb-4">
                <div className="bg-slate-900 dark:bg-blue-600 p-4 rounded-2xl shadow-lg transition-colors">
                   <Shield className="text-white w-12 h-12" />
                </div>
            </div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">MEASTRO Threat Architect</h1>
          <p className="text-lg text-slate-600 dark:text-slate-300">AI-Powered Agent-Threat Modeling for OT/ICS</p>
        </div>

        <div className="relative group">
          <div className={`border-3 border-dashed rounded-2xl p-12 transition-all duration-300 
            ${state.file 
              ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/20' 
              : 'border-slate-300 dark:border-slate-700 hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
            <input 
              type="file" 
              accept="application/pdf"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="flex flex-col items-center gap-4">
              <div className={`p-4 rounded-full transition-colors ${state.file ? 'bg-blue-100 text-blue-600 dark:bg-blue-800 dark:text-blue-200' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}>
                {state.file ? <FileText size={32} /> : <Upload size={32} />}
              </div>
              <div className="space-y-1">
                <p className="text-lg font-medium text-slate-900 dark:text-white">
                  {state.file ? state.file.name : "Drop your case study PDF here"}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {state.file ? `${(state.file.size / 1024 / 1024).toFixed(2)} MB` : "Click to browse or drag & drop"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {state.file && (
          <button 
            onClick={startAnalysis}
            className="w-full py-4 bg-slate-900 dark:bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-slate-800 dark:hover:bg-blue-500 transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2"
          >
            Start Analysis <ArrowRight size={20} />
          </button>
        )}
         {state.error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 border border-red-100 dark:border-red-800 rounded-lg flex items-center gap-2 text-sm">
                <AlertTriangle size={16} /> {state.error}
            </div>
        )}
      </div>
    </div>
  );

  const renderReview = () => {
    if (!state.analysis) return null;
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 animate-fade-in">
        <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Analysis Verified</h2>
            <p className="text-slate-600 dark:text-slate-400">Review the extracted context before generating threats.</p>
        </div>

        <div className="space-y-6 mb-10">
            {/* Summary */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                    <FileText className="text-blue-500" size={20}/> Executive Summary
                </h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{state.analysis.summary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {/* Assets */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                        <Cpu className="text-indigo-500 dark:text-indigo-400" size={20}/> Critical Assets
                    </h3>
                    <ul className="space-y-2">
                        {state.analysis.assets.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                <CheckCircle size={16} className="text-green-500 mt-0.5 shrink-0" /> {item}
                            </li>
                        ))}
                    </ul>
                </div>

                 {/* Anomalies */}
                 <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                        <AlertTriangle className="text-amber-500" size={20}/> Detected Anomalies
                    </h3>
                    <ul className="space-y-2">
                        {state.analysis.anomalies.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 shrink-0"></span> {item}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>

        <div className="flex gap-4">
            <button 
                onClick={resetApp}
                className="flex-1 py-3 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
                Cancel
            </button>
            <button 
                onClick={startThreatGen}
                className="flex-[2] py-3 bg-slate-900 dark:bg-blue-600 text-white font-bold rounded-xl hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors shadow-lg flex items-center justify-center gap-2"
            >
                Generate MEASTRO Threats <ArrowRight size={18} />
            </button>
        </div>
        {state.error && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 rounded-lg text-center text-sm border border-red-100 dark:border-red-800">
                {state.error}
            </div>
        )}
      </div>
    );
  };

  const analysisMessages = [
    "Parsing PDF structure...",
    "Extracting system architecture...",
    "Identifying critical assets (PLCs, SCADA)...",
    "Detecting behavioral anomalies...",
    "Mapping operational constraints...",
    "Synthesizing executive summary..."
  ];

  const threatGenMessages = [
    "Initializing MEASTRO Framework...",
    "Analyzing 'Manipulation' vectors...",
    "Evaluating 'Supply-Chain' risks...",
    "Simulating 'Evasion' techniques...",
    "Calculating severity scores...",
    "Finalizing mitigation strategies..."
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-sans transition-colors duration-200">
        {/* Simple Top Bar */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 transition-colors">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2 cursor-pointer" onClick={resetApp}>
                     <div className="bg-slate-900 dark:bg-blue-600 p-1.5 rounded-lg transition-colors">
                        <Shield className="text-white w-5 h-5" />
                    </div>
                    <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">MEASTRO <span className="text-slate-400 font-normal">Architect</span></span>
                </div>
                
                <div className="flex items-center gap-6">
                    <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500 dark:text-slate-400">
                        <span className={state.step === 'upload' ? 'text-blue-600 dark:text-blue-400' : ''}>1. Upload</span>
                        <span className={state.step === 'review' ? 'text-blue-600 dark:text-blue-400' : ''}>2. Analysis</span>
                        <span className={state.step === 'dashboard' ? 'text-blue-600 dark:text-blue-400' : ''}>3. Threats</span>
                    </div>
                    
                    <button 
                        onClick={toggleDarkMode}
                        className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        aria-label="Toggle Dark Mode"
                    >
                        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>
            </div>
        </header>

        <main>
            {state.step === 'upload' && renderUpload()}
            {state.step === 'analyzing' && <ProcessingStatus messages={analysisMessages} />}
            {state.step === 'review' && renderReview()}
            {state.step === 'generating' && <ProcessingStatus messages={threatGenMessages} />}
            {state.step === 'dashboard' && (
                <Dashboard 
                    threats={state.threats} 
                    analysis={state.analysis}
                    onReset={resetApp} 
                />
            )}
        </main>
    </div>
  );
};

export default App;