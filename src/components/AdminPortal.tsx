import React, { useState } from 'react';
import { RoomListing, AdminConfig, BookingSettlement, CityName, LocalityName, RoomType } from '../types';
import { formatINR, generateQrDataUrl, generateUpiUrl } from '../utils/upi';
import {
  ShieldCheck,
  Key,
  Lock,
  Unlock,
  Settings,
  CreditCard,
  PlusCircle,
  Trash2,
  CheckCircle,
  XCircle,
  QrCode,
  DollarSign,
  Building,
  Sparkles,
  AlertTriangle,
  LogOut,
  Train,
  Check,
  Mail,
  UserCheck
} from 'lucide-react';

interface Props {
  rooms: RoomListing[];
  adminConfig: AdminConfig;
  settlements: BookingSettlement[];
  onUpdateRooms: (rooms: RoomListing[]) => void;
  onUpdateConfig: (config: AdminConfig) => void;
  onClose: () => void;
}

export const AdminPortal: React.FC<Props> = ({
  rooms,
  adminConfig,
  settlements,
  onUpdateRooms,
  onUpdateConfig,
  onClose
}) => {
  // Private Admin authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [activePartner, setActivePartner] = useState<'harsh' | 'vansh'>('harsh');
  const [emailInput, setEmailInput] = useState<string>('harshranghera20@gmail.com');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [showEmergencyRecovery, setShowEmergencyRecovery] = useState<boolean>(false);
  const [emergencyKeyInput, setEmergencyKeyInput] = useState<string>('');
  const [recoveryAnswerInput, setRecoveryAnswerInput] = useState<string>('');

  // Active sub-tab
  const [activeTab, setActiveTab] = useState<
    'verified_listings' | 'fee_settings' | 'upi_scanner' | 'admin_security' | 'settlement_ledger'
  >('verified_listings');

  // Form states for config
  const [configForm, setConfigForm] = useState<AdminConfig>(adminConfig);
  const [configSaved, setConfigSaved] = useState<boolean>(false);
  const [newEmailToAdd, setNewEmailToAdd] = useState<string>('');

  // Form state for adding new room
  const [showAddRoomModal, setShowAddRoomModal] = useState<boolean>(false);
  const [newRoomTitle, setNewRoomTitle] = useState<string>('');
  const [newRoomCity, setNewRoomCity] = useState<CityName>('Gurugram');
  const [newRoomLocality, setNewRoomLocality] = useState<LocalityName>('Sector 56');
  const [newRoomPrice, setNewRoomPrice] = useState<number>(12000);
  const [newRoomDeposit, setNewRoomDeposit] = useState<number>(12000);
  const [newRoomType, setNewRoomType] = useState<RoomType>('Single Private');
  const [newRoomMetro, setNewRoomMetro] = useState<string>('Sector 56 Rapid Metro');
  const [newRoomMetroDist, setNewRoomMetroDist] = useState<number>(400);
  const [newRoomOwner, setNewRoomOwner] = useState<string>('Harsh Ranghera Verified Desk');
  const [newRoomPhone, setNewRoomPhone] = useState<string>('+91 98112 45890');
  const [newRoomEmail, setNewRoomEmail] = useState<string>('owner@gurugramresidency.in');
  const [newRoomStudent, setNewRoomStudent] = useState<boolean>(true);
  const [newRoomFood, setNewRoomFood] = useState<boolean>(false);
  const [newRoomDesc, setNewRoomDesc] = useState<string>('');

  // Authentication Handlers
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanPass = passwordInput.trim();

    // Check email authorization
    const isHarshEmail = configForm.harshAllowedEmails.map((em) => em.toLowerCase()).includes(cleanEmail);
    const isVanshEmail = configForm.vanshAllowedEmails.map((em) => em.toLowerCase()).includes(cleanEmail);

    if (activePartner === 'harsh') {
      if (!isHarshEmail) {
        setLoginError(`Unauthorized Email: "${cleanEmail}" is not registered for Harsh. Access is restricted.`);
        return;
      }
      const validPass = cleanPass === 'harsh2026' || cleanPass === configForm.emergencyMasterKeyHarsh;
      if (!validPass) {
        setLoginError('Incorrect password for Harsh. Use Emergency Recovery token if forgotten.');
        return;
      }
      setIsAuthenticated(true);
    } else {
      if (!isVanshEmail) {
        setLoginError(`Unauthorized Email: "${cleanEmail}" is not registered for Vansh. Access is restricted.`);
        return;
      }
      const validPass = cleanPass === 'vansh2026' || cleanPass === configForm.emergencyMasterKeyVansh;
      if (!validPass) {
        setLoginError('Incorrect password for Vansh. Use Emergency Recovery token if forgotten.');
        return;
      }
      setIsAuthenticated(true);
    }
  };

  const handleEmergencyRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    const correctKey =
      activePartner === 'harsh'
        ? configForm.emergencyMasterKeyHarsh
        : configForm.emergencyMasterKeyVansh;

    const keyMatches = emergencyKeyInput.trim().toUpperCase() === correctKey.toUpperCase();
    const answerMatches =
      recoveryAnswerInput.trim().toLowerCase() === configForm.securityAnswer.toLowerCase();

    if (keyMatches || answerMatches) {
      setIsAuthenticated(true);
      setShowEmergencyRecovery(false);
      setLoginError('');
      alert(`Master Access Granted to ${activePartner === 'harsh' ? 'Harsh' : 'Vansh'}. You may now manage settings.`);
    } else {
      setLoginError('Master Key or Security Answer does not match.');
    }
  };

  // Listings Handlers
  const toggleRoomVerification = (roomId: string) => {
    const updated = rooms.map((r) =>
      r.id === roomId ? { ...r, verified: !r.verified } : r
    );
    onUpdateRooms(updated);
  };

  const deleteRoom = (roomId: string) => {
    if (confirm('Are you sure you want to delete this listing from RoomStay?')) {
      const updated = rooms.filter((r) => r.id !== roomId);
      onUpdateRooms(updated);
    }
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const coords: [number, number] =
      newRoomCity === 'Gurugram'
        ? [28.435 + Math.random() * 0.04, 77.08 + Math.random() * 0.03]
        : newRoomCity === 'Faridabad'
        ? [28.41 + Math.random() * 0.05, 77.30 + Math.random() * 0.02]
        : newRoomCity === 'Bengaluru'
        ? [12.93 + Math.random() * 0.03, 77.62 + Math.random() * 0.02]
        : [28.65, 77.21];

    const newListing: RoomListing = {
      id: `room-custom-${Date.now()}`,
      title: newRoomTitle || `${newRoomType} in ${newRoomLocality}`,
      city: newRoomCity,
      locality: newRoomLocality,
      address: `${newRoomLocality}, near ${newRoomMetro}, ${newRoomCity}`,
      coordinates: coords,
      price: newRoomPrice,
      originalPrice: Math.round(newRoomPrice * 1.1),
      deposit: newRoomDeposit,
      roomType: newRoomType,
      furnishing: 'Fully Furnished',
      nearestMetro: newRoomMetro,
      metroDistanceMeters: newRoomMetroDist,
      walkingTimeToMetroMin: Math.round(newRoomMetroDist / 80),
      studentFriendly: newRoomStudent,
      workingProFriendly: true,
      verified: true,
      availableDate: 'Immediate',
      images: ['/src/assets/images/room_gurugram_cybercity_1794404874599.jpg'],
      amenities: ['High Speed WiFi', 'Air Conditioner', 'Attached Washroom', 'Power Backup'],
      ownerName: newRoomOwner,
      ownerPhone: newRoomPhone,
      ownerEmail: newRoomEmail || 'owner@roomstay.in',
      ownerWhatsapp: newRoomPhone,
      callingHours: '9:00 AM - 8:30 PM',
      rating: 5.0,
      reviewsCount: 1,
      description: newRoomDesc || `Verified room managed via RoomStay founders Harsh & Vansh.`,
      foodIncluded: newRoomFood,
      rules: ['Clean surroundings', 'Timely rent payment']
    };

    onUpdateRooms([newListing, ...rooms]);
    setShowAddRoomModal(false);
    alert('Listing successfully created and marked as RoomStay Verified!');
  };

  // Config save
  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig(configForm);
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 2500);
  };

  const handleAddAdminEmail = (partner: 'harsh' | 'vansh') => {
    if (!newEmailToAdd || !newEmailToAdd.includes('@')) return;
    const clean = newEmailToAdd.trim().toLowerCase();
    if (partner === 'harsh') {
      if (!configForm.harshAllowedEmails.includes(clean)) {
        const updated = {
          ...configForm,
          harshAllowedEmails: [...configForm.harshAllowedEmails, clean]
        };
        setConfigForm(updated);
        onUpdateConfig(updated);
      }
    } else {
      if (!configForm.vanshAllowedEmails.includes(clean)) {
        const updated = {
          ...configForm,
          vanshAllowedEmails: [...configForm.vanshAllowedEmails, clean]
        };
        setConfigForm(updated);
        onUpdateConfig(updated);
      }
    }
    setNewEmailToAdd('');
  };

  const handleRemoveAdminEmail = (partner: 'harsh' | 'vansh', emailToRemove: string) => {
    if (partner === 'harsh') {
      if (configForm.harshAllowedEmails.length <= 1) {
        alert('Harsh must have at least one authorized email!');
        return;
      }
      const updated = {
        ...configForm,
        harshAllowedEmails: configForm.harshAllowedEmails.filter((em) => em !== emailToRemove)
      };
      setConfigForm(updated);
      onUpdateConfig(updated);
    } else {
      const updated = {
        ...configForm,
        vanshAllowedEmails: configForm.vanshAllowedEmails.filter((em) => em !== emailToRemove)
      };
      setConfigForm(updated);
      onUpdateConfig(updated);
    }
  };

  const totalRevenueCollected = settlements.reduce((sum, s) => sum + s.platformFee, 0);

  // Private Login Screen for Harsh & Vansh
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-[1400] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="px-6 py-5 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-500/20 text-teal-400 rounded-xl">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">Private Partner Console</h3>
                <p className="text-[11px] text-stone-300">Harsh & Vansh Exclusive Access</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition-colors"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            {/* Partner Selector */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setActivePartner('harsh');
                  setEmailInput('harshranghera20@gmail.com');
                  setPasswordInput('');
                  setLoginError('');
                }}
                className={`py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                  activePartner === 'harsh'
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Harsh (Primary)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePartner('vansh');
                  setEmailInput('vansh.partner@roomstay.in');
                  setPasswordInput('');
                  setLoginError('');
                }}
                className={`py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                  activePartner === 'vansh'
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Vansh (Partner)
              </button>
            </div>

            {loginError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            {!showEmergencyRecovery ? (
              <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
                {/* Authorized Email Input */}
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Designated {activePartner === 'harsh' ? 'Harsh' : 'Vansh'} Admin Email
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="e.g. harshranghera20@gmail.com"
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <Mail className="w-4 h-4 text-stone-400 absolute right-3 top-3" />
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1">
                    Allowed for {activePartner}:{' '}
                    <span className="font-mono text-stone-700">
                      {activePartner === 'harsh'
                        ? configForm.harshAllowedEmails.join(', ')
                        : configForm.vanshAllowedEmails.join(', ')}
                    </span>
                  </p>
                </div>

                {/* Password */}
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Admin Passkey
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter admin passkey"
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <Key className="w-4 h-4 text-stone-400 absolute right-3 top-3" />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4 text-teal-400" />
                  <span>Authenticate Admin Access</span>
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEmergencyRecovery(true);
                      setLoginError('');
                    }}
                    className="text-xs text-amber-700 font-semibold hover:underline"
                  >
                    Forgot Password / Emergency Token Override
                  </button>
                </div>
              </form>
            ) : (
              /* Emergency Recovery */
              <form onSubmit={handleEmergencyRecovery} className="space-y-4 bg-amber-50/60 p-4 rounded-2xl border border-amber-200 text-xs">
                <div className="font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700" />
                  <span>Harsh & Vansh Emergency Partner Recovery</span>
                </div>
                <p className="text-[11px] text-stone-600">
                  Use your master token or security answer to bypass if you lost access:
                </p>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Master Token
                  </label>
                  <input
                    type="text"
                    value={emergencyKeyInput}
                    onChange={(e) => setEmergencyKeyInput(e.target.value)}
                    placeholder={`e.g. ${activePartner === 'harsh' ? 'HARSH-SUPERADMIN-2026' : 'VANSH-ADMIN-2026'}`}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-mono text-xs text-stone-900 uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    OR Security Question: {configForm.securityQuestion}
                  </label>
                  <input
                    type="text"
                    value={recoveryAnswerInput}
                    onChange={(e) => setRecoveryAnswerInput(e.target.value)}
                    placeholder="e.g. Gurugram"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-xs text-stone-900"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEmergencyRecovery(false)}
                    className="px-3 py-2 bg-stone-200 text-stone-700 font-bold rounded-lg hover:bg-stone-300"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>Unlock Console</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Console
  return (
    <div className="fixed inset-0 z-[1400] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-5xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-stone-900 text-white flex flex-wrap items-center justify-between gap-4 border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-500/20 text-teal-400 rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">RoomStay Founder Console</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded">
                  {activePartner === 'harsh' ? 'Harsh Ranghera (Primary)' : 'Vansh (Partner)'} Verified
                </span>
              </div>
              <p className="text-xs text-stone-300">
                Active UPI: <b>{configForm.activeUpiId}</b> · All India Coverage Active
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAuthenticated(false)}
              className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Console</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition-colors"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 bg-stone-100 border-b border-stone-200 flex items-center gap-2 overflow-x-auto text-xs py-2">
          <button
            onClick={() => setActiveTab('verified_listings')}
            className={`px-3.5 py-2 font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'verified_listings'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Building className="w-3.5 h-3.5 text-teal-600" />
            <span>Pan-India Inventory ({rooms.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('fee_settings')}
            className={`px-3.5 py-2 font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'fee_settings'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            <span>Fee Cutout & Brokerage</span>
          </button>

          <button
            onClick={() => setActiveTab('upi_scanner')}
            className={`px-3.5 py-2 font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'upi_scanner'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <QrCode className="w-3.5 h-3.5 text-blue-600" />
            <span>Harsh's Scanner & UPI (oksbi)</span>
          </button>

          <button
            onClick={() => setActiveTab('admin_security')}
            className={`px-3.5 py-2 font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'admin_security'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Key className="w-3.5 h-3.5 text-purple-600" />
            <span>Partner Email Security</span>
          </button>

          <button
            onClick={() => setActiveTab('settlement_ledger')}
            className={`px-3.5 py-2 font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'settlement_ledger'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 text-stone-700" />
            <span>Revenue & Settlements ({settlements.length})</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 p-6 overflow-y-auto bg-stone-50/60">
          {/* TAB 1: LISTINGS */}
          {activeTab === 'verified_listings' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-stone-900">
                    Live Verified Listings across Whole India
                  </h4>
                  <p className="text-xs text-stone-500">
                    Gurugram, Faridabad, Delhi, Bengaluru, Pune, Mumbai, Hyderabad, Kota.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddRoomModal(true)}
                  className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4 text-teal-400" />
                  <span>Add Room Listing</span>
                </button>
              </div>

              {/* Table */}
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-stone-100 text-stone-600 uppercase tracking-wider text-[10px] font-bold border-b border-stone-200">
                        <th className="py-3 px-4">Room & Locality</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Rent</th>
                        <th className="py-3 px-4">Land Owner & Email</th>
                        <th className="py-3 px-4">Metro Station</th>
                        <th className="py-3 px-4">Verification</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 text-stone-800">
                      {rooms.map((room) => (
                        <tr key={room.id} className="hover:bg-stone-50/80 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-bold text-stone-900">{room.title}</div>
                            <div className="text-[11px] text-stone-500">{room.locality} · {room.roomType}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded font-semibold text-[10px] bg-teal-50 text-teal-800">
                              {room.city}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-stone-900">
                            {formatINR(room.price)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-stone-900 text-[11px]">{room.ownerName}</div>
                            <a
                              href={`mailto:${room.ownerEmail}`}
                              className="text-[10px] text-teal-700 hover:underline block font-mono truncate max-w-[140px]"
                              title={room.ownerEmail}
                            >
                              {room.ownerEmail}
                            </a>
                            <span className="text-[10px] text-stone-500 font-mono">{room.ownerPhone}</span>
                          </td>
                          <td className="py-3 px-4 text-[11px] text-stone-600">
                            {room.nearestMetro} ({room.metroDistanceMeters}m)
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => toggleRoomVerification(room.id)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors ${
                                room.verified
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                  : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                              }`}
                            >
                              {room.verified ? (
                                <>
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                                  <span>Verified</span>
                                </>
                              ) : (
                                <span>Unverified</span>
                              )}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => deleteRoom(room.id)}
                              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FEE SETTINGS */}
          {activeTab === 'fee_settings' && (
            <div className="max-w-2xl bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-5 text-xs">
              <div>
                <h4 className="text-sm font-bold text-stone-900">
                  Brokerage & Platform Fee Cutout
                </h4>
                <p className="text-stone-500">
                  Fee generated directly to Harsh's UPI account upon settlement.
                </p>
              </div>

              {configSaved && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-bold">
                  ✓ Fee settings updated successfully!
                </div>
              )}

              <form onSubmit={handleSaveConfig} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`p-3 rounded-xl border cursor-pointer ${
                      configForm.feeType === 'flat' ? 'border-teal-600 bg-teal-50 font-bold' : 'border-stone-200'
                    }`}
                  >
                    <div>Flat Settlement Cutout</div>
                    <div className="text-[11px] font-normal text-stone-500">e.g. ₹499 fixed fee</div>
                    <input
                      type="radio"
                      name="feeType"
                      checked={configForm.feeType === 'flat'}
                      onChange={() => setConfigForm({ ...configForm, feeType: 'flat' })}
                      className="mt-2"
                    />
                  </label>

                  <label
                    className={`p-3 rounded-xl border cursor-pointer ${
                      configForm.feeType === 'percentage' ? 'border-teal-600 bg-teal-50 font-bold' : 'border-stone-200'
                    }`}
                  >
                    <div>Percentage of Rent</div>
                    <div className="text-[11px] font-normal text-stone-500">e.g. 3.5% of monthly rent</div>
                    <input
                      type="radio"
                      name="feeType"
                      checked={configForm.feeType === 'percentage'}
                      onChange={() => setConfigForm({ ...configForm, feeType: 'percentage' })}
                      className="mt-2"
                    />
                  </label>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    {configForm.feeType === 'flat' ? 'Flat Amount (₹)' : 'Percentage Rate (%)'}
                  </label>
                  <input
                    type="number"
                    value={configForm.feeType === 'flat' ? configForm.flatFeeAmount : configForm.percentageFeeRate}
                    onChange={(e) =>
                      configForm.feeType === 'flat'
                        ? setConfigForm({ ...configForm, flatFeeAmount: Number(e.target.value) })
                        : setConfigForm({ ...configForm, percentageFeeRate: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-stone-50 border rounded-xl font-bold font-mono text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-stone-900 text-white font-bold rounded-xl shadow-md"
                >
                  Save Fee Settings
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: HARSH SCANNER & UPI */}
          {activeTab === 'upi_scanner' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-stone-900">
                    Harsh Ranghera Official Scanner & UPI Setup
                  </h4>
                  <p className="text-stone-500">
                    Connected to Google Pay UPI ID <b>harshranghera20@oksbi</b>.
                  </p>
                </div>

                <form onSubmit={handleSaveConfig} className="space-y-4">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      Harsh's Real UPI ID
                    </label>
                    <input
                      type="text"
                      value={configForm.harshUpiId}
                      onChange={(e) =>
                        setConfigForm({
                          ...configForm,
                          harshUpiId: e.target.value.trim(),
                          activeUpiId: e.target.value.trim()
                        })
                      }
                      className="w-full px-3 py-2 bg-teal-50 border border-teal-300 rounded-xl font-mono font-bold text-teal-900"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      Payee Name
                    </label>
                    <input
                      type="text"
                      value={configForm.partnerName}
                      onChange={(e) =>
                        setConfigForm({ ...configForm, partnerName: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-stone-50 border rounded-xl font-bold"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl shadow-md"
                  >
                    Save UPI & QR Configuration
                  </button>
                </form>
              </div>

              {/* Uploaded QR Display */}
              <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider mb-2">
                  Harsh's Active Google Pay Scanner
                </span>
                <div className="p-3 bg-white border border-stone-200 rounded-2xl shadow-md max-w-[200px]">
                  <img
                    src="/assets/aistudio/Harsh_QR_Code_c53c5a06.jpg"
                    alt="Harsh Ranghera QR"
                    className="w-44 h-auto rounded-xl object-contain mx-auto"
                  />
                </div>
                <div className="mt-3 font-mono font-bold text-stone-900">
                  {configForm.activeUpiId}
                </div>
                <div className="text-[11px] text-stone-500">
                  Verified Google Pay QR Code
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PARTNER EMAIL SECURITY */}
          {activeTab === 'admin_security' && (
            <div className="max-w-2xl bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-6 text-xs">
              <div>
                <h4 className="text-sm font-bold text-stone-900">
                  Partner Admin Email Authorization Desk
                </h4>
                <p className="text-stone-500">
                  Only designated emails can authenticate into this console.
                </p>
              </div>

              {/* Harsh Authorized Emails */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                <div className="font-bold text-stone-900 flex justify-between items-center">
                  <span>Harsh's Whitelisted Admin Emails:</span>
                  <span className="text-teal-700 text-[11px]">Primary Founder</span>
                </div>
                <div className="space-y-1.5">
                  {configForm.harshAllowedEmails.map((em) => (
                    <div
                      key={em}
                      className="flex items-center justify-between p-2 bg-white border border-stone-200 rounded-xl"
                    >
                      <span className="font-mono text-stone-800">{em}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAdminEmail('harsh', em)}
                        className="text-stone-400 hover:text-red-600 text-[11px]"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-2">
                  <input
                    type="email"
                    value={newEmailToAdd}
                    onChange={(e) => setNewEmailToAdd(e.target.value)}
                    placeholder="Add new admin email for Harsh..."
                    className="flex-1 px-3 py-1.5 bg-white border rounded-xl text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddAdminEmail('harsh')}
                    className="px-3.5 py-1.5 bg-stone-900 text-white font-bold rounded-xl"
                  >
                    Add Email
                  </button>
                </div>
              </div>

              {/* Vansh Authorized Emails */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                <div className="font-bold text-stone-900 flex justify-between items-center">
                  <span>Vansh's Whitelisted Admin Emails:</span>
                  <span className="text-stone-600 text-[11px]">Partner Admin</span>
                </div>
                <div className="space-y-1.5">
                  {configForm.vanshAllowedEmails.map((em) => (
                    <div
                      key={em}
                      className="flex items-center justify-between p-2 bg-white border border-stone-200 rounded-xl"
                    >
                      <span className="font-mono text-stone-800">{em}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAdminEmail('vansh', em)}
                        className="text-stone-400 hover:text-red-600 text-[11px]"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SETTLEMENT LEDGER */}
          {activeTab === 'settlement_ledger' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border rounded-2xl p-4 shadow-xs">
                  <span className="text-stone-500 block">Total Fees Credited</span>
                  <span className="text-2xl font-extrabold text-teal-700 font-mono">
                    {formatINR(totalRevenueCollected)}
                  </span>
                  <span className="text-[10px] text-stone-400 block mt-1">
                    Deposited to {configForm.activeUpiId}
                  </span>
                </div>
                <div className="bg-white border rounded-2xl p-4 shadow-xs">
                  <span className="text-stone-500 block">Total Bookings Settled</span>
                  <span className="text-2xl font-extrabold text-stone-900 font-mono">
                    {settlements.length}
                  </span>
                </div>
                <div className="bg-white border rounded-2xl p-4 shadow-xs">
                  <span className="text-stone-500 block">Active Pan-India Cities</span>
                  <span className="text-2xl font-extrabold text-amber-700 font-mono">8</span>
                </div>
              </div>

              {/* Table */}
              <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
                {settlements.length === 0 ? (
                  <div className="p-8 text-center text-stone-500">
                    No bookings settled yet. As soon as a user scans Harsh's QR code and submits UTR, it appears here in real time.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-stone-100 text-stone-600 text-[10px] uppercase font-bold border-b">
                          <th className="py-3 px-4">Ref</th>
                          <th className="py-3 px-4">Tenant</th>
                          <th className="py-3 px-4">City</th>
                          <th className="py-3 px-4">Fee Cutout</th>
                          <th className="py-3 px-4">UTR</th>
                          <th className="py-3 px-4">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y text-stone-800">
                        {settlements.map((s) => (
                          <tr key={s.id} className="hover:bg-stone-50">
                            <td className="py-3 px-4 font-mono font-bold">{s.id}</td>
                            <td className="py-3 px-4 font-semibold">{s.renterName}</td>
                            <td className="py-3 px-4">{s.city}</td>
                            <td className="py-3 px-4 font-mono font-bold text-teal-700">
                              +{formatINR(s.platformFee)}
                            </td>
                            <td className="py-3 px-4 font-mono">{s.transactionRef}</td>
                            <td className="py-3 px-4 text-stone-500">{s.paidAt}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal: Add Room */}
        {showAddRoomModal && (
          <div className="fixed inset-0 z-[1500] bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b pb-2">
                <h4 className="font-bold text-sm text-stone-900">Add Room to Pan-India Inventory</h4>
                <button onClick={() => setShowAddRoomModal(false)}>
                  <XCircle className="w-5 h-5 text-stone-400" />
                </button>
              </div>

              <form onSubmit={handleCreateRoom} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={newRoomTitle}
                    onChange={(e) => setNewRoomTitle(e.target.value)}
                    placeholder="e.g. Sunny room near HSR Layout / Cyber City"
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">City</label>
                    <select
                      value={newRoomCity}
                      onChange={(e) => setNewRoomCity(e.target.value as CityName)}
                      className="w-full px-3 py-2 border rounded-xl"
                    >
                      <option value="Gurugram">Gurugram</option>
                      <option value="Faridabad">Faridabad</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Pune">Pune</option>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Kota">Kota</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Rent (₹/mo)</label>
                    <input
                      type="number"
                      value={newRoomPrice}
                      onChange={(e) => setNewRoomPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Nearest Metro / Station</label>
                    <input
                      type="text"
                      value={newRoomMetro}
                      onChange={(e) => setNewRoomMetro(e.target.value)}
                      placeholder="e.g. HSR Yellow Metro"
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Distance (Meters)</label>
                    <input
                      type="number"
                      value={newRoomMetroDist}
                      onChange={(e) => setNewRoomMetroDist(Number(e.target.value))}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Land Owner Name</label>
                    <input
                      type="text"
                      value={newRoomOwner}
                      onChange={(e) => setNewRoomOwner(e.target.value)}
                      placeholder="e.g. Col. Rajesh Sharma"
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Owner Phone</label>
                    <input
                      type="text"
                      value={newRoomPhone}
                      onChange={(e) => setNewRoomPhone(e.target.value)}
                      placeholder="e.g. +91 98112 00000"
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Owner Official Email</label>
                    <input
                      type="email"
                      value={newRoomEmail}
                      onChange={(e) => setNewRoomEmail(e.target.value)}
                      placeholder="e.g. owner@gurugram.in"
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newRoomStudent}
                      onChange={(e) => setNewRoomStudent(e.target.checked)}
                    />
                    <span>College Student Friendly</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newRoomFood}
                      onChange={(e) => setNewRoomFood(e.target.checked)}
                    />
                    <span>Food Included</span>
                  </label>
                </div>

                <div className="pt-3 border-t flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddRoomModal(false)}
                    className="px-4 py-2 bg-stone-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-stone-900 text-white font-bold rounded-xl"
                  >
                    Publish to Live App
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
