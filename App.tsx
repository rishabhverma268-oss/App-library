
import React, { useState, useRef, useEffect } from 'react';
import { 
  Briefcase, 
  User, 
  CheckCircle2, 
  ArrowRight, 
  ClipboardCheck, 
  FileText, 
  Loader2, 
  ChevronLeft, 
  Copy, 
  Link as LinkIcon, 
  Search, 
  Layout, 
  Banknote, 
  MessagesSquare, 
  Upload, 
  X, 
  Printer, 
  Edit3, 
  ExternalLink,
  ShieldCheck,
  Plus,
  Sparkles,
  Columns
} from 'lucide-react';
import { UserProfile, JobData, JobAnalysisResult } from './types';
import { analyzeJobAndTailorResume } from './services/geminiService';
import { MatchScore } from './components/MatchScore';

const App: React.FC = () => {
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'editor' | 'compare'>('editor');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resumeEditorRef = useRef<HTMLDivElement>(null);

  const [profile, setProfile] = useState<UserProfile>({
    fullName: '',
    experience: '',
    skills: [],
    resumeText: '',
    profileUrl: ''
  });

  const [job, setJob] = useState<JobData>({
    title: '',
    company: '',
    description: '',
    jobUrl: ''
  });

  const [result, setResult] = useState<JobAnalysisResult | null>(null);
  const [editableResume, setEditableResume] = useState<string>('');

  useEffect(() => {
    if (result?.tailoredResume) {
      setEditableResume(result.tailoredResume);
    }
  }, [result]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      setProfile(prev => ({
        ...prev,
        resumeFileData: {
          data: base64,
          mimeType: file.type
        }
      }));
    };
    reader.readAsDataURL(file);
  };

  const removeFile = () => {
    setProfile(prev => ({ ...prev, resumeFileData: undefined }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    const hasProfileSource = profile.profileUrl || profile.resumeFileData || profile.experience;
    const hasJobSource = job.jobUrl || (job.title && job.company) || job.description;

    if (!hasProfileSource || !hasJobSource) {
      alert("Please provide at least one source (URL, File, or Text) for both your profile and the job description.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const analysis = await analyzeJobAndTailorResume(profile, job);
      setResult(analysis);
      setStep(2);
    } catch (err) {
      setError("Synthesis failed. Our AI could not synchronize these sources. Please check your links and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    const printContent = resumeEditorRef.current?.innerHTML;
    if (!printContent) return;
    const printWindow = window.open('', '', 'width=900,height=900');
    if (printWindow) {
      printWindow.document.write(`
        <html><head><title>HireSync - Tailored Resume</title><style>
          body { font-family: 'Times New Roman', Times, serif; color: #111; padding: 40px; line-height: 1.4; font-size: 11pt; }
          h1 { font-size: 24pt; margin-bottom: 5px; text-align: center; border-bottom: 2px solid #333; }
          h2 { font-size: 14pt; margin-top: 20px; border-bottom: 1px solid #ccc; text-transform: uppercase; color: #333; }
          @media print { body { padding: 0; } }
        </style></head><body>${printContent}</body></html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  const resetToHome = () => {
    setStep(1);
    // Optional: Reset analysis result when going back to home via branding
    // setResult(null); 
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={resetToHome}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none"
          >
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight italic">HireSync PRO</h1>
          </button>
          {step === 2 && (
            <button 
              onClick={() => setStep(1)}
              className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> New Sync
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {step === 1 ? (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Hero */}
            <div className="bg-indigo-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <ShieldCheck className="w-64 h-64" />
              </div>
              <div className="relative z-10 max-w-2xl">
                <h2 className="text-4xl font-black mb-4 leading-tight">Elite Career Synthesis Engine</h2>
                <p className="text-indigo-100 text-lg opacity-80 leading-relaxed">
                  Provide your LinkedIn URL, upload your resume, or paste your story. We'll cross-reference everything to build an unbeatable application for your next major role.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Profile Inputs */}
              <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-200">
                <div className="flex items-center gap-3 mb-8">
                  <div className="bg-indigo-50 p-3 rounded-2xl">
                    <User className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Your Identity Sources</h2>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">LinkedIn URL</label>
                    <input 
                      type="url" 
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none" 
                      placeholder="linkedin.com/in/username" 
                      value={profile.profileUrl} 
                      onChange={e => setProfile({...profile, profileUrl: e.target.value})} 
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Original Resume File</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()} 
                      className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all ${profile.resumeFileData ? 'border-indigo-400 bg-indigo-50' : 'border-slate-100 hover:border-indigo-300 hover:bg-slate-50'}`}
                    >
                      <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                      {profile.resumeFileData ? (
                        <div className="flex items-center gap-3">
                          <FileText className="text-indigo-600" />
                          <span className="text-sm font-bold">Resume Loaded</span>
                          <button onClick={(e) => { e.stopPropagation(); removeFile(); }} className="p-1 hover:bg-rose-50 text-rose-500 rounded"><X className="w-4 h-4" /></button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-slate-400">
                          <Upload className="w-5 h-5" />
                          <span className="text-sm font-medium">Click to Upload PDF/DOCX</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Manual Context / Projects</label>
                    <textarea 
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl min-h-[140px] text-sm resize-none outline-none focus:ring-2 focus:ring-indigo-500" 
                      placeholder="Paste specific achievements or details not on your resume..." 
                      value={profile.experience} 
                      onChange={e => setProfile({...profile, experience: e.target.value})} 
                    />
                  </div>
                </div>
              </div>

              {/* Job Inputs */}
              <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-200">
                <div className="flex items-center gap-3 mb-8">
                  <div className="bg-amber-50 p-3 rounded-2xl">
                    <Briefcase className="w-6 h-6 text-amber-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Opportunity Sources</h2>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Job Listing URL</label>
                    <div className="relative">
                      <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input 
                        type="url" 
                        className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-amber-500 transition-all outline-none" 
                        placeholder="Paste LinkedIn Job Link here..." 
                        value={job.jobUrl} 
                        onChange={e => setJob({...job, jobUrl: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Company Name</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-amber-500" 
                        placeholder="e.g. Acme Corp" 
                        value={job.company} 
                        onChange={e => setJob({...job, company: e.target.value})} 
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Job Title</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-amber-500" 
                        placeholder="e.g. VP Engineering" 
                        value={job.title} 
                        onChange={e => setJob({...job, title: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Role Requirements / Description</label>
                    <textarea 
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl min-h-[140px] text-sm resize-none outline-none focus:ring-2 focus:ring-amber-500" 
                      placeholder="Paste job details if the URL is private or restricted..." 
                      value={job.description} 
                      onChange={e => setJob({...job, description: e.target.value})} 
                    />
                  </div>
                </div>

                <div className="mt-10">
                  <button 
                    onClick={handleAnalyze} 
                    disabled={loading} 
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-black py-5 rounded-[1.5rem] shadow-2xl flex items-center justify-center gap-3 transition-all active:scale-95 group"
                  >
                    {loading ? (
                      <><Loader2 className="w-6 h-6 animate-spin" /> Performing Strategic Synthesis...</>
                    ) : (
                      <>Optimize Application Intelligence <Sparkles className="group-hover:rotate-12 transition-transform" /></>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Analysis Header */}
            <div className="grid lg:grid-cols-4 gap-6">
              <div className="lg:col-span-1 bg-white p-8 rounded-[2rem] border shadow-sm flex flex-col items-center justify-center">
                <MatchScore score={result?.matchScore || 0} />
                <div className={`mt-6 px-6 py-2 rounded-full text-[10px] font-black tracking-widest border ${
                  result?.recommendation === 'strong_apply' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                  result?.recommendation === 'apply' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                }`}>
                  {result?.recommendation.replace('_', ' ').toUpperCase()}
                </div>
              </div>

              <div className="lg:col-span-3 bg-white p-8 rounded-[2rem] border shadow-sm">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-xl font-black flex items-center gap-2"><Sparkles className="text-indigo-600 w-5 h-5" /> Executive Improvements</h3>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button onClick={() => setViewMode('editor')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'editor' ? 'bg-white shadow' : 'text-slate-500'}`}><Edit3 className="w-3 h-3 inline mr-1" /> Editor</button>
                    <button onClick={() => setViewMode('compare')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'compare' ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}><Columns className="w-3 h-3 inline mr-1" /> Compare</button>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {result?.keyImprovements.slice(0, 4).map((imp, i) => (
                    <div key={i} className="bg-slate-50 p-5 rounded-2xl border border-slate-100 hover:border-indigo-100 transition-colors">
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{imp.section}</p>
                      <p className="text-xs font-bold text-slate-800 leading-tight">{imp.change}</p>
                      <p className="text-[10px] text-indigo-600 mt-2 font-medium">Impact: {imp.impact}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Document Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-white p-6 rounded-[2rem] border shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="bg-indigo-600 p-3.5 rounded-2xl shadow-lg"><FileText className="text-white w-6 h-6" /></div>
                  <div>
                    <h2 className="text-xl font-black tracking-tight leading-none mb-1">Tailored Resume Workspace</h2>
                    <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-widest"><Edit3 className="w-3 h-3" /> Fully Editable • Professional persona applied</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => { navigator.clipboard.writeText(resumeEditorRef.current?.innerText || ''); alert("Resume text copied!"); }} className="px-5 py-3 bg-slate-50 rounded-xl text-xs font-black border hover:bg-slate-100 transition-all">Copy Text</button>
                  <button onClick={handlePrint} className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">Print / PDF</button>
                </div>
              </div>

              {viewMode === 'compare' ? (
                <div className="grid md:grid-cols-2 gap-8 h-[900px]">
                  <div className="bg-white rounded-[2.5rem] border p-10 overflow-y-auto">
                    <h4 className="text-[11px] font-black text-slate-400 uppercase mb-6 border-b pb-4 tracking-widest">Original Data Sources</h4>
                    <div className="text-sm text-slate-500 space-y-4">
                      {profile.experience && (
                        <div>
                          <p className="font-bold text-slate-800 mb-1">Text Source:</p>
                          <p className="whitespace-pre-wrap">{profile.experience}</p>
                        </div>
                      )}
                      {profile.profileUrl && <p className="font-bold text-slate-800">Scanned Link: <span className="font-normal underline">{profile.profileUrl}</span></p>}
                      {profile.resumeFileData && <p className="font-bold text-slate-800 flex items-center gap-2"><FileText className="w-4 h-4" /> Synthesized from PDF/DOCX</p>}
                    </div>
                  </div>
                  <div className="bg-indigo-950 rounded-[2.5rem] p-1 shadow-2xl overflow-hidden relative group">
                    <div className="absolute inset-0 bg-indigo-900 opacity-50 group-hover:opacity-40 transition-opacity pointer-events-none"></div>
                    <div className="relative h-full overflow-y-auto p-8 flex justify-center">
                      <div 
                        className="bg-white p-12 shadow-2xl rounded-sm w-full"
                        style={{ fontFamily: "'Times New Roman', serif" }}
                        dangerouslySetInnerHTML={{ __html: editableResume }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-200/50 p-12 rounded-[3rem] border border-slate-300 shadow-inner flex flex-col items-center overflow-x-auto min-h-[1100px]">
                  <div 
                    ref={resumeEditorRef}
                    contentEditable
                    suppressContentEditableWarning
                    className="bg-white shadow-2xl p-[0.75in] sm:p-[1in] outline-none min-h-[11in] w-[8.5in] transition-all transform hover:shadow-indigo-100/30"
                    style={{
                      fontFamily: "'Times New Roman', serif",
                      color: '#1a1a1a',
                      lineHeight: '1.4'
                    }}
                    onInput={(e) => setEditableResume(e.currentTarget.innerHTML)}
                    dangerouslySetInnerHTML={{ __html: editableResume }}
                  />
                  <p className="mt-8 text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">End of Document</p>
                </div>
              )}
            </div>

            {/* Networking Strategy */}
            <div className="bg-white p-10 rounded-[2.5rem] border shadow-sm">
              <div className="flex items-center gap-4 mb-10">
                <MessagesSquare className="w-8 h-8 text-indigo-600" />
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">External Industry Strategy</h3>
                  <p className="text-sm font-medium text-slate-500">Experts and recruiters who are NOT at {job.company} but lead the field.</p>
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-8">
                {result?.networkingSuggestions.map((net, i) => (
                  <div key={i} className="bg-slate-50 p-8 rounded-[2.2rem] border border-slate-100 hover:border-indigo-400 transition-all flex flex-col h-full group">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">{net.role}</span>
                        <span className="text-xl font-black text-slate-900">{net.name}</span>
                      </div>
                      <div className="flex gap-2">
                        {net.profileLink && (
                          <a href={net.profileLink} target="_blank" className="p-3 bg-indigo-600 text-white rounded-xl shadow-lg hover:bg-indigo-700 transition-all active:scale-90"><ExternalLink className="w-4 h-4" /></a>
                        )}
                        <button onClick={() => { navigator.clipboard.writeText(net.template); alert("Message copied!"); }} className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm hover:text-indigo-600 transition-all active:scale-90"><Copy className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="flex-grow">
                      <p className="text-[11px] text-slate-400 font-bold uppercase tracking-tighter mb-4 opacity-70">Strategic Logic: {net.reason}</p>
                      <div className="text-[13px] text-slate-600 italic bg-white p-5 rounded-2xl border border-slate-100 shadow-inner max-h-48 overflow-y-auto">
                        "{net.template}"
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
      <footer className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] opacity-40">
        HireSync PRO • Intelligence for Careers in High Definition
      </footer>
    </div>
  );
};

export default App;
