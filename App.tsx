
import React, { useState } from 'react';
import Header from './components/Header';
import ScriptForm from './components/ScriptForm';
import ScriptDisplay from './components/ScriptDisplay';
import MarketTerminal from './components/MarketTerminal';
import { ScriptRequest, VideoScript, ViewMode } from './types';
import { generateVideoScript } from './services/geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('script');
  const [script, setScript] = useState<VideoScript | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (request: ScriptRequest) => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateVideoScript(request);
      setScript(result);
      setTimeout(() => {
        const element = document.getElementById('result-area');
        if (element) {
          window.scrollTo({ top: element.offsetTop, behavior: 'smooth' });
        }
      }, 100);
    } catch (err: any) {
      const errorMsg = err.message || "";
      if (errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        setError("Rate limit exceeded. The AI is currently busy handling many requests. Please wait a minute and try again.");
      } else {
        setError(errorMsg || "An unexpected error occurred while generating your script.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-blue-500/30">
      <Header />
      
      {/* View Switcher Navigation */}
      <div className="max-w-7xl mx-auto px-4 mt-8 flex justify-center">
        <div className="bg-slate-900/50 p-1 rounded-2xl border border-slate-800/50 backdrop-blur-md flex shadow-xl">
          <button 
            onClick={() => setView('script')}
            className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${view === 'script' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            SCRIPT STUDIO
          </button>
          <button 
            onClick={() => setView('market')}
            className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${view === 'market' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            MARKET TERMINAL
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {view === 'script' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <h2 className="text-4xl font-black tracking-tight text-white lg:text-5xl leading-tight">
                  Craft Your <span className="text-blue-500">Masterpiece</span>.
                </h2>
                <p className="text-slate-400 text-lg leading-relaxed">
                  Transform scenarios into professional, cinematic video scripts with our AI studio.
                </p>
              </div>

              <ScriptForm onSubmit={handleGenerate} isLoading={loading} />

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 animate-in fade-in duration-300">
                  <svg className="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-red-400 text-sm font-medium">{error}</p>
                </div>
              )}
            </div>

            <div id="result-area" className="lg:col-span-7">
              {script ? <ScriptDisplay script={script} /> : (
                <div className="h-full min-h-[500px] border-2 border-dashed border-slate-800 rounded-3xl flex flex-col items-center justify-center text-center p-12 group hover:border-blue-500/30 transition-colors">
                  <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-slate-700 group-hover:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l4 4v10a2 2 0 01-2 2z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 2v6h6" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-400 mb-2">Creative Canvas</h3>
                  <p className="text-slate-500 max-w-xs">Define your cinematic vision to generate a detailed screenplay.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <MarketTerminal />
        )}
      </main>

      <footer className="mt-20 border-t border-slate-900 py-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <span className="text-slate-600 text-sm font-bold uppercase tracking-widest">© 2025 ScriptGenius Pro</span>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-black text-blue-500 uppercase">Tomcat v1.5.0 Deployment</span>
            </div>
          </div>
          <div className="flex gap-8 text-slate-600 text-sm font-medium">
             <span className="text-slate-800">C:\xampp\tomcat\webapps\scriptgenius.war</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
