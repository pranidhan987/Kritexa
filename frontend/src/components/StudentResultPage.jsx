import React, { useState, useEffect } from 'react';
import { Search, Loader2, AlertTriangle, UserCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ResultsDashboard from './ResultsDashboard';

const StudentResultPage = () => {
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState(null);
  const [improvementSuggestions, setImprovementSuggestions] = useState([]);
  const [subjectFeedback, setSubjectFeedback] = useState(null);
  const [overallFeedback, setOverallFeedback] = useState(null);
  const [error, setError] = useState(null);
  const [rollNumber, setRollNumber] = useState('');

  useEffect(() => {
    const fetchStudentData = async () => {
      const storedRoll = localStorage.getItem('roll_number');
      const token = localStorage.getItem('token');

      if (!storedRoll || !token) {
        setError('Authentication data missing. Please log in again.');
        setLoading(false);
        return;
      }

      setRollNumber(storedRoll);
      setError(null);
      setResults(null);
      setSubjectFeedback(null);
      setOverallFeedback(null);
      setImprovementSuggestions([]);

      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://kritexa.online'}/result/${encodeURIComponent(storedRoll)}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || 'Result not found');
        }

        setResults(data.results);
        setImprovementSuggestions(data.improvement_suggestions || []);
        setSubjectFeedback(data.subject_feedback || null);
        setOverallFeedback(data.overall_feedback || null);

      } catch (err) {
        setError(err.message || 'An error occurred while fetching your results.');
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="max-w-4xl mx-auto w-full relative z-10"
    >
      <div className="glass-panel p-8 md:p-12 rounded-[3rem] shadow-2xl relative mb-12">
        {/* Subtle grid background for the workspace */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:30px_30px] rounded-[3rem] opacity-50 pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center justify-center p-4 bg-white/5 border border-white/10 rounded-2xl mb-6 shadow-inner">
            <UserCircle className="w-10 h-10 text-secondary" />
          </div>
          <h2 className="text-3xl md:text-4xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">
            Student Result Portal
          </h2>
          <p className="text-textMuted font-medium text-center mb-10 max-w-md">
            Here is your conceptual AI evaluation.
          </p>

          <div className="mb-4 inline-flex items-center gap-2 px-5 py-2.5 bg-black/40 border border-white/10 rounded-full text-white font-black text-lg shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
            Roll Number: <span className="text-secondary">{rollNumber}</span>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6 flex items-start gap-3 text-accent text-sm font-bold bg-accent/10 px-6 py-4 rounded-xl border border-accent/20"
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {loading && (
            <div className="flex flex-col items-center justify-center py-10">
              <Loader2 className="w-10 h-10 text-secondary animate-spin mb-4" />
              <p className="text-textMuted font-medium">Fetching your results...</p>
            </div>
          )}
        </div>
      </div>

      {/* Results Container */}
      {!loading && !error && results && (
        <div className="pb-32">
          <ResultsDashboard 
            results={results} 
            legacySuggestions={improvementSuggestions}
            subjectFeedback={subjectFeedback}
            overallFeedback={overallFeedback}
          />
        </div>
      )}
    </motion.div>
  );
};

export default StudentResultPage;
