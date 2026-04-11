import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, UserCircle, GraduationCap, ArrowRight, Loader2, AlertTriangle, User } from 'lucide-react';

const Auth = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [role, setRole] = useState('student'); // 'teacher' or 'student'
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        roll_number: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const endpoint = isLogin ? '/login' : '/signup';

        try {
            let response;
            if (isLogin) {
                // Login uses OAuth2 form data format
                const formBody = new URLSearchParams();
                formBody.append('username', formData.email);
                formBody.append('password', formData.password);

                response = await fetch(`${import.meta.env.VITE_API_URL || 'https://kritexa.online'}${endpoint}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: formBody.toString()
                });
            } else {
                // Signup uses JSON format
                const payload = {
                    email: formData.email,
                    password: formData.password,
                    role: role,
                    ...(role === 'student' && formData.roll_number ? { roll_number: formData.roll_number } : {})
                };

                response = await fetch(`${import.meta.env.VITE_API_URL || 'https://kritexa.online'}${endpoint}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Authentication failed');
            }

            // Automatically login after signup
            if (!isLogin) {
                setIsLogin(true);
                setFormData({ ...formData, password: '' });
                setError("Account created successfully! Please log in.");
                setLoading(false);
                return;
            }

            // Store token and trigger login state update
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('role', data.role);
            if (data.roll_number) {
                localStorage.setItem('roll_number', data.roll_number);
            }

            onLogin(data);

        } catch (err) {
            setError(err.message || 'An error occurred during authentication.');
        } finally {
            if (isLogin) {
                setLoading(false);
            }
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 relative z-10">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md glass-panel p-8 md:p-10 rounded-[3rem] shadow-2xl relative overflow-hidden"
            >
                {/* Decorative Gradients */}
                <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-primary/20 rounded-full blur-[80px] pointer-events-none -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-secondary/10 rounded-full blur-[60px] pointer-events-none translate-y-1/2 -translate-x-1/2" />

                <div className="relative z-10 flex flex-col items-center">
                    {/* Featured Header Image */}
                    <div className="w-full relative rounded-3xl overflow-hidden border border-primary/20 shadow-[0_0_30px_rgba(139,92,246,0.15)] bg-black/40 mb-8 max-h-48 flex justify-center items-center">
                        <img src="/ai_exam_thinking.png" alt="AI Evaluation" className="w-full object-cover mix-blend-screen opacity-90 scale-105" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <div className="absolute bottom-4 inset-x-0 text-center">
                            <span className="text-xs font-black text-primary uppercase tracking-[0.2em] shadow-black drop-shadow-md">AI Semantic Engine</span>
                        </div>
                    </div>

                        <h2 className="text-3xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60 text-center">
                            {isLogin ? 'Welcome Back' : 'Join Kritexa'}
                        </h2>
                        <p className="text-textMuted font-medium text-center mb-8">
                            {isLogin ? 'Enter your credentials to access your portal.' : 'Create an account to start experiencing AI evaluations.'}
                        </p>

                        {!isLogin && (
                            <div className="w-full relative flex items-center p-1 bg-black/40 border border-white/10 rounded-full shadow-inner mb-6">
                                <button
                                    type="button"
                                    onClick={() => setRole('student')}
                                    className={`relative z-10 flex-1 flex items-center justify-center gap-2 py-3 rounded-full font-bold text-sm transition-all duration-300 ${role === 'student' ? 'text-background' : 'text-textMuted hover:text-white'}`}
                                >
                                    <GraduationCap className="w-4 h-4" /> Student
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole('teacher')}
                                    className={`relative z-10 flex-1 flex items-center justify-center gap-2 py-3 rounded-full font-bold text-sm transition-all duration-300 ${role === 'teacher' ? 'text-background' : 'text-textMuted hover:text-white'}`}
                                >
                                    <User className="w-4 h-4" /> Teacher
                                </button>

                                {/* Sliding Pill */}
                                <div
                                    className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-full transition-transform duration-500 ease-spring shadow-[0_0_15px_rgba(255,255,255,0.5)] ${role === 'student' ? 'translate-x-0' : 'translate-x-[calc(100%+6px)]'}`}
                                />
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="w-full space-y-4">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-textMuted" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-textMuted/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all shadow-inner"
                                    placeholder="Email Address"
                                />
                            </div>

                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-textMuted" />
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-textMuted/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all shadow-inner"
                                    placeholder="Password"
                                />
                            </div>

                            {(!isLogin && role === 'student') && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="relative"
                                >
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <GraduationCap className="h-5 w-5 text-textMuted" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        value={formData.roll_number}
                                        onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
                                        className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-textMuted/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all shadow-inner"
                                        placeholder="Roll Number"
                                    />
                                </motion.div>
                            )}

                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className={`mt-4 flex items-start gap-3 text-sm font-bold px-5 py-3 rounded-xl border ${error.includes('successfully') ? 'bg-secondary/10 border-secondary/20 text-secondary' : 'bg-accent/10 border-accent/20 text-accent'}`}
                                    >
                                        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                                        <span>{error}</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full relative flex items-center justify-center gap-3 py-4 rounded-2xl font-black text-lg transition-all duration-300 mt-6 group
                    ${loading
                                        ? 'bg-surface/50 text-textMuted cursor-not-allowed border border-white/5'
                                        : 'bg-white text-background hover:shadow-[0_0_30px_-5px_rgba(255,255,255,0.4)]'
                                    }`}
                            >
                                {loading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        {isLogin ? 'Sign In' : 'Create Account'}
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                                {/* Shine effect inside button */}
                                {!loading && (
                                    <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-black/10 to-transparent pointer-events-none rounded-2xl" />
                                )}
                            </button>
                        </form>

                        <p className="mt-8 text-textMuted font-medium">
                            {isLogin ? "Don't have an account? " : "Already have an account? "}
                            <button
                                onClick={() => { setIsLogin(!isLogin); setError(null); }}
                                className="text-white hover:text-primary transition-colors font-bold underline decoration-white/30 underline-offset-4"
                            >
                                {isLogin ? 'Sign Up' : 'Log In'}
                            </button>
                        </p>
                    </div>
            </motion.div>
        </div>
    );
};

export default Auth;
