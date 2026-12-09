import React from 'react';
import { ShieldCheck, UserCheck, Sparkles, Moon, Sun, Download } from 'lucide-react';
import { UserSession } from '../types';

interface Props {
  userSession: UserSession;
  onOpenAuthModal: () => void;
  activeSection: string;
  onNavigateSection: (section: string) => void;
  zenMode: boolean;
  onToggleZenMode: () => void;
  onOpenAI: () => void;
}

export const Navbar: React.FC<Props> = ({
  userSession,
  onOpenAuthModal,
  activeSection,
  onNavigateSection,
  zenMode,
  onToggleZenMode,
  onOpenAI
}) => {
  return (
    <header className="sticky top-0 z-[100] bg-white/95 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Zone with Uploaded Logo Asset */}
        <div
          onClick={() => onNavigateSection('explore')}
          className="flex items-center gap-3 cursor-pointer shrink-0 group"
        >
          <div className="w-9 h-9 rounded-xl overflow-hidden shadow-xs border border-stone-200/80 group-hover:scale-105 transition-transform bg-white flex items-center justify-center">
            <img
              src="/assets/aistudio/Logo_c5e3761a.jpg"
              alt="RoomStay Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-stone-900 whitespace-nowrap">
                RoomStay
              </span>
              <span className="text-[10px] bg-teal-50 text-teal-700 font-bold px-1.5 py-0.5 rounded border border-teal-200/60 hidden sm:inline-block">
                All India
              </span>
            </div>
            <span className="text-[10px] text-stone-400 font-medium -mt-1 hidden sm:block">
              by Harsh & Vansh
            </span>
          </div>
        </div>

        {/* Zone 2: 4-5 Concise Single-Line Text Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
          <button
            onClick={() => onNavigateSection('explore')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-stone-900 ${
              activeSection === 'explore' ? 'text-stone-900 font-bold' : ''
            }`}
          >
            Explore Rooms
          </button>
          <button
            onClick={() => onNavigateSection('map')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-stone-900 ${
              activeSection === 'map' ? 'text-stone-900 font-bold' : ''
            }`}
          >
            Metro & City Map
          </button>
          <button
            onClick={onOpenAI}
            className="transition-colors whitespace-nowrap shrink-0 text-teal-700 hover:text-teal-900 font-semibold flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>AI Companion</span>
          </button>
          <button
            onClick={onToggleZenMode}
            className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              zenMode ? 'text-amber-700 font-bold' : 'hover:text-stone-900 text-stone-500'
            }`}
            title="Toggle calming view"
          >
            <span>{zenMode ? '🌿 Relax Mode On' : '🌱 Relax Mode'}</span>
          </button>
        </nav>

        {/* Zone 3: Actions & 1-Click Download RoomStay Folder */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="/RoomStay.zip"
            download="RoomStay.zip"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-all shadow-xs active:scale-95"
            title="Download the full 'RoomStay' folder as a .zip for Mac M4 or Google Drive backup"
          >
            <Download className="w-3.5 h-3.5 text-teal-600" />
            <span className="hidden lg:inline">Download RoomStay</span>
            <span className="lg:hidden">Download</span>
            <span className="text-[10px] font-normal text-teal-600 bg-white/70 px-1 py-0.2 rounded border border-teal-200">
              .zip
            </span>
          </a>

          <button
            onClick={onOpenAuthModal}
            className="px-3.5 py-2 text-xs font-bold text-white bg-stone-900 hover:bg-stone-800 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-xs"
          >
            <UserCheck className="w-3.5 h-3.5 text-teal-400" />
            <span className="capitalize">
              {userSession.role === 'guest'
                ? 'Sign In'
                : userSession.name.split(' ')[0]}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
