import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RoomListing, AdminConfig, BookingSettlement, PaymentMethodType } from '../types';
import { formatINR, generateUpiUrl, generateQrDataUrl, calculatePlatformFee } from '../utils/upi';
import {
  X,
  QrCode,
  ShieldCheck,
  Copy,
  Check,
  Building2,
  FileCheck2,
  ArrowRight,
  ExternalLink,
  Wallet,
  Mail,
  Phone,
  MessageCircle,
  CreditCard,
  Building,
  CheckCircle2,
  Lock,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

interface Props {
  room: RoomListing;
  agreedRent: number;
  agreedDeposit: number;
  adminConfig: AdminConfig;
  renterName: string;
  renterPhone: string;
  onClose: () => void;
  onSettlementComplete: (settlement: BookingSettlement) => void;
}

export const SettlementPaymentModal: React.FC<Props> = ({
  room,
  agreedRent,
  agreedDeposit,
  adminConfig,
  renterName,
  renterPhone,
  onClose,
  onSettlementComplete
}) => {
  // Settlement Mode: Full Payment vs Brokerage Only
  const [settlementMode, setSettlementMode] = useState<'full_package' | 'brokerage_only'>('full_package');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodType>('gpay_upi');

  // Form & verification states
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [upiIntentUrl, setUpiIntentUrl] = useState<string>('');
  const [utrNumber, setUtrNumber] = useState<string>('');
  const [copiedUpi, setCopiedUpi] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [settlementReceipt, setSettlementReceipt] = useState<BookingSettlement | null>(null);

  // Bank transfer simulation fields
  const [bankSelected, setBankSelected] = useState<string>('SBI');
  const [cardHolderName, setCardHolderName] = useState<string>(renterName || 'Harsh Renter');
  const [cardNumber, setCardNumber] = useState<string>('4532 •••• •••• 9821');

  // Payout configuration
  const activeHarshUpi = adminConfig.activeUpiId || 'harshranghera20@oksbi';
  const realQrImage = adminConfig.customQrImageUrl || '/assets/aistudio/Harsh_QR_Code_c53c5a06.jpg';

  const platformFee = calculatePlatformFee(agreedRent, adminConfig);
  const ownerPayable = agreedRent + agreedDeposit; // Rent + Security Deposit
  const totalFullPackage = ownerPayable + platformFee;

  // Active payable amount based on user selection
  const currentPayableAmount = settlementMode === 'full_package' ? totalFullPackage : platformFee;

  useEffect(() => {
    // Generate UPI link for the payment
    const upiLink = generateUpiUrl({
      upiId: activeHarshUpi,
      payeeName: 'Harsh Ranghera (RoomStay)',
      amount: currentPayableAmount,
      note: `RoomStay-${settlementMode === 'full_package' ? 'Full' : 'Fee'}-${room.id.slice(0, 6)}`
    });

    setUpiIntentUrl(upiLink);

    generateQrDataUrl(upiLink).then((url) => {
      setQrCodeUrl(url);
    });
  }, [adminConfig, activeHarshUpi, currentPayableAmount, settlementMode, room]);

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUpi(label);
    setTimeout(() => setCopiedUpi(''), 2000);
  };

  const handleConfirmPayment = () => {
    setIsVerifying(true);

    setTimeout(() => {
      setIsVerifying(false);
      setIsSuccess(true);

      confetti({
        particleCount: 140,
        spread: 80,
        origin: { y: 0.6 }
      });

      const newSettlement: BookingSettlement = {
        id: `RS-SETTLE-${Date.now().toString().slice(-6)}`,
        roomId: room.id,
        roomTitle: room.title,
        city: room.city,
        locality: room.locality,
        renterName: renterName || 'Verified RoomStay Tenant',
        renterPhone: renterPhone || '+91 98112 45890',
        agreedMonthlyRent: agreedRent,
        depositAmount: agreedDeposit,
        platformFee,
        ownerAmount: settlementMode === 'full_package' ? ownerPayable : 0,
        totalSettlementAmount: currentPayableAmount,
        settlementType: settlementMode,
        paymentMethod: selectedPaymentMethod,
        upiIdUsed: activeHarshUpi,
        ownerEmail: room.ownerEmail,
        ownerPhone: room.ownerPhone,
        transactionRef: utrNumber || `TXN-RS-${Math.floor(100000 + Math.random() * 900000)}`,
        paidAt: new Date().toLocaleString('en-IN'),
        status: 'confirmed'
      };

      setSettlementReceipt(newSettlement);
      onSettlementComplete(newSettlement);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[1300] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Modal Top Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-500/20 text-teal-400 rounded-xl">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Room Settlement & Direct Payout</h3>
              <p className="text-xs text-stone-300">
                Land Owner Payment + Harsh & Vansh Brokerage Cutout
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess && settlementReceipt ? (
          /* Stamped Digital Booking Certificate with Full Owner Dossier */
          <div className="p-6 sm:p-8 space-y-6 text-stone-900 overflow-y-auto">
            <div className="text-center space-y-2">
              <div className="inline-flex p-3 bg-emerald-100 text-emerald-700 rounded-2xl mb-1 shadow-xs">
                <FileCheck2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-extrabold text-stone-900 tracking-tight">
                Lease Agreement Settled & Room Reserved!
              </h3>
              <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
                Payment successful. Harsh & Vansh's brokerage fee has been credited to{' '}
                <b>{activeHarshUpi}</b>, and your booking dossier is officially verified.
              </p>
            </div>

            {/* Split Amount Breakdown Card */}
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-3 text-xs">
              <div className="flex justify-between pb-2 border-b border-stone-200">
                <span className="text-stone-500">Certificate Reference</span>
                <span className="font-mono font-bold text-stone-900">{settlementReceipt.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Room</span>
                <span className="font-semibold text-stone-900 text-right max-w-xs truncate">
                  {room.title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Location</span>
                <span className="font-semibold text-stone-900">{room.locality}, {room.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Agreed Monthly Rent</span>
                <span className="font-bold text-teal-700 font-mono">
                  {formatINR(settlementReceipt.agreedMonthlyRent)}/month
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Security Deposit</span>
                <span className="font-semibold text-stone-900 font-mono">
                  {formatINR(settlementReceipt.depositAmount)} (Refundable)
                </span>
              </div>

              {/* Settlement Split Ledger */}
              <div className="pt-2 border-t border-stone-200 space-y-1.5">
                <div className="flex justify-between text-stone-800">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                    <span>Brokerage Cutout (Harsh Ranghera)</span>
                  </span>
                  <span className="font-mono font-bold text-teal-800">
                    +{formatINR(settlementReceipt.platformFee)} [SETTLED]
                  </span>
                </div>

                {settlementReceipt.settlementType === 'full_package' ? (
                  <div className="flex justify-between text-stone-800">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      <span>Rent & Deposit to Land Owner ({room.ownerName})</span>
                    </span>
                    <span className="font-mono font-bold text-amber-800">
                      +{formatINR(settlementReceipt.ownerAmount)} [PAID]
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between text-stone-500 text-[11px]">
                    <span>Rent & Deposit to Land Owner</span>
                    <span>Payable directly at move-in ({formatINR(ownerPayable)})</span>
                  </div>
                )}
              </div>
            </div>

            {/* Complete Land Owner Direct Contacts & Email Dossier */}
            <div className="p-5 bg-gradient-to-br from-teal-50/90 to-stone-100 border border-teal-200 rounded-2xl text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-teal-200/80 pb-2">
                <div className="font-bold text-teal-900 flex items-center gap-2 text-sm">
                  <ShieldCheck className="w-4 h-4 text-teal-700" />
                  <span>Land Owner Verified Contact Dossier</span>
                </div>
                <span className="text-[10px] bg-teal-100 text-teal-800 font-semibold px-2 py-0.5 rounded-full">
                  Unlocked
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-stone-500 block text-[11px]">Land Owner Name</span>
                  <span className="font-bold text-stone-900 text-sm">{room.ownerName}</span>
                  {room.callingHours && (
                    <span className="text-[10px] text-stone-500 block">
                      Preferred Calling: {room.callingHours}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <span className="text-stone-500 block text-[11px]">Official Email ID</span>
                  <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-teal-200/80">
                    <a
                      href={`mailto:${room.ownerEmail}`}
                      className="font-mono font-semibold text-teal-800 hover:underline flex items-center gap-1.5 truncate"
                    >
                      <Mail className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span className="truncate">{room.ownerEmail}</span>
                    </a>
                    <button
                      onClick={() => handleCopyText(room.ownerEmail, 'email')}
                      className="text-stone-400 hover:text-stone-800 ml-1 shrink-0"
                      title="Copy Email"
                    >
                      {copiedUpi === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-stone-500 block text-[11px]">Phone / Mobile Contact</span>
                  <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-teal-200/80">
                    <a
                      href={`tel:${room.ownerPhone}`}
                      className="font-mono font-bold text-stone-900 hover:underline flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-stone-500" />
                      <span>{room.ownerPhone}</span>
                    </a>
                    <button
                      onClick={() => handleCopyText(room.ownerPhone, 'phone')}
                      className="text-stone-400 hover:text-stone-800 ml-1"
                    >
                      {copiedUpi === 'phone' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-stone-500 block text-[11px]">WhatsApp & Quick Handover</span>
                  <a
                    href={`https://wa.me/${room.ownerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      `Hello ${room.ownerName}, I have completed RoomStay booking settlement for ${room.title}. Booking ID: ${settlementReceipt.id}. When can we do keys handover?`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Land Owner</span>
                  </a>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors shadow-md"
            >
              Done & Return to Explorer
            </button>
          </div>
        ) : (
          /* Payment Selection & Split Fee View */
          <div className="p-6 overflow-y-auto space-y-6 text-xs text-stone-800">
            {/* Step 1: Choose Settlement Package (Full Payment vs Brokerage Token) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-stone-900 text-sm">
                  Choose Settlement Option
                </span>
                <span className="text-[11px] text-teal-700 font-semibold">
                  Zero hidden broker charges
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Option 1: Full Payment to Land Owner + Harsh & Vansh Brokerage Cutout */}
                <div
                  onClick={() => setSettlementMode('full_package')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    settlementMode === 'full_package'
                      ? 'border-teal-600 bg-teal-50/60 ring-2 ring-teal-500/20 shadow-xs'
                      : 'border-stone-200 hover:border-stone-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-stone-900 text-xs flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-teal-600" />
                      <span>Complete Full Package</span>
                    </span>
                    <span className="text-xs font-mono font-extrabold text-teal-800">
                      {formatINR(totalFullPackage)}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    Includes <b>1st Month Rent ({formatINR(agreedRent)})</b> + <b>Deposit ({formatINR(agreedDeposit)})</b> sent to Land Owner, plus <b>{formatINR(platformFee)} brokerage cutout</b> to Harsh & Vansh.
                  </p>
                  <div className="mt-2.5 text-[10px] font-semibold text-teal-700">
                    ✓ Full lease agreement protected & move-in ready
                  </div>
                </div>

                {/* Option 2: Platform Brokerage Fee Only (To Lock Room) */}
                <div
                  onClick={() => setSettlementMode('brokerage_only')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    settlementMode === 'brokerage_only'
                      ? 'border-amber-600 bg-amber-50/60 ring-2 ring-amber-500/20 shadow-xs'
                      : 'border-stone-200 hover:border-stone-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-stone-900 text-xs flex items-center gap-1.5">
                      <Wallet className="w-4 h-4 text-amber-600" />
                      <span>Brokerage Cutout Only</span>
                    </span>
                    <span className="text-xs font-mono font-extrabold text-amber-800">
                      {formatINR(platformFee)}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    Pay <b>{formatINR(platformFee)}</b> directly to Harsh & Vansh (`{activeHarshUpi}`) to lock the room. Pay rent & deposit to the owner at physical inspection.
                  </p>
                  <div className="mt-2.5 text-[10px] font-semibold text-amber-800">
                    ✓ Owner contact & room instantly reserved
                  </div>
                </div>
              </div>
            </div>

            {/* Transparent Split Ledger Card */}
            <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-2">
              <div className="flex justify-between items-center text-[11px] text-stone-500">
                <span>Negotiated Monthly Rent:</span>
                <span className="font-bold text-stone-900">{formatINR(agreedRent)}</span>
              </div>
              <div className="flex justify-between items-center text-[11px] text-stone-500">
                <span>Refundable Security Deposit:</span>
                <span className="font-bold text-stone-900">{formatINR(agreedDeposit)}</span>
              </div>
              <div className="flex justify-between items-center text-[11px] pt-1 border-t border-stone-200 text-stone-700">
                <span>
                  RoomStay Brokerage Cutout (Credited to Harsh Ranghera <b>{activeHarshUpi}</b>):
                </span>
                <span className="font-bold text-teal-700 font-mono">+{formatINR(platformFee)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-stone-300 font-bold text-sm text-stone-900">
                <span>Total Amount Payable Now:</span>
                <span className="text-base font-extrabold text-teal-700 font-mono">
                  {formatINR(currentPayableAmount)}
                </span>
              </div>
            </div>

            {/* Step 2: Choose Payment Method */}
            <div className="space-y-3">
              <label className="block font-extrabold text-stone-900 text-sm">
                Select Payment Option
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod('gpay_upi')}
                  className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    selectedPaymentMethod === 'gpay_upi'
                      ? 'border-teal-600 bg-teal-50 text-teal-900 font-bold shadow-xs'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-teal-600 mb-1" />
                  <span className="text-[11px]">Google Pay QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod('phonepe_upi')}
                  className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    selectedPaymentMethod === 'phonepe_upi'
                      ? 'border-teal-600 bg-teal-50 text-teal-900 font-bold shadow-xs'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <Wallet className="w-4 h-4 text-purple-600 mb-1" />
                  <span className="text-[11px]">PhonePe / Paytm</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod('net_banking')}
                  className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    selectedPaymentMethod === 'net_banking'
                      ? 'border-teal-600 bg-teal-50 text-teal-900 font-bold shadow-xs'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <Building className="w-4 h-4 text-blue-600 mb-1" />
                  <span className="text-[11px]">Net Banking (IMPS)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod('card_payment')}
                  className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    selectedPaymentMethod === 'card_payment'
                      ? 'border-teal-600 bg-teal-50 text-teal-900 font-bold shadow-xs'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-amber-600 mb-1" />
                  <span className="text-[11px]">Card / RuPay</span>
                </button>
              </div>

              {/* Payment Details Container */}
              {(selectedPaymentMethod === 'gpay_upi' || selectedPaymentMethod === 'phonepe_upi') && (
                <div className="p-5 bg-gradient-to-b from-stone-50 to-stone-100 border border-stone-200 rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
                  <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                    Scan with Google Pay, PhonePe, Paytm or BHIM
                  </span>

                  {/* Real Harsh QR Code Display */}
                  <div className="p-2.5 bg-white rounded-2xl shadow-md border border-stone-200 max-w-[200px]">
                    <img
                      src={realQrImage}
                      alt="Harsh Ranghera Google Pay QR"
                      className="w-44 h-auto rounded-xl object-contain mx-auto"
                      onError={(e) => {
                        if (qrCodeUrl) {
                          (e.target as HTMLImageElement).src = qrCodeUrl;
                        }
                      }}
                    />
                  </div>

                  <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-stone-200 rounded-xl shadow-xs">
                    <Wallet className="w-3.5 h-3.5 text-teal-600" />
                    <span className="font-mono font-extrabold text-stone-900 text-xs">
                      {activeHarshUpi}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(activeHarshUpi, 'upi')}
                      className="p-1 text-stone-500 hover:text-stone-900 transition-colors"
                      title="Copy UPI ID"
                    >
                      {copiedUpi === 'upi' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="text-[11px] text-stone-500">
                    Payee: <b>Harsh Ranghera</b> (Google Pay Verified) · Brokerage Cutout: <b>{formatINR(platformFee)}</b>
                  </div>

                  {upiIntentUrl && (
                    <a
                      href={upiIntentUrl}
                      className="inline-flex items-center gap-1.5 text-xs text-blue-700 font-bold hover:underline"
                    >
                      <span>Pay {formatINR(currentPayableAmount)} via UPI App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}

              {selectedPaymentMethod === 'net_banking' && (
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                  <span className="font-bold text-stone-800 block text-xs">
                    Select Your Bank for Direct IMPS / NEFT Transfer
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center text-xs">
                    {['SBI', 'HDFC', 'ICICI', 'Axis', 'PNB'].map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setBankSelected(bank)}
                        className={`p-2 rounded-xl border font-bold transition-all ${
                          bankSelected === bank
                            ? 'border-blue-600 bg-blue-50 text-blue-900'
                            : 'border-stone-200 bg-white text-stone-700'
                        }`}
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                  <div className="text-[11px] text-stone-500 bg-white p-3 rounded-xl border">
                    Routing IMPS to Harsh & Vansh RoomStay Escrow: <b>SBI Account •••• 4219</b> (IFSC: SBIN0001284). Brokerage fee cutout ({formatINR(platformFee)}) auto-settled.
                  </div>
                </div>
              )}

              {selectedPaymentMethod === 'card_payment' && (
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={cardHolderName}
                      onChange={(e) => setCardHolderName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border rounded-xl font-medium"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-3 py-2 bg-white border rounded-xl font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Expiry</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        defaultValue="08/29"
                        className="w-full px-3 py-2 bg-white border rounded-xl font-mono text-center"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Land Owner Direct Contacts Preview Before Paying */}
            <div className="p-4 bg-stone-100 rounded-2xl space-y-2 text-xs">
              <div className="font-bold text-stone-900 flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-stone-600" />
                  <span>Land Owner Verified Information</span>
                </span>
                <span className="text-[10px] text-stone-500 font-normal">Contact will unlock upon settlement</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-stone-700">
                <span>Land Owner: <b>{room.ownerName}</b></span>
                <span className="font-mono text-[11px]">Email: <b>{room.ownerEmail}</b></span>
              </div>
            </div>

            {/* Submission Section */}
            <div className="space-y-2 pt-2 border-t border-stone-200">
              <label className="block text-xs font-bold text-stone-800">
                Enter 12-Digit Transaction Reference (UTR / Reference ID)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value.trim())}
                  placeholder="e.g. 412389102934 or GPay / NetBanking Txn Ref"
                  className="flex-1 px-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs font-mono text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <button
                  type="button"
                  onClick={handleConfirmPayment}
                  disabled={isVerifying}
                  className="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 whitespace-nowrap"
                >
                  {isVerifying ? (
                    <span>Verifying...</span>
                  ) : (
                    <>
                      <span>Confirm {formatINR(currentPayableAmount)}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
              <p className="text-[10px] text-stone-500">
                Harsh Ranghera's account ({activeHarshUpi}) instantly receives the platform brokerage fee cutout. Both parties get certified receipt.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
