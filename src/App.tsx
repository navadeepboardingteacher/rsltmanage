import React, { useState } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Upload, 
  FileSpreadsheet, 
  Settings as SettingsIcon, 
  Trash2, 
  ChevronRight,
  Shield,
  LogOut,
  AlertTriangle,
  X,
  PieChart,
  Home
} from 'lucide-react';
import { useResult } from './context/ResultContextCore';
import { useAuth } from './context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import Dashboard from './components/Dashboard';
import FileUpload from './components/FileUpload';
import ResultsTable from './components/ResultsTable';
import Settings from './components/Settings';
import ClassDistribution from './components/ClassDistribution';
import AdminPanel from './components/AdminPanel';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';

const CLASS_ORDER: Record<string, number> = {
  'NUR': -3, 'NURSERY': -3, 'LKG': -2, 'UKG': -1,
  'ONE': 1, 'TWO': 2, 'THREE': 3, 'FOUR': 4, 'FIVE': 5,
  'SIX': 6, 'SEVEN': 7, 'EIGHT': 8, 'NINE': 9, 'TEN': 10,
  '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
  'SHEET': 99
};

const ConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  type?: 'danger' | 'warning';
}> = ({ isOpen, onClose, onConfirm, title, message, type = 'danger' }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative glass w-full max-w-md rounded-2xl border border-slate-800 p-8 shadow-2xl"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>

          <div className="flex flex-col items-center text-center">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${
              type === 'danger' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
            }`}>
              <AlertTriangle size={32} />
            </div>
            
            <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">{message}</p>

            <div className="flex gap-3 w-full">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => { onConfirm(); onClose(); }}
                className={`flex-1 px-6 py-3 rounded-xl font-bold transition-all shadow-lg ${
                  type === 'danger' 
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-500/20' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { config, currentClass, availableClasses, setCurrentClass, resetData, deleteClass } = useResult();
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: 'danger' | 'warning';
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const sortedClasses = [...availableClasses].sort((a, b) => {
    const orderA = CLASS_ORDER[a.toUpperCase()] || 50;
    const orderB = CLASS_ORDER[b.toUpperCase()] || 50;
    if (orderA !== orderB) return orderA - orderB;
    return a.localeCompare(b);
  });

  const handleDeleteClass = (e: React.MouseEvent, className: string) => {
    e.stopPropagation();
    setConfirmModal({
      isOpen: true,
      title: `Delete Class ${className}?`,
      message: `Are you sure you want to delete all data for Class ${className}? This action cannot be undone.`,
      onConfirm: async () => {
        await deleteClass(className);
      },
      type: 'danger'
    });
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/dashboard' },
    { id: 'upload', label: 'Upload Data', icon: Upload, path: '/upload' },
    { id: 'results', label: 'Result Ledger', icon: FileSpreadsheet, path: '/results' },
    { id: 'distribution', label: 'Class Distribution', icon: PieChart, path: '/distribution' },
    { id: 'settings', label: 'School Settings', icon: SettingsIcon, path: '/settings' },
  ];

  if (currentUser?.role === 'admin') {
    navItems.push({ id: 'admin', label: 'User Management', icon: Shield, path: '/admin' });
  }

  const handleReset = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Reset All Data?',
      message: 'This will delete ALL student records and configuration for ALL classes. This is permanent.',
      onConfirm: async () => {
        await resetData();
        navigate('/dashboard');
      },
      type: 'danger'
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const activeId = navItems.find(item => location.pathname === item.path)?.id || 'dashboard';

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <ConfirmationModal 
        {...confirmModal} 
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))} 
      />
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 p-6 flex flex-col gap-8 sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <LayoutDashboard className="text-white" size={24} />
          </div>
          <h1 className="font-bold text-xl tracking-tight text-white">SchlResult</h1>
        </div>

        <nav className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1 custom-scrollbar">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-4 mb-2">Main Menu</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeId === item.id 
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 shadow-inner' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
              }`}
            >
              <item.icon size={18} />
              <span className="font-medium text-sm">{item.label}</span>
              {activeId === item.id && (
                <motion.div layoutId="active" className="ml-auto">
                  <ChevronRight size={14} />
                </motion.div>
              )}
            </button>
          ))}

          {/* Class Switcher Section */}
          <div className="mt-6">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-4 mb-2 flex items-center justify-between">
              Classes
              <span className="bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">{sortedClasses.length}</span>
            </div>
            <div className="flex flex-col gap-1">
              {sortedClasses.map((cls, idx) => (
                <div key={`${cls}-${idx}`} className="group relative">
                  <button
                    onClick={() => setCurrentClass(cls)}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-xl transition-all ${
                      currentClass === cls
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900 border border-transparent'
                    }`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${currentClass === cls ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                    <span className="font-medium text-xs">{cls}</span>
                  </button>
                  <button
                    onClick={(e) => handleDeleteClass(e, cls)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-rose-500/10"
                    title={`Remove Class ${cls}`}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </nav>

        <div className="pt-6 border-t border-slate-800 flex flex-col gap-2">
          {currentUser?.role === 'admin' && (
            <button 
              onClick={handleReset}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
            >
              <Trash2 size={20} />
              <span className="font-medium">Reset Data</span>
            </button>
          )}
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 transition-all border border-transparent hover:border-slate-700"
          >
            <LogOut size={20} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-0 flex items-center justify-between pb-8 border-b border-slate-800/50">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-white">{config.name}</h2>
              <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded text-[10px] font-bold mt-1 uppercase tracking-wider">
                Class {currentClass}
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-1">{config.academicYear} | {config.address}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end mr-4 border-r border-slate-800 pr-4">
              <span className="text-xs font-bold text-slate-300">{currentUser?.username}</span>
              <span className="text-[10px] text-indigo-400 uppercase font-bold tracking-tighter">{currentUser?.role}</span>
            </div>
            <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-400">
              OFFLINE MODE ENABLED
            </div>
          </div>
        </header>

        <div className="mt-8">
          {children}
        </div>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Layout><Dashboard /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/upload" element={
        <ProtectedRoute>
          <Layout><FileUpload onComplete={() => {}} /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/results" element={
        <ProtectedRoute>
          <Layout><ResultsTable /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/distribution" element={
        <ProtectedRoute>
          <Layout><ClassDistribution /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/settings" element={
        <ProtectedRoute>
          <Layout><Settings /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/admin" element={
        <ProtectedRoute requireAdmin={true}>
          <Layout><AdminPanel /></Layout>
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default App;
