import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, Lock, Mail, ArrowRight, ShieldCheck, UserCog, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const { user, error: authError } = await signIn(email, password);
      
      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      if (user) {
        // DEV: bypass admin_profiles check when VITE_DEV_ADMIN_BYPASS=true
        const devBypass = import.meta.env.VITE_DEV_ADMIN_BYPASS === 'true';
        if (devBypass) {
          navigate('/admin/ai-eval');
          return;
        }

        // Production: verify admin role
        const { data: adminProfile, error: profileError } = await supabase
          .from('admin_profiles')
          .select('role')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .single();

        if (profileError || !adminProfile) {
          setError('Access Denied: You do not have administrator privileges.');
          setLoading(false);
          return;
        }

        navigate('/admin/analytics');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden font-sans">
      
      {/* Background Decorators */}
      <div className="absolute top-[-10%] right-[-5%] w-[40rem] h-[40rem] bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-[40rem] h-[40rem] bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>

      {/* Main Glass/Shadow Container (Replicating the Dribbble 25634393 card shadow exactly) */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-5xl flex flex-col md:flex-row bg-white rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(139,92,246,0.15)] relative z-10 min-h-[600px] border border-white/50"
      >
        {/* Left Form Section (Solid Purple) */}
        <div className="w-full md:w-1/2 bg-gradient-to-b from-[#8B5CF6] to-[#7C3AED] p-10 md:p-16 flex flex-col justify-center relative shadow-inner">
          
          {/* Decorative subtle waves/arcs on the purple background */}
          <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
             <svg width="200" height="200" viewBox="0 0 200 200">
               <circle cx="200" cy="0" r="150" fill="none" stroke="white" strokeWidth="40"/>
               <circle cx="200" cy="0" r="80" fill="none" stroke="white" strokeWidth="20"/>
             </svg>
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-12">
              <ShieldCheck className="w-8 h-8 text-white" />
              <span className="text-white font-bold tracking-widest text-lg">OGL ADMIN</span>
            </div>

            <h2 className="text-4xl font-extrabold text-white tracking-tight mb-2">LOGIN</h2>
            <p className="text-purple-200 font-medium mb-8 text-lg uppercase tracking-wider">Welcome Back!</p>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 p-4 bg-red-500/20 border border-red-500/30 rounded-2xl flex items-center gap-3 text-red-100"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </motion.div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-4">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-12 pr-4 py-4 border-0 rounded-2xl text-gray-900 bg-white placeholder-gray-400 focus:ring-4 focus:ring-purple-300 shadow-sm text-lg outline-none transition-shadow"
                    placeholder="Email Address"
                    required
                  />
                </div>

                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-12 pr-4 py-4 border-0 rounded-2xl text-gray-900 bg-white placeholder-gray-400 focus:ring-4 focus:ring-purple-300 shadow-sm text-lg outline-none transition-shadow"
                    placeholder="Password"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm py-2">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-purple-900 focus:ring-purple-400 border-white/40 rounded transition-colors bg-white/20"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-purple-100 font-medium">
                    Remember Me
                  </label>
                </div>
                <div className="text-sm">
                  <a href="#" className="font-semibold text-white hover:text-purple-200 underline decoration-purple-400/50 underline-offset-4 transition-colors">
                    Forgot password?
                  </a>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full relative flex justify-center items-center py-4 px-4 border border-transparent text-lg font-bold rounded-2xl text-purple-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-purple-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {loading ? (
                    <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>Login <ArrowRight className="ml-2 w-5 h-5" /></>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Illustration Section (White Background) */}
        <div className="hidden md:flex w-1/2 bg-white flex-col items-center justify-center p-12 relative overflow-hidden">
             
             {/* Creating a CSS-art replacement for the 3D gifts using elegant intersecting transparent purples */}
             <div className="relative w-full max-w-sm aspect-square flex items-center justify-center">
                {/* Simulated Floating Platform */}
                <div className="absolute bottom-10 w-64 h-16 bg-purple-100 rounded-[100%] blur-md opacity-60"></div>
                <div className="absolute bottom-12 w-48 h-12 bg-purple-200 rounded-[100%] blur-sm opacity-80"></div>
                
                {/* Central Floating Abstract "Gift/Admin" Element */}
                <motion.div 
                   animate={{ y: [0, -15, 0] }}
                   transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                   className="relative z-10 flex items-center justify-center w-40 h-40 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl shadow-2xl shadow-purple-500/30 rotate-12"
                >
                   <UserCog className="w-20 h-20 text-white -rotate-12 opacity-90" />
                   
                   {/* Floating accent elements mimicking the balloons/decorations in dribbble */}
                   <div className="absolute -top-6 -right-6 w-12 h-12 bg-pink-400 rounded-full shadow-lg"></div>
                   <div className="absolute top-10 -left-10 w-8 h-8 bg-purple-300 rounded-full shadow-md"></div>
                   <div className="absolute -bottom-8 right-10 w-16 h-16 bg-indigo-200 rounded-full shadow-sm opacity-60 backdrop-blur-md border border-white/50"></div>
                </motion.div>
                
                {/* Secondary Box */}
                <motion.div 
                   animate={{ y: [0, 10, 0] }}
                   transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                   className="absolute bottom-20 left-10 z-0 flex items-center justify-center w-24 h-24 bg-purple-200 rounded-2xl shadow-xl -rotate-6 border-2 border-white"
                >
                   <Gift className="w-10 h-10 text-purple-600 opacity-70" />
                </motion.div>
             </div>
             
             <div className="text-center mt-12 space-y-2 z-10">
                <h3 className="text-2xl font-bold text-gray-800">Secure Admin Gateway</h3>
                <p className="text-gray-500 max-w-xs mx-auto">Access the AI-powered portal to evaluate candidates and monitor platform pipelines securely.</p>
             </div>
             
        </div>
      </motion.div>
    </div>
  );
}
