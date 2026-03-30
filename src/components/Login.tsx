import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Lock, 
  User, 
  LogIn, 
  LayoutDashboard, 
  Facebook, 
  MessageCircle, 
  QrCode,
  ArrowRight
} from 'lucide-react';
import { motion } from 'framer-motion';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, publicConfig, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(username, password);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Invalid username or password');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-10 h-10 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 bg-slate-900 border border-slate-800 rounded-[2rem] overflow-hidden shadow-2xl">
        
        {/* Left Side: Contact & Info */}
        <div className="relative p-8 lg:p-12 bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 flex flex-col justify-between overflow-hidden">
          {/* Background Decorative Elements */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl animate-pulse" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-400/20 rounded-full -ml-32 -mb-32 blur-3xl animate-pulse" />
          
          <div className="relative z-10 text-left">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-2xl">
                <LayoutDashboard className="text-indigo-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight">SchlResult</h1>
            </div>

            <h2 className="text-4xl font-black text-white leading-tight mb-10">
              Powerful School <br /> 
              Result Management
            </h2>

            {publicConfig?.showContact && (
              <motion.div 
                animate={{ 
                  boxShadow: ["0 0 0px rgba(255, 255, 255, 0)", "0 0 30px rgba(255, 255, 255, 0.15)", "0 0 0px rgba(255, 255, 255, 0)"] 
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="glass p-6 sm:p-8 rounded-[2.5rem] bg-white/10 backdrop-blur-2xl border border-white/30 shadow-2xl shadow-black/40 max-w-sm w-full mx-auto lg:mx-0"
              >
                <div className="flex items-center justify-center gap-3 mb-6 p-4 bg-white/15 rounded-2xl border border-white/20 shadow-inner">
                  <div className="p-2.5 bg-gradient-to-br from-indigo-400 to-violet-500 rounded-xl shadow-lg ring-1 ring-white/40">
                    <QrCode className="text-white drop-shadow-md" size={24} />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-black text-white uppercase text-[13px] tracking-wide drop-shadow-md leading-tight">
                      Contact to Buy
                    </span>
                    <span className="text-indigo-100 font-semibold text-[10px] tracking-wider uppercase">
                      Scan QR to Pay
                    </span>
                  </div>
                </div>
                
                {publicConfig.qrCode ? (
                  <div className="relative group mb-8">
                    <div className="absolute inset-0 bg-white/30 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <img 
                      src={publicConfig.qrCode} 
                      alt="Payment QR" 
                      className="relative w-full aspect-square rounded-[2rem] bg-white p-4 shadow-2xl ring-4 ring-white/40 group-hover:ring-white/60 transition-all duration-300" 
                    />
                  </div>
                ) : (
                  <div className="w-full aspect-square rounded-[2rem] bg-white/10 border-2 border-dashed border-white/30 flex flex-col items-center justify-center mb-8 text-white/70 text-center px-6 gap-4 shadow-inner">
                    <QrCode size={40} className="opacity-40" />
                    <span className="text-sm font-medium leading-relaxed">QR Code<br/>Not Uploaded</span>
                  </div>
                )}

                <div className="space-y-3">
                  <a 
                    href={publicConfig.facebook} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 bg-white hover:bg-slate-50 shadow-xl rounded-2xl transition-all duration-300 group/link"
                  >
                    <div className="w-10 h-10 bg-[#1877F2]/10 rounded-xl flex items-center justify-center group-hover/link:scale-110 transition-transform">
                      <Facebook size={20} className="text-[#1877F2]" fill="currentColor" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900">Facebook Page</span>
                      <span className="text-[10px] text-slate-500 font-medium">Follow our updates</span>
                    </div>
                    <ArrowRight size={14} className="ml-auto text-slate-400 group-hover/link:text-[#1877F2] group-hover/link:translate-x-1 transition-all" />
                  </a>
                  
                  <a 
                    href={`https://wa.me/${publicConfig.whatsapp?.replace(/\+/g, '')}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 bg-emerald-500 hover:bg-emerald-400 shadow-xl rounded-2xl transition-all duration-300 group/link"
                  >
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shadow-inner group-hover/link:scale-110 transition-transform">
                      <MessageCircle size={20} className="text-white" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-white shadow-sm">WhatsApp</span>
                      <span className="text-[10px] text-emerald-50 shadow-sm font-medium">{publicConfig.whatsapp}</span>
                    </div>
                    <ArrowRight size={14} className="ml-auto text-emerald-100 group-hover/link:text-white group-hover/link:translate-x-1 transition-all" />
                  </a>
                </div>
              </motion.div>
            )}
          </div>

          <div className="relative z-10 mt-8 text-left">
            <p className="text-white/30 text-[10px] uppercase tracking-[0.2em] font-black">
              © 2026 SchlResult System
            </p>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-8 lg:p-16 flex flex-col justify-center bg-slate-900">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-10 lg:hidden flex justify-center">
              <div className="flex items-center gap-2">
                <LayoutDashboard className="text-indigo-500" size={24} />
                <h1 className="text-xl font-bold text-white">SchlResult</h1>
              </div>
            </div>

            <div className="mb-10 text-left">
              <h3 className="text-3xl font-bold text-white mb-2 tracking-tight">Welcome Back</h3>
              <p className="text-slate-400">Enter your credentials to access the system</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 text-left">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-500 ml-1">Username</label>
                <div className="relative group">
                  <User 
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-500 transition-colors" 
                    size={20} 
                  />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all shadow-inner"
                    placeholder="Enter username"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-500 ml-1">Password</label>
                <div className="relative group">
                  <Lock 
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-500 transition-colors" 
                    size={20} 
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all shadow-inner"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm py-3 px-4 rounded-xl text-center font-medium"
                >
                  {error}
                </motion.div>
              )}

              <button
                type="submit"
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-lg shadow-lg shadow-indigo-600/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group"
              >
                <span>Sign In</span>
                <LogIn size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
