
import React, { useState, useCallback } from 'react';
import { 
  Search, 
  Youtube, 
  Loader2, 
  Download, 
  ExternalLink, 
  BookOpen, 
  FileText, 
  Languages, 
  History,
  CheckCircle2,
  AlertCircle,
  CloudUpload
} from 'lucide-react';
import { processYouTubeVideo } from './services/geminiService';
import { ProcessingResult, ProcessingState } from './types';

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [state, setState] = useState<ProcessingState>(ProcessingState.IDLE);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setError(null);
    setState(ProcessingState.EXTRACTING);
    
    try {
      // Simulate phase transitions for better UX
      setTimeout(() => setState(ProcessingState.SUMMARIZING), 2000);
      setTimeout(() => setState(ProcessingState.TRANSLATING), 5000);

      const data = await processYouTubeVideo(url);
      setResult(data);
      setState(ProcessingState.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setError("Failed to process the video. Please check the URL or try again later.");
      setState(ProcessingState.ERROR);
    }
  };

  const handleDownloadTxt = () => {
    if (!result) return;
    const content = `
TITLE: ${result.title}
URL: ${url}

STAGE 1 SUMMARY:
${result.summaryStage1}

STAGE 2 SUMMARY:
${result.summaryStage2.join('\n- ')}

BURMESE NARRATIVE:
${result.burmeseNarrative}

LINE-BY-LINE TRANSCRIPT:
${result.segments.map(s => `[${s.time}] ENG: ${s.original}\n[${s.time}] BUR: ${s.translated}`).join('\n\n')}
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${result.title.replace(/\s+/g, '_')}_transcript.txt`;
    link.click();
  };

  const handleSaveToDrive = () => {
    // In a real production app, this would use gapi.auth2 and gapi.client.drive
    alert("This feature requires Google OAuth2 configuration. In this demo, it's a simulated action.");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-5xl mb-12 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Youtube className="w-10 h-10 text-red-600" />
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
            YT Transcript <span className="text-red-600">to Burmese</span>
          </h1>
        </div>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Paste a YouTube URL to extract transcript, generate summaries in two stages, and get a professional Burmese narrative explanation.
        </p>
      </header>

      {/* URL Input Bar */}
      <div className="w-full max-w-3xl mb-8">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <div className="absolute left-4 text-slate-400">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste YouTube share URL (e.g., https://youtu.be/...) "
            className="w-full pl-12 pr-32 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all outline-none text-slate-700"
            disabled={state !== ProcessingState.IDLE && state !== ProcessingState.COMPLETED && state !== ProcessingState.ERROR}
          />
          <button
            type="submit"
            disabled={!url.trim() || (state !== ProcessingState.IDLE && state !== ProcessingState.COMPLETED && state !== ProcessingState.ERROR)}
            className="absolute right-2 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white px-6 py-2 rounded-xl font-medium transition-colors shadow-sm"
          >
            Extract
          </button>
        </form>
      </div>

      {/* Progress Animation */}
      {(state !== ProcessingState.IDLE && state !== ProcessingState.COMPLETED && state !== ProcessingState.ERROR) && (
        <div className="w-full max-w-2xl mb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center">
            <Loader2 className="w-12 h-12 text-red-600 animate-spin mb-6" />
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-6">
              <div 
                className="h-full bg-red-600 transition-all duration-700 ease-out"
                style={{ 
                  width: state === ProcessingState.EXTRACTING ? '33%' : 
                         state === ProcessingState.SUMMARIZING ? '66%' : '95%' 
                }}
              />
            </div>
            <div className="flex gap-8 justify-center text-sm font-medium">
              <span className={state === ProcessingState.EXTRACTING ? 'text-red-600' : 'text-slate-400'}>Extracting</span>
              <span className={state === ProcessingState.SUMMARIZING ? 'text-red-600' : 'text-slate-400'}>Summarizing</span>
              <span className={state === ProcessingState.TRANSLATING ? 'text-red-600' : 'text-slate-400'}>Translating</span>
            </div>
            <p className="mt-4 text-slate-500 italic">Please wait, engine is working in multiple stages...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {state === ProcessingState.ERROR && (
        <div className="w-full max-w-2xl bg-red-50 border border-red-200 p-6 rounded-2xl flex items-center gap-4 text-red-700 mb-8">
          <AlertCircle className="w-6 h-6 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Results View */}
      {state === ProcessingState.COMPLETED && result && (
        <div className="w-full max-w-6xl space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
          
          {/* Action Bar (Sticky) */}
          <div className="sticky top-4 z-10 w-full flex justify-end gap-3 pointer-events-none">
            <button 
              onClick={handleDownloadTxt}
              className="pointer-events-auto flex items-center gap-2 bg-white/90 backdrop-blur-md border border-slate-200 px-5 py-3 rounded-full shadow-lg hover:shadow-xl hover:bg-white transition-all text-slate-700 font-semibold"
            >
              <Download className="w-4 h-4 text-blue-600" />
              Download .txt
            </button>
            <button 
              onClick={handleSaveToDrive}
              className="pointer-events-auto flex items-center gap-2 bg-white/90 backdrop-blur-md border border-slate-200 px-5 py-3 rounded-full shadow-lg hover:shadow-xl hover:bg-white transition-all text-slate-700 font-semibold"
            >
              <CloudUpload className="w-4 h-4 text-green-600" />
              Save to Drive
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Summary & Narrative */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Title Section */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-2 text-red-600 mb-2 font-bold uppercase tracking-wider text-xs">
                  <CheckCircle2 className="w-4 h-4" /> Finished Processing
                </div>
                <h2 className="text-3xl font-bold text-slate-900 leading-tight mb-4">
                  {result.title}
                </h2>
              </div>

              {/* Stage 1 Summary */}
              <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-2 mb-4 text-slate-900 font-bold">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  <h3>Stage 1: Overview Summary</h3>
                </div>
                <p className="text-slate-700 leading-relaxed italic">
                  "{result.summaryStage1}"
                </p>
              </section>

              {/* Stage 2 Summary */}
              <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-2 mb-6 text-slate-900 font-bold">
                  <FileText className="w-5 h-5 text-orange-600" />
                  <h3>Stage 2: Key Technical Points</h3>
                </div>
                <ul className="space-y-4">
                  {result.summaryStage2.map((point, idx) => (
                    <li key={idx} className="flex gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-slate-700">
                      <span className="flex-shrink-0 w-6 h-6 bg-orange-100 text-orange-700 rounded-full flex items-center justify-center text-xs font-bold">
                        {idx + 1}
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Stage 3: Burmese Narrative Explanation */}
              <section className="bg-gradient-to-br from-indigo-50 to-white p-8 rounded-3xl shadow-md border border-indigo-100">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-slate-900 font-bold">
                    <Languages className="w-5 h-5 text-indigo-600" />
                    <h3>Stage 3: Professional Narrative (Burmese)</h3>
                  </div>
                  <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase">
                    Narrative Style
                  </span>
                </div>
                <div className="burmese-text text-xl text-slate-800 bg-white/50 p-6 rounded-2xl border border-indigo-100/50 shadow-inner">
                  {result.burmeseNarrative}
                </div>
                <div className="mt-4 flex gap-2 items-center text-xs text-indigo-500 font-medium italic">
                  <AlertCircle className="w-3 h-3" />
                  Original technical terms preserved for accuracy.
                </div>
              </section>
            </div>

            {/* Right Column: Original Line-by-Line with Timestamps */}
            <div className="lg:col-span-5">
              <section className="bg-white h-[1000px] overflow-hidden rounded-3xl shadow-sm border border-slate-100 flex flex-col">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-slate-800">
                    <History className="w-5 h-5 text-red-600" />
                    <h3>Timeline Transcript</h3>
                  </div>
                  <span className="text-xs font-medium text-slate-400">{result.segments.length} segments</span>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
                  {result.segments.map((segment, idx) => (
                    <div key={idx} className="group">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-tighter">
                          {segment.time}
                        </span>
                        <div className="h-px flex-1 bg-slate-50" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-slate-800 font-medium leading-relaxed group-hover:text-blue-600 transition-colors">
                          {segment.original}
                        </p>
                        <p className="burmese-text text-md text-slate-600 leading-relaxed border-l-2 border-red-100 pl-3">
                          {segment.translated}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* Footer / Info */}
      <footer className="mt-auto py-8 text-center text-slate-400 text-xs w-full max-w-5xl border-t border-slate-100">
        <p>© 2024 AI YouTube Burmese Transcriber & Narrator. Technical English terms are preserved for professional clarity.</p>
        <div className="flex justify-center gap-4 mt-2">
          <a href="#" className="hover:text-slate-600 flex items-center gap-1"><ExternalLink className="w-3 h-3" /> Docs</a>
          <a href="#" className="hover:text-slate-600 flex items-center gap-1"><ExternalLink className="w-3 h-3" /> Privacy</a>
        </div>
      </footer>
    </div>
  );
};

export default App;
