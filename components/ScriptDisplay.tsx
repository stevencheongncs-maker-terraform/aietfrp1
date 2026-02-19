
import React from 'react';
import { VideoScript } from '../types';

interface ScriptDisplayProps {
  script: VideoScript;
}

const ScriptDisplay: React.FC<ScriptDisplayProps> = ({ script }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 backdrop-blur-sm overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H3V5h18v14zM8 15h2v2H8v-2zm0-4h2v2H8v-2zm0-4h2v2H8V7zm4 8h2v2h-2v-2zm0-4h2v2h-2v-2zm0-4h2v2h-2V7zm4 8h2v2h-2v-2zm0-4h2v2h-2v-2zm0-4h2v2h-2V7z"/>
          </svg>
        </div>
        
        <div className="relative z-10">
          <h2 className="text-3xl font-extrabold text-white mb-2">{script.title}</h2>
          <p className="text-slate-400 text-lg italic mb-6">"{script.overview}"</p>
          
          <div className="flex flex-wrap gap-2 mb-8">
            <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-bold border border-blue-500/20 uppercase tracking-wider">
              Ready to Filming
            </span>
            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-bold border border-indigo-500/20 uppercase tracking-wider">
              AI Driven Story
            </span>
          </div>

          <div className="space-y-12">
            {script.scenes.map((scene) => (
              <div key={scene.number} className="group">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center font-bold text-slate-300 border border-slate-700">
                    {scene.number}
                  </div>
                  <h3 className="text-xl font-bold text-slate-100 uppercase tracking-tight">
                    {scene.setting}
                  </h3>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 ml-14">
                  <div className="space-y-4">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <span className="block text-[10px] font-bold text-blue-500 uppercase mb-1">Visual Direction</span>
                      <p className="text-slate-300 text-sm leading-relaxed">{scene.visual}</p>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <span className="block text-[10px] font-bold text-indigo-500 uppercase mb-1">Audio/Music</span>
                      <p className="text-slate-300 text-sm leading-relaxed">{scene.audio}</p>
                    </div>
                  </div>
                  <div className="bg-slate-800/30 p-6 rounded-xl border border-slate-700 flex flex-col justify-center">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Dialogue</span>
                    <p className="text-white text-lg font-medium leading-snug whitespace-pre-wrap font-serif">
                      {scene.dialogue}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 p-8 bg-gradient-to-br from-indigo-900/40 to-blue-900/40 border border-indigo-500/30 rounded-2xl shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
            <div className="relative z-10">
              <h3 className="text-indigo-400 font-bold uppercase tracking-[0.2em] text-xs mb-4">The Secret to Success</h3>
              <p className="text-2xl text-white font-bold leading-tight group-hover:text-blue-100 transition-colors">
                {script.secretToSuccess}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex justify-center pb-12">
        <button 
          onClick={() => window.print()}
          className="flex items-center space-x-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full transition-all border border-slate-700"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          <span>Export as PDF</span>
        </button>
      </div>
    </div>
  );
};

export default ScriptDisplay;
