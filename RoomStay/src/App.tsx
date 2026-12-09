/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { INITIAL_ROOMS, DEFAULT_ADMIN_CONFIG } from './data/mockRooms';
import { RoomListing, AdminConfig, BookingSettlement, UserSession, CityName } from './types';
import { Navbar } from './components/Navbar';
import { RoomMapGuide } from './components/RoomMapGuide';
import { RoomCard } from './components/RoomCard';
import { NegotiationModal } from './components/NegotiationModal';
import { SettlementPaymentModal } from './components/SettlementPaymentModal';
import { AdminPortal } from './components/AdminPortal';
import { MacGuideModal } from './components/MacGuideModal';
import { AuthModal } from './components/AuthModal';
import { AIChatCompanion } from './components/AIChatCompanion';
import { formatINR } from './utils/upi';
import {
  Search,
  Train,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  MapPin,
  Lock,
  Building2,
  Utensils,
  Leaf,
  Volume2,
  VolumeX
} from 'lucide-react';

export default function App() {
  // Global persistent states
  const [rooms, setRooms] = useState<RoomListing[]>(() => {
    const saved = localStorage.getItem('roomstay_rooms');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const filtered = parsed.filter(
          (r: RoomListing) => (r.locality as string) !== 'Ghata' && (r.locality as string) !== 'Rajiv Chowk'
        );
        return filtered.length > 0 ? filtered : INITIAL_ROOMS;
      } catch (e) {
        return INITIAL_ROOMS;
      }
    }
    return INITIAL_ROOMS;
  });

  const [adminConfig, setAdminConfig] = useState<AdminConfig>(() => {
    const saved = localStorage.getItem('roomstay_admin_config');
    return saved ? JSON.parse(saved) : DEFAULT_ADMIN_CONFIG;
  });

  const [settlements, setSettlements] = useState<BookingSettlement[]>(() => {
    const saved = localStorage.getItem('roomstay_settlements');
    return saved ? JSON.parse(saved) : [];
  });

  const [userSession, setUserSession] = useState<UserSession>({
    isLoggedIn: true,
    role: 'renter',
    name: 'Harsh Renter',
    email: 'harshranghera20@gmail.com',
    phone: '+91 98112 45890',
    isStudent: true,
    collegeOrCompany: 'Manav Rachna International Institute (MRIIRS)',
    verifiedKyc: true
  });

  // UI state
  const [activeSection, setActiveSection] = useState<'explore' | 'map'>('explore');
  const [activeCity, setActiveCity] = useState<'All' | CityName>('All');
  const [selectedLocality, setSelectedLocality] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [maxBudget, setMaxBudget] = useState<number>(35000);
  const [filterStudentOnly, setFilterStudentOnly] = useState<boolean>(false);
  const [filterFoodOnly, setFilterFoodOnly] = useState<boolean>(false);
  const [filterVerifiedOnly, setFilterVerifiedOnly] = useState<boolean>(false);
  const [zenMode, setZenMode] = useState<boolean>(false);

  // Active selected room
  const [selectedRoom, setSelectedRoom] = useState<RoomListing | null>(null);

  // Modal controls
  const [negotiatingRoom, setNegotiatingRoom] = useState<RoomListing | null>(null);
  const [settlingRoom, setSettlingRoom] = useState<{
    room: RoomListing;
    agreedRent: number;
    agreedDeposit: number;
  } | null>(null);

  const [showAdminPortal, setShowAdminPortal] = useState<boolean>(false);
  const [showMacGuide, setShowMacGuide] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  // Keyboard shortcut listener for Harsh & Vansh private access: Cmd+Shift+A or Ctrl+Shift+A
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setShowAdminPortal(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Save room updates
  const handleUpdateRooms = (updatedRooms: RoomListing[]) => {
    setRooms(updatedRooms);
    localStorage.setItem('roomstay_rooms', JSON.stringify(updatedRooms));
  };

  const handleUpdateConfig = (newConfig: AdminConfig) => {
    setAdminConfig(newConfig);
    localStorage.setItem('roomstay_admin_config', JSON.stringify(newConfig));
  };

  const handleSettlementComplete = (newSettlement: BookingSettlement) => {
    const updated = [newSettlement, ...settlements];
    setSettlements(updated);
    localStorage.setItem('roomstay_settlements', JSON.stringify(updated));
  };

  // Filtered rooms logic
  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      if (activeCity !== 'All' && room.city !== activeCity) return false;
      if (selectedLocality !== 'All' && room.locality !== selectedLocality) return false;
      if (room.price > maxBudget) return false;
      if (filterStudentOnly && !room.studentFriendly) return false;
      if (filterFoodOnly && !room.foodIncluded) return false;
      if (filterVerifiedOnly && !room.verified) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = room.title.toLowerCase().includes(query);
        const matchLocality = room.locality.toLowerCase().includes(query);
        const matchMetro = room.nearestMetro.toLowerCase().includes(query);
        const matchCity = room.city.toLowerCase().includes(query);
        const matchAddress = room.address.toLowerCase().includes(query);
        if (!matchTitle && !matchLocality && !matchMetro && !matchCity && !matchAddress) {
          return false;
        }
      }

      return true;
    });
  }, [
    rooms,
    activeCity,
    selectedLocality,
    maxBudget,
    filterStudentOnly,
    filterFoodOnly,
    filterVerifiedOnly,
    searchQuery
  ]);

  const cityList: { label: string; value: 'All' | CityName }[] = [
    { label: 'Whole India', value: 'All' },
    { label: 'Gurugram', value: 'Gurugram' },
    { label: 'Faridabad', value: 'Faridabad' },
    { label: 'Delhi', value: 'Delhi' },
    { label: 'Bengaluru', value: 'Bengaluru' },
    { label: 'Pune', value: 'Pune' },
    { label: 'Mumbai', value: 'Mumbai' },
    { label: 'Hyderabad', value: 'Hyderabad' },
    { label: 'Kota', value: 'Kota' }
  ];

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        zenMode
          ? 'bg-[#f7f5f0] text-stone-900'
          : 'bg-stone-50 text-stone-900'
      } selection:bg-teal-100 selection:text-teal-900`}
    >
      {/* Navbar with 3D logo & Zen Mode */}
      <Navbar
        userSession={userSession}
        onOpenAuthModal={() => setShowAuthModal(true)}
        activeSection={activeSection}
        onNavigateSection={(sec) => {
          setActiveSection(sec as 'explore' | 'map');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        zenMode={zenMode}
        onToggleZenMode={() => setZenMode(!zenMode)}
        onOpenAI={() => {
          // Scroll or trigger AI
          const aiBtn = document.querySelector('button[aria-label="RoomStay AI"]');
          (aiBtn as HTMLElement)?.click();
        }}
      />

      {/* Hero Showcase with 3D Logo Lockup */}
      <section className="bg-white/80 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Brand Mission */}
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-200/80 rounded-full text-xs font-bold text-teal-800">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <span>Pan-India Room Discovery · Founded by Harsh & Vansh</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-stone-900 tracking-tight leading-[1.15]">
                Relaxed room hunting. Direct negotiations. Zero broker stress.
              </h1>

              <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-2xl">
                Explore student & executive rooms across <b>whole India</b> — Gurugram (Sec 56, Cyber City),
                Faridabad (Manav Rachna, Bata, Badarpur, NHPC), Delhi DU Campuses, Bengaluru, Pune, Mumbai, Hyderabad, and Kota.
                Negotiate monthly rent directly with owners and settle your booking with verified lease protection.
              </p>
            </div>

            {/* Right Column: 3D App Emblem Presentation */}
            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-teal-400 to-amber-400 rounded-3xl blur-lg opacity-30 group-hover:opacity-50 transition duration-500"></div>
                <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-3xl overflow-hidden shadow-xl border border-white/60 bg-white">
                  <img
                    src="/assets/aistudio/Logo_c5e3761a.jpg"
                    alt="RoomStay by Harsh & Vansh"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Search & Pan-India City Bar */}
          <div className="mt-8 bg-stone-50/90 p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-xs space-y-4">
            {/* Search + City Selector */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search locality, university or metro (e.g. Manav Rachna, Sec 56, Cyber City, Koramangala, DU)..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-300 rounded-2xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-xs"
                />
              </div>

              {/* Pan-India Cities Segmented Control */}
              <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-2xl shrink-0 overflow-x-auto max-w-full">
                {cityList.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      setActiveCity(item.value);
                      setSelectedLocality('All');
                    }}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 ${
                      activeCity === item.value
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-200/80 text-xs">
              <div className="flex items-center gap-3 flex-wrap">
                <label className="flex items-center gap-1.5 cursor-pointer font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={filterStudentOnly}
                    onChange={(e) => setFilterStudentOnly(e.target.checked)}
                    className="rounded text-teal-600 focus:ring-teal-500"
                  />
                  <span>Student Friendly</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={filterFoodOnly}
                    onChange={(e) => setFilterFoodOnly(e.target.checked)}
                    className="rounded text-teal-600 focus:ring-teal-500"
                  />
                  <span>Meals Included</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={filterVerifiedOnly}
                    onChange={(e) => setFilterVerifiedOnly(e.target.checked)}
                    className="rounded text-teal-600 focus:ring-teal-500"
                  />
                  <span>Harsh & Vansh Verified</span>
                </label>
              </div>

              <div className="text-stone-500 text-[11px]">
                Showing <b>{filteredRooms.length}</b> rooms matching demands
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 space-y-10 w-full">
        {/* Interactive Metro Map Section */}
        <section id="map-guide-section" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Train className="w-5 h-5 text-teal-600" />
                <h2 className="text-xl font-extrabold text-stone-900">
                  Metro Station & Distance Guide
                </h2>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                Every room pin shows exact walking distance to the nearest transit station.
              </p>
            </div>
          </div>

          <RoomMapGuide
            rooms={filteredRooms}
            selectedRoom={selectedRoom}
            onSelectRoom={(r) => setSelectedRoom(r)}
            activeCity={activeCity}
            onCityChange={(city) => {
              setActiveCity(city);
              setSelectedLocality('All');
            }}
          />
        </section>

        {/* Room Inventory Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-stone-200">
            <div>
              <h2 className="text-xl font-extrabold text-stone-900">
                Available Rooms in {activeCity === 'All' ? 'Whole India' : activeCity}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Select any room to inspect amenities, negotiate rent, or settle lease.
              </p>
            </div>
          </div>

          {filteredRooms.length === 0 ? (
            <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-3">
              <Building2 className="w-12 h-12 text-stone-300 mx-auto" />
              <h3 className="text-base font-bold text-stone-900">No rooms match your filter</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Try switching to "Whole India" or resetting filters to see all available listings!
              </p>
              <button
                onClick={() => {
                  setActiveCity('All');
                  setSelectedLocality('All');
                  setSearchQuery('');
                  setFilterStudentOnly(false);
                  setFilterFoodOnly(false);
                  setFilterVerifiedOnly(false);
                }}
                className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  isSelected={selectedRoom?.id === room.id}
                  onSelect={(r) => setSelectedRoom(r)}
                  onNegotiate={(r) => setNegotiatingRoom(r)}
                  onDirectSettle={(r) =>
                    setSettlingRoom({
                      room: r,
                      agreedRent: r.price,
                      agreedDeposit: r.deposit
                    })
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* How Fair Fee Settlement Works */}
        <section className="bg-gradient-to-br from-stone-900 via-stone-900 to-teal-950 text-white rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
              Direct & Transparent
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight">
              Fair direct negotiations with instant UPI settlement.
            </h3>
            <p className="text-xs sm:text-sm text-stone-300 mt-2 leading-relaxed">
              Founded by Harsh and Vansh to replace expensive traditional brokers with a simple flat
              platform convenience fee (credited to Harsh's UPI <b>harshranghera20@oksbi</b>).
              Both renter and owner receive an authentic stamped digital certificate upon settlement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-teal-400/20 text-teal-300 flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h4 className="font-bold text-sm">Search with Metro Walking Guide</h4>
              <p className="text-xs text-stone-300 leading-relaxed">
                Filter by Gurugram, Faridabad, Bengaluru, Delhi, or Kota. Always know the exact walking
                distance to the train station.
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-sm">
                2
              </div>
              <h4 className="font-bold text-sm">Direct Interactive Negotiation</h4>
              <p className="text-xs text-stone-300 leading-relaxed">
                Propose counter-offers directly to the owner. Lock agreed rent and deposit in real time.
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-teal-400/20 text-teal-300 flex items-center justify-center font-bold text-sm">
                3
              </div>
              <h4 className="font-bold text-sm">Scan Harsh's UPI to Lock</h4>
              <p className="text-xs text-stone-300 leading-relaxed">
                Scan Harsh Ranghera's Google Pay scanner (harshranghera20@oksbi) to pay the platform
                convenience fee cutout. Room is locked immediately!
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Discreet Private Admin Portal Link */}
      <footer className="bg-white border-t border-stone-200 mt-12 py-8 text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/Logo_c5e3761a.jpg"
              alt="RoomStay"
              className="w-6 h-6 rounded-lg object-cover"
            />
            <span className="font-bold text-stone-900">RoomStay India</span>
            <span>· Founded by Harsh & Vansh</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <a
              href="/RoomStay.zip"
              download="RoomStay.zip"
              className="font-bold text-teal-700 hover:text-teal-900 transition-colors flex items-center gap-1 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200"
              title="Download entire project folder as RoomStay.zip for Google Drive or Mac M4 backup"
            >
              <span>Download RoomStay (.zip)</span>
            </a>
            <span className="text-stone-300 hidden sm:inline">·</span>
            <button
              onClick={() => setShowMacGuide(true)}
              className="hover:text-stone-900 transition-colors"
            >
              Mac M4 & Storage Architecture
            </button>
            <span className="text-stone-300">·</span>
            {/* Private Admin Entry strictly for Harsh & Vansh */}
            <button
              onClick={() => setShowAdminPortal(true)}
              className="hover:text-stone-900 text-stone-400 hover:text-stone-700 transition-colors flex items-center gap-1"
              title="Private Founder Console (Shortcut: Ctrl+Shift+A)"
            >
              <Lock className="w-3 h-3 text-stone-400" />
              <span>Partner Access (Harsh & Vansh)</span>
            </button>
          </div>

          <div>© {new Date().getFullYear()} RoomStay. Verified Pan-India Student & Professional Housing.</div>
        </div>
      </footer>

      {/* MODALS */}
      {/* 1. Direct Negotiation Modal */}
      {negotiatingRoom && (
        <NegotiationModal
          room={negotiatingRoom}
          renterName={userSession.name}
          onClose={() => setNegotiatingRoom(null)}
          onDealAgreed={(agreedRent, agreedDeposit) => {
            const targetRoom = negotiatingRoom;
            setNegotiatingRoom(null);
            setSettlingRoom({
              room: targetRoom,
              agreedRent,
              agreedDeposit
            });
          }}
        />
      )}

      {/* 2. Settlement & UPI Payment Modal (Harsh's Google Pay QR & harshranghera20@oksbi) */}
      {settlingRoom && (
        <SettlementPaymentModal
          room={settlingRoom.room}
          agreedRent={settlingRoom.agreedRent}
          agreedDeposit={settlingRoom.agreedDeposit}
          adminConfig={adminConfig}
          renterName={userSession.name}
          renterPhone={userSession.phone}
          onClose={() => setSettlingRoom(null)}
          onSettlementComplete={handleSettlementComplete}
        />
      )}

      {/* 3. Private Harsh & Vansh Admin Portal */}
      {showAdminPortal && (
        <AdminPortal
          rooms={rooms}
          adminConfig={adminConfig}
          settlements={settlements}
          onUpdateRooms={handleUpdateRooms}
          onUpdateConfig={handleUpdateConfig}
          onClose={() => setShowAdminPortal(false)}
        />
      )}

      {/* 4. Mac M4 256GB Guide & Python Backend Modal */}
      {showMacGuide && (
        <MacGuideModal onClose={() => setShowMacGuide(false)} />
      )}

      {/* 5. User Safety Auth Modal */}
      {showAuthModal && (
        <AuthModal
          userSession={userSession}
          onUpdateSession={setUserSession}
          onClose={() => setShowAuthModal(false)}
          onOpenAdmin={() => {
            setShowAuthModal(false);
            setShowAdminPortal(true);
          }}
        />
      )}

      {/* 6. RoomStay AI Companion (Chatbot Assistant) */}
      <AIChatCompanion
        rooms={rooms}
        onSelectCity={(city) => {
          setActiveCity(city);
          setSelectedLocality('All');
        }}
        onSelectRoom={(r) => setSelectedRoom(r)}
        onOpenNegotiate={(r) => setNegotiatingRoom(r)}
        onOpenAdmin={() => setShowAdminPortal(true)}
      />
    </div>
  );
}
