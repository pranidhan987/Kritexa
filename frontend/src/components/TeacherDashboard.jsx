import React, { useState, useEffect } from 'react';
import { Loader2, AlertTriangle, ChevronRight, TrendingUp, XCircle, Search, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ResultsDashboard from './ResultsDashboard';

const TeacherDashboard = () => {
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State to manage which student's detailed results are being viewed
  const [selectedRollNumber, setSelectedRollNumber] = useState(null);
  const [detailedResults, setDetailedResults] = useState(null);
  const [improvementSuggestions, setImprovementSuggestions] = useState([]);
  const [subjectFeedback, setSubjectFeedback] = useState(null);
  const [overallFeedback, setOverallFeedback] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    fetchSummaries();
  }, []);

  const fetchSummaries = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://kritexa.online'}/results`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch dashboard data');
      }

      setSummaries(data.results);
    } catch (err) {
      setError(err.message || 'An error occurred while fetching dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const handleRowClick = async (rollNumber) => {
    try {
      setLoadingDetails(true);
      setSelectedRollNumber(rollNumber);

      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://kritexa.online'}/result/${encodeURIComponent(rollNumber)}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch detailed results');
      }

      setDetailedResults(data.results);
      setImprovementSuggestions(data.improvement_suggestions || []);
      setSubjectFeedback(data.subject_feedback || null);
      setOverallFeedback(data.overall_feedback || null);

      // Scroll to top of detailed view
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'An error occurred while fetching detailed results.');
      setSelectedRollNumber(null);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleBackToDashboard = () => {
    setSelectedRollNumber(null);
    setDetailedResults(null);
    setImprovementSuggestions([]);
    setSubjectFeedback(null);
    setOverallFeedback(null);
  };

  const getAccuracyColor = (pct) => {
    if (pct >= 85) return 'text-secondary bg-secondary/10 border-secondary/20';
    if (pct >= 60) return 'text-primary bg-primary/10 border-primary/20';
    return 'text-accent bg-accent/10 border-accent/20';
  };

  if (selectedRollNumber && (detailedResults || loadingDetails)) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="w-full"
      >
        <button
          onClick={handleBackToDashboard}
          className="mb-6 flex flex-row items-center gap-2 group px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all duration-300"
        >
          <ArrowLeft className="w-4 h-4 text-textMuted group-hover:text-white transition-colors" />
          <span className="text-sm font-bold text-textMuted group-hover:text-white transition-colors">Back to Dashboard</span>
        </button>

        <div className="mb-4 inline-flex items-center gap-2 px-5 py-2.5 bg-black/40 border border-white/10 rounded-full text-white font-black text-lg shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
          Roll Number: <span className="text-primary">{selectedRollNumber}</span>
        </div>

        {loadingDetails ? (
          <div className="flex flex-col items-center justify-center p-20 glass-panel rounded-[2.5rem]">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-textMuted font-medium text-lg">Loading conceptual evaluation details...</p>
          </div>
        ) : (
          <ResultsDashboard 
            results={detailedResults} 
            legacySuggestions={improvementSuggestions}
            subjectFeedback={subjectFeedback}
            overallFeedback={overallFeedback}
          />
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="max-w-6xl mx-auto w-full relative z-10"
    >
      <div className="glass-panel p-8 md:p-12 rounded-[3rem] shadow-2xl relative">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:30px_30px] rounded-[3rem] opacity-50 pointer-events-none" />

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-6">
            <div>
              <h2 className="text-3xl md:text-4xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">
                Teacher Dashboard
              </h2>
              <p className="text-textMuted font-medium">
                Comprehensive overview of all conceptually evaluated student submissions.
              </p>
            </div>
            <div className="flex items-center gap-3 bg-black/40 px-5 py-3 rounded-2xl border border-white/10 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
              <Search className="w-5 h-5 text-textMuted" />
              <span className="text-white font-bold">{summaries.length} Evalutaions</span>
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 flex items-start gap-3 text-accent text-sm font-bold bg-accent/10 px-6 py-4 rounded-xl border border-accent/20"
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {loading ? (
            <div className="flex flex-col items-center justify-center p-20 border border-white/5 rounded-3xl bg-white/[0.02]">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="text-textMuted font-medium text-lg">Aggregating Evaluation Intelligence...</p>
            </div>
          ) : summaries.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-20 border border-white/5 rounded-3xl bg-white/[0.02] text-center">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-textMuted" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">No Evaluations Yet</h3>
              <p className="text-textMuted max-w-sm">Upload question papers, answer keys, and student answers to start generating AI semantic evaluations.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-3xl border border-white/10 shadow-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-black/60 border-b border-white/10">
                    <th className="p-6 text-sm font-black text-textMuted tracking-wider uppercase">Roll Number</th>
                    <th className="p-6 text-sm font-black text-textMuted tracking-wider uppercase text-right">Marks</th>
                    <th className="p-6 text-sm font-black text-textMuted tracking-wider uppercase">Accuracy</th>
                    <th className="p-6 text-sm font-black text-textMuted tracking-wider uppercase text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 bg-white/[0.02]">
                  {summaries.map((summary, index) => (
                    <motion.tr
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      key={summary.roll_number}
                      onClick={() => handleRowClick(summary.roll_number)}
                      className="group hover:bg-white/[0.06] transition-colors duration-300 cursor-pointer"
                    >
                      <td className="p-6">
                        <span className="font-bold text-lg text-white group-hover:text-primary transition-colors">
                          {summary.roll_number}
                        </span>
                        <div className="text-xs text-textMuted font-medium mt-1 mb-2">
                          Evaluated: {new Date(summary.timestamp).toLocaleDateString()}
                        </div>
                        {summary.subjects && Object.keys(summary.subjects).length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(summary.subjects).map(([subject, stats]) => (
                                <span key={subject} className={`px-2 py-0.5 border rounded-lg text-[10px] font-bold uppercase tracking-wider ${stats.accuracy >= 70 ? 'bg-secondary/10 border-secondary/20 text-secondary' : stats.accuracy >= 40 ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-accent/10 border-accent/20 text-accent'}`}>
                                    {subject}: {stats.score}/{stats.max}
                                </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="p-6 text-right">
                        <span className="text-xl font-black text-white">{summary.total_score}</span>
                        <span className="text-sm font-bold text-textMuted ml-1">/ {summary.total_max}</span>
                      </td>
                      <td className="p-6">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${getAccuracyColor(summary.accuracy_percentage)}`}>
                          {summary.accuracy_percentage >= 85 ? <TrendingUp className="w-3.5 h-3.5" /> : summary.accuracy_percentage >= 60 ? <AlertTriangle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          {summary.accuracy_percentage}%
                        </div>
                      </td>
                      <td className="p-6 text-right">
                        <div className="inline-flex items-center justify-center p-2 rounded-xl bg-white/5 group-hover:bg-primary/20 border border-white/5 group-hover:border-primary/30 transition-all duration-300">
                          <ChevronRight className="w-5 h-5 text-textMuted group-hover:text-primary transition-colors" />
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default TeacherDashboard;
