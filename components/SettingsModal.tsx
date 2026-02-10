
import React, { useState } from 'react';
import { Settings, User, Image, Save, X, Check } from 'lucide-react';
import { UserSettings } from '../services/expenseService';

interface SettingsModalProps {
  initialSettings: UserSettings;
  onSave: (settings: UserSettings) => void;
  onClose: () => void;
}

const AVATAR_OPTIONS = [
  'https://i.pravatar.cc/150?u=nick',
  'https://i.pravatar.cc/150?u=sara',
  'https://i.pravatar.cc/150?u=mike',
  'https://i.pravatar.cc/150?u=emma',
  'https://i.pravatar.cc/150?u=alex',
  'https://i.pravatar.cc/150?u=priya',
  'https://i.pravatar.cc/150?u=rahul',
  'https://i.pravatar.cc/150?u=anita',
];

const SettingsModal: React.FC<SettingsModalProps> = ({ initialSettings, onSave, onClose }) => {
  const [settings, setSettings] = useState<UserSettings>(initialSettings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(settings);
  };

  const inputClass = "w-full bg-slate-50 dark:bg-white/5 px-4 py-3 rounded-xl border border-pink-100 dark:border-white/10 focus:ring-2 focus:ring-pink-500 outline-none transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600";

  return (
    <div className="bg-white dark:bg-brand-card p-8 rounded-3xl shadow-2xl border border-pink-100 dark:border-white/5 transition-colors max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-pink-500/10 rounded-2xl text-pink-500">
            <Settings size={24} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">System Settings</h3>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
            <User size={18} />
            <span className="text-xs font-bold uppercase tracking-widest">Profile Identity</span>
          </div>
          
          <div>
            <label className="block text-[10px] font-bold text-pink-500 dark:text-pink-400 uppercase tracking-[0.2em] mb-2">Display Name</label>
            <input
              type="text"
              value={settings.name}
              onChange={(e) => setSettings({ ...settings, name: e.target.value })}
              className={inputClass}
              placeholder="Your name"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-pink-500 dark:text-pink-400 uppercase tracking-[0.2em] mb-4">Choose Avatar</label>
            <div className="grid grid-cols-4 gap-3 mb-6">
              {AVATAR_OPTIONS.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setSettings({ ...settings, avatarUrl: url })}
                  className={`relative group rounded-2xl overflow-hidden border-2 transition-all aspect-square ${
                    settings.avatarUrl === url ? 'border-pink-500 scale-105 ring-4 ring-pink-500/20' : 'border-transparent grayscale hover:grayscale-0'
                  }`}
                >
                  <img src={url} alt="Avatar option" className="w-full h-full object-cover" />
                  {settings.avatarUrl === url && (
                    <div className="absolute inset-0 bg-pink-500/20 flex items-center justify-center">
                      <Check className="text-white" size={24} />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <label className="block text-[10px] font-bold text-pink-500 dark:text-pink-400 uppercase tracking-[0.2em] mb-2">Custom Avatar URL</label>
            <div className="flex gap-4 items-center">
               <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-pink-200 dark:border-white/10">
                  <img src={settings.avatarUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = 'https://i.pravatar.cc/150')}/>
               </div>
               <input
                type="url"
                value={settings.avatarUrl}
                onChange={(e) => setSettings({ ...settings, avatarUrl: e.target.value })}
                className={inputClass}
                placeholder="https://..."
                required
              />
            </div>
          </div>
        </div>

        <div className="pt-4 space-y-3">
          <button
            type="submit"
            className="w-full gradient-purple text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-pink-500/20 active:scale-95 flex items-center justify-center gap-3"
          >
            <Save size={18} />
            SAVE PREFERENCES
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 font-bold py-3 px-6 rounded-2xl transition-all hover:bg-slate-100 dark:hover:bg-white/10 active:scale-95"
          >
            CANCEL
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsModal;
