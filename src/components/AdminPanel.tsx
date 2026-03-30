import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { User, UserRole } from '../context/AuthContext';
import { 
  Users, 
  UserPlus, 
  Trash2, 
  Edit2, 
  Shield, 
  CheckCircle2, 
  XCircle,
  Clock,
  ArrowLeft,
  Globe,
  Settings,
  Smartphone,
  Info,
  QrCode,
  Save,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type AdminTab = 'users' | 'system';

const AdminPanel: React.FC = () => {
  const { users, addUser, updateUser, deleteUser, publicConfig, updatePublicConfig } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  
  // Public Config Form State
  const [fbLink, setFbLink] = useState(publicConfig?.facebook || '');
  const [waNumber, setWaNumber] = useState(publicConfig?.whatsapp || '');
  const [showContact, setShowContact] = useState(publicConfig?.showContact ?? true);
  const [qrCode, setQrCode] = useState(publicConfig?.qrCode || '');
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [expiresAt, setExpiresAt] = useState<string>('never');

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setRole('user');
    setExpiresAt('never');
    setIsAddingUser(false);
    setEditingUserId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUserId) {
      updateUser(editingUserId, { username, role, expiresAt, ...(password ? { password } : {}) });
    } else {
      addUser({ username, password, role, expiresAt });
    }
    resetForm();
  };

  const handleEdit = (user: User) => {
    setEditingUserId(user.id);
    setUsername(user.username);
    setPassword(''); // Don't show password
    setRole(user.role);
    setExpiresAt(user.expiresAt);
    setIsAddingUser(true);
  };

  const handleSavePublicConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updatePublicConfig({
        id: 'public_contact',
        facebook: fbLink,
        whatsapp: waNumber,
        showContact,
        qrCode,
        notes: 'Buy full database access now!'
      });
      alert('Settings saved successfully!');
    } catch (error) {
      alert('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleQRUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setQrCode(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8 pb-20 text-left">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Settings className="text-indigo-500" size={32} />
            System Administration
          </h2>
          <p className="text-slate-400 mt-2">Manage users and global platform configurations</p>
        </div>

        <div className="flex bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800 self-start">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${
              activeTab === 'users' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users size={18} />
            <span>Users</span>
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${
              activeTab === 'system' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Globe size={18} />
            <span>Public Settings</span>
          </button>
        </div>
      </header>

      {activeTab === 'users' ? (
        <>
          <div className="flex justify-between items-center bg-indigo-600/5 border border-indigo-500/20 p-6 rounded-3xl">
            <div>
              <h4 className="text-indigo-400 font-bold uppercase tracking-widest text-[10px] mb-1">User Management</h4>
              <p className="text-slate-100 text-lg font-bold">Manage system access for your staff</p>
            </div>
            <button
              onClick={() => setIsAddingUser(true)}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
            >
              <UserPlus size={20} />
              <span>Add New User</span>
            </button>
          </div>

          <AnimatePresence>
            {isAddingUser && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-white">
                    {editingUserId ? 'Edit User' : 'Create New User'}
                  </h3>
                  <button onClick={resetForm} className="text-slate-500 hover:text-white transition-colors">
                    <ArrowLeft size={20} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400 ml-1">Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400 ml-1">
                      {editingUserId ? 'Password (leave blank to keep current)' : 'Password'}
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all"
                      required={!editingUserId}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400 ml-1">Access Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all appearance-none"
                    >
                      <option value="user">User (Dashboard Access)</option>
                      <option value="admin">Administrator (Full Access)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400 ml-1">Expiration Type</label>
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setExpiresAt('never')}
                        className={`flex-1 py-3 rounded-xl border transition-all ${
                          expiresAt === 'never' 
                            ? 'bg-indigo-600/10 border-indigo-600/50 text-indigo-400 shadow-inner' 
                            : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-white'
                        }`}
                      >
                        Never Expire
                      </button>
                      <input
                        type="date"
                        value={expiresAt === 'never' ? '' : expiresAt}
                        onChange={(e) => setExpiresAt(e.target.value)}
                        className={`flex-1 px-4 py-3 rounded-xl border transition-all outline-none ${
                          expiresAt !== 'never' 
                            ? 'bg-indigo-600/10 border-indigo-600/50 text-indigo-400 ring-2 ring-indigo-500/20 shadow-inner' 
                            : 'bg-slate-950 border-slate-800 text-slate-500 focus:text-white'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2 flex justify-end gap-4 mt-4">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-8 py-3 text-slate-400 hover:text-white font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-10 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                    >
                      {editingUserId ? 'Save Changes' : 'Create User'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="px-8 py-6 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
              <h3 className="font-bold text-white uppercase tracking-wider text-xs">System Users ({users.length})</h3>
              <div className="flex items-center gap-6 text-xs text-slate-500">
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Active</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500" /> Expired</div>
              </div>
            </div>
            
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="px-8 py-5 text-sm font-medium text-slate-400">User Details</th>
                  <th className="px-8 py-5 text-sm font-medium text-slate-400">Role</th>
                  <th className="px-8 py-5 text-sm font-medium text-slate-400">Expiration Status</th>
                  <th className="px-8 py-5 text-sm font-medium text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {users.map((user) => {
                  const isExpired = user.expiresAt !== 'never' && new Date(user.expiresAt) < new Date();
                  return (
                    <motion.tr 
                      key={user.id}
                      layout
                      className="hover:bg-slate-800/20 transition-colors group"
                    >
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 ${
                            user.role === 'admin' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {user.role === 'admin' ? <Shield size={22} /> : <Users size={22} />}
                          </div>
                          <div>
                            <div className="font-bold text-white flex items-center gap-2">
                              {user.username}
                              {user.id === '1' && (
                                <span className="text-[10px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded font-mono uppercase tracking-widest border border-slate-700">System Default</span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                              Created {new Date(user.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          user.role === 'admin' 
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                            : 'bg-slate-800 text-slate-500 border border-slate-700'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-sm">
                            {user.expiresAt === 'never' ? (
                              <>
                                <CheckCircle2 size={16} className="text-emerald-500" />
                                <span className="text-slate-300 font-medium tracking-tight">Never Expires</span>
                              </>
                            ) : isExpired ? (
                              <>
                                <XCircle size={16} className="text-red-500" />
                                <span className="text-red-400 font-bold tracking-tight">EXPIRED</span>
                              </>
                            ) : (
                              <>
                                <Clock size={16} className="text-amber-500" />
                                <span className="text-slate-300 font-medium">Expires {new Date(user.expiresAt).toLocaleDateString()}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleEdit(user)}
                            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-all shadow-lg"
                            title="Edit User"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => deleteUser(user.id)}
                            disabled={user.id === '1'} 
                            className="p-2.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all shadow-lg disabled:opacity-30 disabled:hover:bg-red-500/10 disabled:hover:text-red-500"
                            title="Delete User"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl"
            >
              <div className="flex items-center gap-3 mb-8">
                <Smartphone className="text-indigo-500" />
                <h3 className="text-xl font-bold text-white">Login Page Contact Settings</h3>
              </div>

              <form onSubmit={handleSavePublicConfig} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Facebook Link</label>
                    <input
                      type="url"
                      value={fbLink}
                      onChange={(e) => setFbLink(e.target.value)}
                      placeholder="https://facebook.com/page"
                      className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">WhatsApp Number</label>
                    <input
                      type="text"
                      value={waNumber}
                      onChange={(e) => setWaNumber(e.target.value)}
                      placeholder="+977XXXXXXXXXX"
                      className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="p-6 bg-slate-950/50 border border-slate-800 rounded-2xl flex items-center justify-between text-left">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${showContact ? 'bg-indigo-600/20 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
                      {showContact ? <Eye size={24} /> : <EyeOff size={24} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Display on Login Page</h4>
                      <p className="text-xs text-slate-500">Toggle whether to show contact info to non-logged in users</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowContact(!showContact)}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${showContact ? 'bg-indigo-600' : 'bg-slate-700'}`}
                  >
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${showContact ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                <div className="space-y-4 text-left">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Payment QR Code (eSewa/Other)</label>
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1">
                      <div className="relative border-2 border-dashed border-slate-800 rounded-3xl p-8 hover:border-indigo-500/50 transition-colors group">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleQRUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="text-center">
                          <QrCode className="mx-auto text-slate-600 group-hover:text-indigo-500 mb-4 transition-colors" size={40} />
                          <p className="text-sm text-slate-400 font-medium">Click to upload or drag & drop</p>
                          <p className="text-[10px] text-slate-600 mt-2 uppercase tracking-widest">PNG, JPG recommended</p>
                        </div>
                      </div>
                    </div>
                    
                    {qrCode && (
                      <div className="w-full md:w-48 self-center">
                        <div className="bg-white p-3 rounded-2xl shadow-xl">
                          <img src={qrCode} alt="QR Preview" className="w-full h-auto rounded-lg" />
                          <p className="text-center text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-2">QR Preview</p>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => setQrCode('')}
                          className="w-full mt-4 text-[10px] text-red-500 font-bold uppercase tracking-widest hover:text-red-400 transition-colors"
                        >
                          Remove Image
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-800 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-2 px-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black shadow-xl shadow-indigo-600/30 transition-all active:scale-[0.98] disabled:opacity-50"
                  >
                    {isSaving ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Save size={20} />
                        <span>SAVE CONFIGURATION</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>

          <div className="space-y-6 text-left">
            <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-3xl p-8 shadow-xl">
              <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mb-6">
                <Info className="text-white" size={24} />
              </div>
              <h4 className="text-lg font-bold text-white mb-4">How it works</h4>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                When "Display on Login Page" is ON, users will see the section you're configuring here on the left side of the login screen. This is perfect for onboarding new users or selling full database access.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs text-indigo-400 font-bold uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  Increase Sales
                </div>
                <div className="flex items-center gap-3 text-xs text-indigo-400 font-bold uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  Facilitate Payments
                </div>
                <div className="flex items-center gap-3 text-xs text-indigo-400 font-bold uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  Direct Support
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
