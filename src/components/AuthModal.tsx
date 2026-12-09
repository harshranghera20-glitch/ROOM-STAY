import React, { useState } from 'react';
import { UserSession } from '../types';
import {
  X,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  Building2,
  Check,
  Lock,
  User,
  Phone,
  Mail
} from 'lucide-react';

interface Props {
  userSession: UserSession;
  onUpdateSession: (session: UserSession) => void;
  onClose: () => void;
  onOpenAdmin: () => void;
}

export const AuthModal: React.FC<Props> = ({
  userSession,
  onUpdateSession,
  onClose,
  onOpenAdmin
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [role, setRole] = useState<'renter' | 'owner'>('renter');
  const [isStudent, setIsStudent] = useState<boolean>(true);
  const [name, setName] = useState<string>(userSession.name || 'Harsh Student');
  const [email, setEmail] = useState<string>(userSession.email || 'student@manavrachna.edu.in');
  const [phone, setPhone] = useState<string>(userSession.phone || '+91 98765 43210');
  const [collegeOrCompany, setCollegeOrCompany] = useState<string>(
    userSession.collegeOrCompany || 'Manav Rachna International Institute (MRIIRS)'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSession({
      isLoggedIn: true,
      role: role,
      name: name || 'RoomStay User',
      email: email || 'user@roomstay.in',
      phone: phone || '+91 99999 88888',
      isStudent,
      collegeOrCompany,
      verifiedKyc: true
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1400] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">RoomStay Safety Account</h3>
              <p className="text-[11px] text-stone-300">Verified Access for Renters & Owners</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs">
          {/* Role Chooser */}
          <div>
            <label className="block text-stone-700 font-bold mb-1.5">I am using RoomStay as:</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('renter')}
                className={`py-2 px-3 rounded-xl border font-bold flex items-center justify-center gap-1.5 transition-all ${
                  role === 'renter'
                    ? 'border-amber-600 bg-amber-50 text-amber-900 shadow-xs'
                    : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-amber-600" />
                <span>Room Hunter</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`py-2 px-3 rounded-xl border font-bold flex items-center justify-center gap-1.5 transition-all ${
                  role === 'owner'
                    ? 'border-amber-600 bg-amber-50 text-amber-900 shadow-xs'
                    : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                <Building2 className="w-4 h-4 text-amber-600" />
                <span>Property Owner</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-stone-700 font-bold mb-1">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-stone-900 text-xs"
                />
                <User className="w-4 h-4 text-stone-400 absolute right-3 top-2.5" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-stone-700 font-bold mb-1">Phone Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-stone-900 text-xs"
                  />
                  <Phone className="w-4 h-4 text-stone-400 absolute right-3 top-2.5" />
                </div>
              </div>
              <div>
                <label className="block text-stone-700 font-bold mb-1">Email</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-stone-900 text-xs"
                  />
                  <Mail className="w-4 h-4 text-stone-400 absolute right-3 top-2.5" />
                </div>
              </div>
            </div>

            {role === 'renter' && (
              <div className="p-3 bg-stone-100 rounded-xl space-y-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-stone-800">
                  <input
                    type="checkbox"
                    checked={isStudent}
                    onChange={(e) => setIsStudent(e.target.checked)}
                  />
                  <span>College Student (Unlock Student Discounts)</span>
                </label>
                {isStudent && (
                  <div>
                    <label className="block text-[11px] text-stone-600 mb-0.5">
                      College / University Name
                    </label>
                    <input
                      type="text"
                      value={collegeOrCompany}
                      onChange={(e) => setCollegeOrCompany(e.target.value)}
                      placeholder="e.g. Manav Rachna / Amity / Delhi Univ"
                      className="w-full px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-xs"
                    />
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl transition-all shadow-md mt-2"
            >
              Confirm Account & Safety Badge
            </button>
          </form>

          {/* Quick Harsh & Vansh Admin Direct Link */}
          <div className="pt-3 border-t border-stone-200 text-center">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              className="text-xs text-amber-700 font-bold hover:underline"
            >
              Are you Harsh or Vansh? Access Partner Admin Console →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
