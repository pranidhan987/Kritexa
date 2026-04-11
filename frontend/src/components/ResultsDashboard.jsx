import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Sparkles, TrendingUp, AlertTriangle, Lightbulb, Activity, BarChart2 } from 'lucide-react';

const CircularProgress = ({ value, color, size = 120, strokeWidth = 10 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center font-bold" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90 w-full h-full">
        <circle
          className="text-white/10"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <motion.circle
          className={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-black">{Math.round(value)}%</span>
      </div>
    </div>
  );
};

const ResultsDashboard = ({ results, subjectFeedback, overallFeedback, legacySuggestions }) => {
  const [viewMode, setViewMode] = useState('subject'); // 'subject' or 'overall'
  const [selectedSubject, setSelectedSubject] = useState(null);

  const subjectsData = useMemo(() => {
    if (!results) return {};
    const grouped = results.reduce((acc, result) => {
      const subj = result.subject || 'General';
      if (!acc[subj]) acc[subj] = [];
      acc[subj].push(result);
      return acc;
    }, {});
    return grouped;
  }, [results]);

  const subjectsList = Object.keys(subjectsData);
  
  // Set default subject if none selected
  React.useEffect(() => {
    if (subjectsList.length > 0 && !selectedSubject) {
      setSelectedSubject(subjectsList[0]);
    }
  }, [subjectsList, selectedSubject]);

  if (!results || results.length === 0) return null;

  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const totalMax = results.reduce((sum, r) => sum + r.max_score, 0);
  const percentage = Math.round((totalScore / totalMax) * 100);

  const getPercentageColor = (pct) => {
    if (pct >= 75) return 'text-secondary bg-secondary/10 border-secondary/20'; // Green-ish
    if (pct >= 40) return 'text-primary bg-primary/10 border-primary/20'; // Purple/Yellowish
    return 'text-accent bg-accent/10 border-accent/20'; // Red
  };

  const getStrokeColor = (pct) => {
    if (pct >= 75) return 'text-secondary';
    if (pct >= 40) return 'text-primary';
    return 'text-accent';
  };

  const currentSubjectResults = selectedSubject ? subjectsData[selectedSubject] || [] : [];
  const subjScore = currentSubjectResults.reduce((sum, r) => sum + r.score, 0);
  const subjMax = currentSubjectResults.reduce((sum, r) => sum + r.max_score, 0);
  const subjPct = subjMax > 0 ? Math.round((subjScore / subjMax) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 40 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", bounce: 0.4, duration: 0.8 }}
      className="w-full mt-16 glass-panel rounded-[2.5rem] p-8 md:p-10 relative overflow-hidden"
    >
      {/* Decorative Gradients */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px] pointer-events-none translate-y-1/2 -translate-x-1/2" />

      {/* Header & Toggle */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 pb-10 border-b border-white/5 relative z-10 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-4">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold uppercase tracking-wider text-textMuted">Intelligent Evaluation</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
            Results
          </h2>
        </div>

        <div className="flex bg-black/40 p-1.5 rounded-full border border-white/10 relative shadow-inner">
          <div 
            className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white/10 border border-white/20 rounded-full transition-transform duration-300 ease-in-out ${viewMode === 'overall' ? 'translate-x-[calc(100%+6px)]' : 'translate-x-0'}`}
          />
          <button 
            onClick={() => setViewMode('subject')}
            className={`relative z-10 px-6 py-2.5 rounded-full font-bold text-sm transition-colors ${viewMode === 'subject' ? 'text-white' : 'text-textMuted hover:text-white/80'}`}
          >
            Subject-wise
          </button>
          <button 
            onClick={() => setViewMode('overall')}
            className={`relative z-10 px-6 py-2.5 rounded-full font-bold text-sm transition-colors ${viewMode === 'overall' ? 'text-white' : 'text-textMuted hover:text-white/80'}`}
          >
            Overall
          </button>
        </div>
      </div>

      <div className="relative z-10 w-full min-h-[500px]">
        <AnimatePresence mode="wait">
          {viewMode === 'subject' ? (
            <motion.div
              key="subject-view"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full"
            >
              {/* Subject Selector Pills */}
              {subjectsList.length > 1 && (
                <div className="flex flex-wrap gap-3 mb-8">
                  {subjectsList.map(subj => (
                    <button
                      key={subj}
                      onClick={() => setSelectedSubject(subj)}
                      className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all border ${selectedSubject === subj ? 'bg-primary/20 border-primary text-white shadow-[0_0_15px_-3px_rgba(139,92,246,0.3)]' : 'bg-black/40 border-white/10 text-textMuted hover:bg-black/60 hover:text-white/90'}`}
                    >
                      {subj}
                    </button>
                  ))}
                </div>
              )}

              {/* Score Snapshot */}
              <div className="flex items-center gap-6 mb-10 bg-black/30 p-6 rounded-3xl border border-white/5">
                <CircularProgress value={subjPct} color={getStrokeColor(subjPct)} size={100} />
                <div>
                  <h3 className="text-3xl font-black text-white">{selectedSubject}</h3>
                  <div className="text-textMuted mt-1 font-medium text-lg">
                    Score: <span className="text-white font-bold">{subjScore} / {subjMax}</span>
                  </div>
                </div>
              </div>

              {/* Subject Feedback */}
              {subjectFeedback && Object.keys(subjectFeedback).length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                  <div className="bg-gradient-to-br from-secondary/10 to-transparent p-6 rounded-3xl border border-secondary/20">
                    <h4 className="text-secondary font-bold mb-3 flex items-center gap-2"><CheckCircle2 className="w-5 h-5"/> Well Done</h4>
                    <ul className="space-y-2">
                      {subjectFeedback.well_done?.map((w, i) => <li key={i} className="text-sm text-textMain/90">• {w}</li>)}
                    </ul>
                  </div>
                  <div className="bg-gradient-to-br from-accent/10 to-transparent p-6 rounded-3xl border border-accent/20">
                    <h4 className="text-accent font-bold mb-3 flex items-center gap-2"><AlertTriangle className="w-5 h-5"/> Weaknesses</h4>
                    <ul className="space-y-2">
                      {subjectFeedback.weaknesses?.map((w, i) => <li key={i} className="text-sm text-textMain/90">• {w}</li>)}
                    </ul>
                  </div>
                </div>
              )}

              {/* Questions List */}
              <div className="space-y-6">
                <h3 className="text-xl font-black text-white mb-2">Detailed Questions Evaluation</h3>
                {currentSubjectResults.map((result, idx) => {
                  const isFullMarks = result.score === result.max_score;
                  const percentageScored = (result.score / result.max_score) * 100;
                  const isBad = percentageScored < 40;

                  const cardColor = isFullMarks
                    ? 'border-secondary/30 bg-secondary/[0.03]'
                    : isBad
                      ? 'border-accent/30 bg-accent/[0.03]'
                      : 'border-white/10 bg-white/[0.02]';

                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={idx}
                      className={`relative rounded-3xl p-6 md:p-8 border overflow-hidden ${cardColor}`}
                    >
                      <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-primary to-secondary opacity-40" style={{ width: `${percentageScored}%` }} />
                      <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-4 flex-wrap">
                            <span className="flex items-center justify-center px-4 py-2 bg-black/40 rounded-xl font-black text-white border border-white/10 shadow-inner">
                              {result.question_number}
                            </span>
                             <span className={`px-3 py-1.5 rounded-lg border text-xs font-bold ${getPercentageColor(percentageScored)}`}>
                              Accuracy: {result.accuracy || percentageScored}%
                            </span>
                            {/* NLP Sub-scores */}
                            <div className="hidden md:flex flex-row gap-2 ml-auto">
                              <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-md text-textMuted" title="Semantic Match Score">Sem: {result.semantic_match_score}/10</span>
                              <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-md text-textMuted" title="Keyword Match Score">Key: {result.keyword_match_score}/10</span>
                              <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-md text-textMuted" title="Structure Quality">Str: {result.structure_quality_score}/10</span>
                            </div>
                          </div>
                          <p className="text-textMain/80 text-sm md:text-base leading-relaxed">{result.feedback}</p>
                        </div>
                        <div className="flex flex-col items-center justify-center bg-black/50 p-5 rounded-2xl min-w-[120px] border border-white/5 shadow-inner">
                          <span className={`text-4xl font-black drop-shadow-md ${isFullMarks ? 'text-secondary' : isBad ? 'text-accent' : 'text-primary'}`}>
                            {result.score}
                          </span>
                          <div className="w-full h-px bg-white/10 my-2" />
                          <span className="text-textMuted font-bold text-xs tracking-widest uppercase">Max {result.max_score}</span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

            </motion.div>
          ) : (
            <motion.div
              key="overall-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <div className="col-span-1 flex flex-col items-center justify-center bg-black/30 p-10 rounded-[3rem] border border-white/5">
                  <CircularProgress value={percentage} color={getStrokeColor(percentage)} size={160} strokeWidth={14} />
                  <h3 className="text-xl font-bold text-white mt-6 mb-1">Overall Accuracy</h3>
                  <p className="text-textMuted text-sm font-medium">Combined evaluation score</p>
                </div>

                <div className="col-span-2 grid grid-cols-2 gap-4">
                  <div className="bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-center">
                    <Activity className="w-8 h-8 text-primary mb-4" />
                    <span className="text-4xl font-black text-white">{totalScore} <span className="text-xl text-textMuted/50 font-bold">/ {totalMax}</span></span>
                    <span className="text-textMuted text-sm font-bold tracking-wider uppercase mt-2">Total Marks</span>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-center">
                     <BarChart2 className="w-8 h-8 text-secondary mb-4" />
                     <span className="text-4xl font-black text-white">{subjectsList.length}</span>
                     <span className="text-textMuted text-sm font-bold tracking-wider uppercase mt-2">Subjects Evaluated</span>
                  </div>
                  
                  {/* Quick Subject Performance Bars */}
                  <div className="col-span-2 bg-black/40 p-6 rounded-3xl border border-white/5 space-y-4">
                    <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-wide">Subject Breakdown</h4>
                    {subjectsList.map(subj => {
                      const sScore = subjectsData[subj].reduce((sum, r) => sum + r.score, 0);
                      const sMax = subjectsData[subj].reduce((sum, r) => sum + r.max_score, 0);
                      const sPct = sMax ? (sScore / sMax) * 100 : 0;
                      return (
                        <div key={subj} className="flex items-center gap-4">
                          <span className="w-24 text-xs font-bold text-textMuted truncate">{subj}</span>
                          <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${sPct}%` }}
                              transition={{ duration: 1 }}
                              className={`h-full ${sPct >= 75 ? 'bg-secondary' : sPct >= 40 ? 'bg-primary' : 'bg-accent'}`}
                            />
                          </div>
                          <span className="w-12 text-right text-xs font-bold text-white">{Math.round(sPct)}%</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Overall Feedback Details */}
              {(overallFeedback && Object.keys(overallFeedback).length > 0) ? (
                <div className="bg-gradient-to-br from-white/5 to-white/[0.01] p-8 md:p-10 rounded-[3rem] border border-white/10">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-primary/20 rounded-xl border border-primary/30 text-primary">
                      <Lightbulb className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-black text-white">Performance Summary</h3>
                  </div>
                  
                  <p className="text-lg text-textMain leading-relaxed mb-8 border-l-4 border-primary/50 pl-4 bg-primary/5 py-4 rounded-r-xl">
                    {overallFeedback.performance_summary}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-widest text-textMuted mb-4">Core Strengths</h4>
                      <ul className="space-y-3">
                        {overallFeedback.strengths?.map((s, i) => (
                           <li key={i} className="flex gap-3 text-sm text-textMain/90"><CheckCircle2 className="w-5 h-5 text-secondary shrink-0"/> {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                       <h4 className="text-sm font-bold uppercase tracking-widest text-textMuted mb-4">Actionable Tips</h4>
                       <ul className="space-y-3">
                        {overallFeedback.actionable_tips?.map((t, i) => (
                           <li key={i} className="flex gap-3 text-sm text-textMain/90"><TrendingUp className="w-5 h-5 text-primary shrink-0"/> {t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : legacySuggestions && legacySuggestions.length > 0 && (
                <div className="bg-gradient-to-br from-white/5 to-white/[0.01] p-8 border border-white/10 rounded-3xl">
                   <h3 className="text-xl font-bold text-white mb-4">Improvement Suggestions</h3>
                   <ul className="space-y-3">
                     {legacySuggestions.map((s, i) => (
                        <li key={i} className="flex gap-3 text-sm text-textMain/90"><Lightbulb className="w-5 h-5 text-primary shrink-0"/> {s}</li>
                     ))}
                   </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </motion.div>
  );
};

export default ResultsDashboard;
