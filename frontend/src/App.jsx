import React, { useState, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import ResultsDashboard from './components/ResultsDashboard';
import StudentResultPage from './components/StudentResultPage';
import TeacherDashboard from './components/TeacherDashboard';
import Auth from './components/Auth';
import { BrainCircuit, Loader2, Sparkles, Wand2, GraduationCap, Users, LayoutDashboard, LogOut } from 'lucide-react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';

function App() {
  const [session, setSession] = useState(null); // { token, role, roll_number }
  const [view, setView] = useState('upload'); // 'upload' or 'dashboard' for teacher, 'student' for student

  const [files, setFiles] = useState({
    questions: null,
    answerKey: null,
    studentAnswers: null
  });
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [improvementSuggestions, setImprovementSuggestions] = useState([]);
  const [subjectFeedback, setSubjectFeedback] = useState(null);
  const [overallFeedback, setOverallFeedback] = useState(null);
  const [error, setError] = useState(null);
  const [extractedRoll, setExtractedRoll] = useState(null);
  const [manualRollNumber, setManualRollNumber] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');

  useEffect(() => {
    // Check local storage on mount
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const roll_number = localStorage.getItem('roll_number');

    if (token && role) {
      setSession({ token, role, roll_number });
      setView(role === 'teacher' ? 'upload' : 'student');
    }
  }, []);

  const handleLogin = (data) => {
    setSession({
      token: data.access_token,
      role: data.role,
      roll_number: data.roll_number
    });
    setView(data.role === 'teacher' ? 'upload' : 'student');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('roll_number');
    setSession(null);
    setResults(null);
    setExtractedRoll(null);
  };

  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 200]);
  const y2 = useTransform(scrollY, [0, 1000], [0, -200]);

  const handleFileChange = (type, file) => {
    setFiles(prev => ({ ...prev, [type]: file }));
  };

  const isEvaluateEnabled = files.questions && files.answerKey && files.studentAnswers && manualRollNumber.trim().length > 0 && selectedSubject;

  const handleEvaluate = async () => {
    if (!isEvaluateEnabled) return;

    setLoading(true);
    setError(null);
    setResults(null);
    setImprovementSuggestions([]);
    setSubjectFeedback(null);
    setOverallFeedback(null);
    setExtractedRoll(null);

    // Simulate slight delay for dramatic effect to show the photo
    await new Promise(r => setTimeout(r, 2500));

    const formData = new FormData();
    formData.append('questions', files.questions);
    formData.append('answer_key', files.answerKey);
    formData.append('student_answers', files.studentAnswers);
    formData.append('student_roll_number', manualRollNumber.trim());
    formData.append('subject', selectedSubject);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://kritexa.online'}/evaluate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.token}`
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Evaluation failed to process');
      }

      setResults(data.results.results);
      setImprovementSuggestions(data.results.improvement_suggestions || []);
      setSubjectFeedback(data.results.subject_feedback || null);
      setOverallFeedback(data.results.overall_feedback || null);
      setExtractedRoll(data.roll_number);

      // Scroll to bottom to reveal results smoothly
      setTimeout(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      }, 100);

    } catch (err) {
      setError(err.message || 'An error occurred while evaluating.');
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen relative overflow-hidden font-sans">
        {/* Dynamic Animated Background elements */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-background">
          <motion.div
            style={{ y: y1 }}
            className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] max-w-[800px] max-h-[800px] bg-primary/20 rounded-full mix-blend-screen filter blur-[120px] opacity-70 animate-blob"
          />
          <motion.div
            style={{ y: y2 }}
            className="absolute top-[20%] right-[-10%] w-[40vw] h-[40vw] max-w-[600px] max-h-[600px] bg-secondary/20 rounded-full mix-blend-screen filter blur-[100px] opacity-60 animate-blob animation-delay-2000"
          />
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
        </div>
        <Auth onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden font-sans">
      {/* Dynamic Animated Background elements */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-background">
        <motion.div
          style={{ y: y1 }}
          className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] max-w-[800px] max-h-[800px] bg-primary/20 rounded-full mix-blend-screen filter blur-[120px] opacity-70 animate-blob"
        />
        <motion.div
          style={{ y: y2 }}
          className="absolute top-[20%] right-[-10%] w-[40vw] h-[40vw] max-w-[600px] max-h-[600px] bg-secondary/20 rounded-full mix-blend-screen filter blur-[100px] opacity-60 animate-blob animation-delay-2000"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-20%] left-[20%] w-[60vw] h-[60vw] max-w-[900px] max-h-[900px] bg-accent/10 rounded-full mix-blend-screen filter blur-[150px] animate-blob animation-delay-4000"
        />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-16 md:py-24 relative z-10">

        {/* Logout Button */}
        <div className="absolute top-6 right-6 z-50">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-accent/20 border border-white/10 hover:border-accent/40 rounded-full text-textMuted hover:text-accent transition-all font-bold text-sm"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>

        {/* Toggle Switch (Only for teacher) */}
        {session.role === 'teacher' && (
          <div className="flex justify-center mb-12">
            <div className="relative flex items-center p-1 bg-white/5 border border-white/10 rounded-full shadow-inner backdrop-blur-sm">
              <button
                onClick={() => { setView('upload'); setExtractedRoll(null); setResults(null); }}
                className={`relative z-10 flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all duration-300 ${view === 'upload' ? 'text-background' : 'text-textMuted hover:text-white'}`}
              >
                <GraduationCap className="w-4 h-4" /> Upload
              </button>
              <button
                onClick={() => { setView('dashboard'); setExtractedRoll(null); setResults(null); }}
                className={`relative z-10 flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all duration-300 ${view === 'dashboard' ? 'text-background' : 'text-textMuted hover:text-white'}`}
              >
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </button>

              {/* Sliding Pill */}
              <div
                className={`absolute top-1 bottom-1 w-[calc(50%-2px)] bg-white rounded-full transition-transform duration-500 ease-spring shadow-[0_0_15px_rgba(255,255,255,0.5)] ${view === 'upload' ? 'translate-x-0' : 'translate-x-[calc(100%+4px)]'}`}
              />
            </div>
          </div>
        )}

        {/* Header Section */}
        <header className="mb-20 text-center flex flex-col items-center">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="relative mb-8 group"
          >
            <div className="absolute inset-0 bg-primary/40 blur-2xl rounded-full scale-150 group-hover:bg-primary/60 transition-colors duration-500" />
            <div className="relative inline-flex items-center justify-center p-5 glass-panel rounded-3xl shadow-2xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent" />
              <BrainCircuit className="w-12 h-12 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.7)] relative z-10" />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-black mb-6 tracking-tighter"
          >
            Meet <span className="relative">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-300 to-secondary animate-gradient-x">Kritexa</span>
              <Sparkles className="absolute -top-6 -right-8 w-8 h-8 text-secondary animate-pulse" />
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-textMuted/90 font-medium max-w-3xl mx-auto leading-relaxed"
          >
            {view === 'upload'
              ? "The frontier of educational assessment. Upload assignments to intelligently evaluate student responses based on conceptual semantics."
              : view === 'dashboard'
                ? "Gain insights into class performance. Review conceptual correctness, actionable feedback, and score patterns across all evaluated students."
                : "Welcome back, student. Enter your Roll Number to instantly access your conceptual AI evaluation."}
          </motion.p>
        </header>

        {view === 'upload' ? (
          <>
            {/* Workspace Area */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="glass-panel p-8 md:p-12 rounded-[3rem] shadow-2xl relative"
            >
              {/* Subtle grid background for the workspace */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:30px_30px] rounded-[3rem] opacity-50 pointer-events-none" />

              {/* Exam Evaluation Thinking Hero Photo */}
              <div className="relative z-10 w-full flex justify-center mb-16">
                <div className="relative rounded-3xl border border-primary/20 shadow-[0_0_40px_rgba(139,92,246,0.15)] overflow-hidden w-full max-w-2xl bg-black/40">
                  <img src="/ai_exam_thinking.png" alt="AI Evaluation process" className="w-full object-cover mix-blend-screen opacity-90" />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                    <h3 className="text-xl font-bold text-white mb-1">AI Semantic Evaluation Engine</h3>
                    <p className="text-textMuted text-sm">Upload documents below to initiate intelligent concept analysis.</p>
                  </div>
                </div>
              </div>

              {/* Subject Selection Section */}
              <div className="mb-12 relative z-10 w-full max-w-3xl mx-auto">
                 <h3 className="text-xl font-bold text-white mb-4 text-center">Select Examination Subject</h3>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   {['Mathematics', 'Science', 'English', 'Artificial Intelligence (AI & ML)'].map((subj) => (
                     <button
                       key={subj}
                       onClick={() => setSelectedSubject(subj)}
                       className={`py-4 px-4 rounded-2xl text-sm font-bold transition-all border ${selectedSubject === subj ? 'bg-primary/20 border-primary shadow-[0_0_15px_-3px_rgba(139,92,246,0.5)] text-white scale-105' : 'bg-black/40 border-white/10 text-textMuted hover:border-white/30 hover:bg-black/60'}`}
                     >
                       {subj}
                     </button>
                   ))}
                 </div>
              </div>

              {/* Upload Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 relative z-10 opacity-100 transition-opacity">
                <FileUpload
                  index={0}
                  label="1. Questions"
                  description="Master questionnaire"
                  file={files.questions}
                  onFileSelect={(file) => handleFileChange('questions', file)}
                />
                <FileUpload
                  index={1}
                  label="2. Answer Key"
                  description="Expected conceptual logic"
                  file={files.answerKey}
                  onFileSelect={(file) => handleFileChange('answerKey', file)}
                />
                <FileUpload
                  index={2}
                  label="3. Submission"
                  description="Student's raw response"
                  file={files.studentAnswers}
                  onFileSelect={(file) => handleFileChange('studentAnswers', file)}
                />
              </div>

              {/* Action Button & Roll Number Input */}
              <div className="flex flex-col items-center relative z-10 max-w-md mx-auto mb-8">
                <div className="w-full mb-6">
                  <label className="block text-sm font-bold text-textMuted mb-2 pl-2">Student Roll Number</label>
                  <input
                    type="text"
                    value={manualRollNumber}
                    onChange={(e) => setManualRollNumber(e.target.value)}
                    placeholder="e.g. 1001"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-xl font-bold text-white placeholder-textMuted/50 outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                  />
                </div>

                <motion.button
                  whileHover={isEvaluateEnabled && !loading ? { scale: 1.02 } : {}}
                  whileTap={isEvaluateEnabled && !loading ? { scale: 0.98 } : {}}
                  onClick={handleEvaluate}
                  disabled={!isEvaluateEnabled || loading}
                  className={`
                relative flex items-center gap-4 px-12 py-5 rounded-2xl font-black text-xl transition-all duration-300 overflow-hidden group
                ${isEvaluateEnabled && !loading
                      ? 'bg-white text-background hover:shadow-[0_0_40px_-5px_rgba(255,255,255,0.5)]'
                      : 'bg-surface/50 text-textMuted cursor-not-allowed border border-white/5'}
              `}
                >
                  <div className="relative z-10 flex items-center gap-3">
                    {loading ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        Synthesizing Concepts...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-6 h-6" />
                        Evaluate Intelligence
                      </>
                    )}
                  </div>

                  {/* Shine effect inside button */}
                  {isEvaluateEnabled && !loading && (
                    <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-black/10 to-transparent pointer-events-none" />
                  )}
                </motion.button>

                <AnimatePresence>
                  {loading && (
                    <motion.div 
                      initial={{ opacity: 0, y: -20, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -20, height: 0 }}
                      className="mt-8 flex flex-col items-center w-full"
                    >
                      <div className="relative rounded-3xl border border-primary/30 shadow-[0_0_50px_rgba(139,92,246,0.3)] overflow-hidden w-full max-w-sm">
                        <img src="/ai_exam_thinking.png" alt="Evaluating..." className="w-full object-cover animate-pulse mix-blend-screen" />
                        <div className="absolute inset-0 flex flex-col justify-center items-center bg-black/50 backdrop-blur-[2px]">
                          <Loader2 className="w-14 h-14 text-white animate-spin mb-4 drop-shadow-[0_0_15px_rgba(6,182,212,1)]" />
                          <h3 className="text-xl font-black text-white tracking-widest uppercase shadow-black drop-shadow-2xl">
                            Semantic Grading...
                          </h3>
                        </div>
                      </div>
                    </motion.div>
                  )}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="mt-6 flex items-center gap-3 text-accent text-sm font-bold bg-accent/10 px-6 py-3 rounded-xl border border-accent/20"
                    >
                      <AlertTriangle className="w-5 h-5" />
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Results Container */}
            {results && (
              <div className="mt-8 pb-32">
                {extractedRoll && (
                  <div className="mb-4 inline-flex items-center gap-2 px-4 py-2 bg-secondary/10 border border-secondary/20 rounded-full text-secondary font-bold text-sm">
                    Evaluated successfully! Extracted Roll Number: {extractedRoll}
                  </div>
                )}
                <ResultsDashboard 
                  results={results} 
                  legacySuggestions={improvementSuggestions}
                  subjectFeedback={subjectFeedback}
                  overallFeedback={overallFeedback}
                />
              </div>
            )}
          </>
        ) : view === 'dashboard' && session.role === 'teacher' ? (
          <TeacherDashboard />
        ) : session.role === 'student' ? (
          <StudentResultPage />
        ) : null}

      </main>
    </div>
  );
}

export default App;
