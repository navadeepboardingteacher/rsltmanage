import React from 'react';
import { 
  Users, 
  BookOpen, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp, 
  Rocket, 
  Upload, 
  FilePlus,
  ArrowRight
} from 'lucide-react';
import { useResult } from '../context/ResultContextCore';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { students, subjects } = useResult();
  const navigate = useNavigate();

  const totalStudents = students.length;
  const passedStudents = students.filter(s => s.status === 'PASS').length;
  const failedStudents = totalStudents - passedStudents;
  const passPercentage = totalStudents > 0 ? ((passedStudents / totalStudents) * 100).toFixed(1) : '0';

  if (totalStudents === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-20 h-20 bg-indigo-600/10 text-indigo-500 rounded-3xl flex items-center justify-center mb-8 shadow-inner"
        >
          <Rocket size={40} />
        </motion.div>
        
        <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">Your Dashboard is Ready!</h2>
        <p className="text-slate-400 text-lg leading-relaxed mb-10">
          Welcome to your new school result workspace. We isolated your data to keep it secure and private. 
          To see your statistics, start by importing your student records.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <button 
            onClick={() => navigate('/upload')}
            className="group p-6 bg-indigo-600 hover:bg-indigo-500 rounded-2xl text-left border border-white/10 transition-all active:scale-95 shadow-xl shadow-indigo-600/20"
          >
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-4 text-white">
              <Upload size={20} />
            </div>
            <h4 className="font-bold text-white mb-1">Import Master Excel</h4>
            <p className="text-indigo-100/60 text-xs">Upload your XLSX or CSV file to begin.</p>
            <ArrowRight className="text-white/40 group-hover:text-white mt-4 ml-auto" size={16} />
          </button>

          <button 
            onClick={() => navigate('/settings')}
            className="group p-6 bg-slate-900 hover:bg-slate-800 rounded-2xl text-left border border-slate-800 transition-all active:scale-95 shadow-xl"
          >
            <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center mb-4 text-slate-400 group-hover:text-indigo-400">
              <FilePlus size={20} />
            </div>
            <h4 className="font-bold text-white mb-1">Setup School Details</h4>
            <p className="text-slate-500 text-xs">Configure school name, year and signature.</p>
            <ArrowRight className="text-slate-600 group-hover:text-white mt-4 ml-auto" size={16} />
          </button>
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Total Students', value: totalStudents, icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Total Subjects', value: subjects.length, icon: BookOpen, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
    { label: 'Passed', value: passedStudents, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Not Graded (NG)', value: failedStudents, icon: AlertTriangle, color: 'text-rose-400', bg: 'bg-rose-400/10' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">Academic Performance</h3>
          <p className="text-slate-400 text-sm">Real-time stats based on current class results.</p>
        </div>
        <div className="flex items-center gap-2 px-6 py-2.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-2xl text-sm font-black uppercase tracking-wider">
          <TrendingUp size={16} />
          <span>Pass Rate: {passPercentage}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card hover:border-indigo-500/30 transition-all group"
          >
            <div className="flex justify-between items-start mb-2">
              <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Active Class</div>
            </div>
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{stat.label}</p>
              <h4 className="text-4xl font-black text-white mt-1">{stat.value}</h4>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-1 rounded-3xl border border-slate-800/50 bg-slate-900/20">
          <div className="h-72 flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-slate-800/50 rounded-[2rem] gap-4">
             <TrendingUp size={48} className="opacity-20" />
             <p className="text-sm font-medium tracking-wide">Performance distributions will appear here.</p>
          </div>
        </div>
        <div className="glass-card flex flex-col gap-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <h4 className="font-bold text-white text-sm uppercase tracking-widest">Rank #1 - #5</h4>
            <div className="w-6 h-6 rounded bg-amber-500/20 flex items-center justify-center text-amber-500">
              <TrendingUp size={14} />
            </div>
          </div>
          <div className="space-y-4">
             {students.sort((a, b) => b.percentage - a.percentage).slice(0, 5).map((s, idx) => (
               <div key={s.rollNumber} className="flex items-center justify-between p-3 bg-slate-900/30 rounded-2xl border border-slate-800/50">
                 <div className="flex items-center gap-3">
                   <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black border ${
                     idx === 0 ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-slate-800 text-slate-500 border-slate-700'
                   }`}>
                     {idx + 1}
                   </div>
                   <div>
                     <span className="text-sm font-bold text-slate-100">{s.name}</span>
                     <p className="text-[10px] text-slate-500 font-medium">Roll: {s.rollNumber}</p>
                   </div>
                 </div>
                 <div className="text-right">
                   <span className="text-sm font-black text-indigo-400">{s.percentage}%</span>
                   <p className="text-[10px] text-slate-600 font-bold uppercase tracking-tighter">{s.grade}</p>
                 </div>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
