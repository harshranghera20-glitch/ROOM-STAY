import React, { useState } from 'react';
import { RoomListing, NegotiationMessage } from '../types';
import { formatINR } from '../utils/upi';
import {
  X,
  Send,
  CheckCircle2,
  TrendingDown,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Building,
  User,
  ArrowRight
} from 'lucide-react';

interface Props {
  room: RoomListing;
  renterName: string;
  onClose: () => void;
  onDealAgreed: (agreedRent: number, agreedDeposit: number) => void;
}

export const NegotiationModal: React.FC<Props> = ({
  room,
  renterName,
  onClose,
  onDealAgreed
}) => {
  const [messages, setMessages] = useState<NegotiationMessage[]>([
    {
      id: 'msg-0',
      sender: 'system',
      senderName: 'RoomStay Assistant',
      message: `You are negotiating for "${room.title}". Listed monthly rent is ${formatINR(
        room.price
      )} with ${formatINR(room.deposit)} security deposit. RoomStay guarantees safe settlement with direct owner verification.`,
      timestamp: 'Just now'
    },
    {
      id: 'msg-1',
      sender: 'owner',
      senderName: room.ownerName,
      message: `Namaste! I am the owner of this room in ${room.locality}. The room is in prime condition. Are you a college student or working professional? Feel free to propose an offer.`,
      timestamp: 'Just now'
    }
  ]);

  const [counterRent, setCounterRent] = useState<number>(Math.max(room.price - 1000, 3000));
  const [userNote, setUserNote] = useState<string>(
    'Hi! I am interested in this room and looking for immediate possession. Would you consider this monthly rent?'
  );
  const [isSettled, setIsSettled] = useState<boolean>(false);
  const [agreedRent, setAgreedRent] = useState<number>(room.price);
  const [agreedDeposit, setAgreedDeposit] = useState<number>(room.deposit);
  const [isOwnerTyping, setIsOwnerTyping] = useState<boolean>(false);

  const handleSendOffer = () => {
    if (!counterRent || counterRent <= 0) return;

    const newOfferMsg: NegotiationMessage = {
      id: `msg-${Date.now()}`,
      sender: 'renter',
      senderName: renterName || 'Prospective Tenant',
      message: userNote,
      proposedRent: counterRent,
      proposedDeposit: counterRent,
      timestamp: 'Just now',
      isOffer: true,
      offerStatus: 'pending'
    };

    setMessages((prev) => [...prev, newOfferMsg]);
    setIsOwnerTyping(true);

    // Simulate smart owner response
    setTimeout(() => {
      setIsOwnerTyping(false);
      const discount = room.price - counterRent;
      const discountPercent = (discount / room.price) * 100;

      if (discountPercent <= 10) {
        // Owner accepts!
        const acceptMsg: NegotiationMessage = {
          id: `msg-${Date.now() + 1}`,
          sender: 'owner',
          senderName: room.ownerName,
          message: `Great offer! Since you are genuine and ready to move, I ACCEPT ${formatINR(
            counterRent
          )}/month with ${formatINR(counterRent)} deposit. Let's proceed to RoomStay settlement!`,
          timestamp: 'Just now',
          isOffer: true,
          offerStatus: 'accepted'
        };
        setMessages((prev) => [...prev, acceptMsg]);
        setIsSettled(true);
        setAgreedRent(counterRent);
        setAgreedDeposit(counterRent);
      } else if (discountPercent <= 22) {
        // Owner counter-offers midway
        const midwayRent = Math.round((room.price + counterRent) / 2);
        const counterMsg: NegotiationMessage = {
          id: `msg-${Date.now() + 1}`,
          sender: 'owner',
          senderName: room.ownerName,
          message: `${formatINR(
            counterRent
          )} is a bit low considering metro proximity and power backup. However, as a fair deal, I can do ${formatINR(
            midwayRent
          )}/month. If that works for you, let's lock it!`,
          timestamp: 'Just now',
          proposedRent: midwayRent,
          proposedDeposit: midwayRent,
          isOffer: true,
          offerStatus: 'pending'
        };
        setMessages((prev) => [...prev, counterMsg]);
      } else {
        // Too low
        const minAcceptable = Math.round(room.price * 0.9);
        const declineMsg: NegotiationMessage = {
          id: `msg-${Date.now() + 1}`,
          sender: 'owner',
          senderName: room.ownerName,
          message: `That discount is quite steep for ${room.locality}. My lowest bottom price is ${formatINR(
            minAcceptable
          )}/month with verified lease. Can you meet me closer to that?`,
          timestamp: 'Just now',
          proposedRent: minAcceptable,
          proposedDeposit: minAcceptable,
          isOffer: true,
          offerStatus: 'pending'
        };
        setMessages((prev) => [...prev, declineMsg]);
      }
    }, 1200);
  };

  const handleAcceptLandlordCounter = (rent: number) => {
    setIsSettled(true);
    setAgreedRent(rent);
    setAgreedDeposit(rent);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: 'renter',
        senderName: renterName || 'Tenant',
        message: `I accept your counter-offer of ${formatINR(rent)}/month! Let's lock the room.`,
        timestamp: 'Just now'
      },
      {
        id: `msg-${Date.now() + 1}`,
        sender: 'system',
        senderName: 'RoomStay Settlement',
        message: `Deal locked at ${formatINR(rent)}/month. Proceed to RoomStay fee settlement to secure this room.`,
        timestamp: 'Just now'
      }
    ]);
  };

  return (
    <div className="fixed inset-0 z-[1200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-stone-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">Direct Rent Negotiation</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded">
                  Live Chat
                </span>
              </div>
              <p className="text-xs text-stone-300 truncate max-w-md">
                {room.title} · {room.locality}, {room.city}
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

        {/* Room Price Strip */}
        <div className="px-6 py-2.5 bg-stone-100 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-stone-500" />
            <span className="text-stone-600">Listed Rent:</span>
            <span className="font-bold text-stone-900 line-through text-stone-400">
              {formatINR(room.originalPrice)}
            </span>
            <span className="font-bold text-stone-900">{formatINR(room.price)}/mo</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-stone-500" />
              <span className="text-stone-600">Owner:</span>
              <span className="font-semibold text-stone-900">{room.ownerName}</span>
            </div>
            <a
              href={`mailto:${room.ownerEmail}`}
              className="text-teal-700 hover:underline flex items-center gap-1 text-[11px]"
              title={`Email: ${room.ownerEmail}`}
            >
              <span>✉️ {room.ownerEmail}</span>
            </a>
            <a
              href={`tel:${room.ownerPhone}`}
              className="text-stone-700 hover:underline flex items-center gap-1 text-[11px] font-mono"
            >
              <span>📞 {room.ownerPhone}</span>
            </a>
          </div>
        </div>

        {/* Chat Stream */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-3 bg-stone-50/70">
          {messages.map((m) => {
            if (m.sender === 'system') {
              return (
                <div
                  key={m.id}
                  className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-amber-800">{m.senderName}</div>
                    <p>{m.message}</p>
                  </div>
                </div>
              );
            }

            const isUser = m.sender === 'renter';
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="text-[11px] text-stone-500 mb-1 px-1">{m.senderName}</div>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm shadow-sm ${
                    isUser
                      ? 'bg-stone-900 text-white rounded-br-none'
                      : 'bg-white text-stone-900 border border-stone-200 rounded-bl-none'
                  }`}
                >
                  <p className="leading-relaxed">{m.message}</p>

                  {m.proposedRent && (
                    <div
                      className={`mt-2 p-2 rounded-lg text-xs font-semibold flex items-center justify-between gap-3 ${
                        isUser
                          ? 'bg-stone-800 text-amber-300'
                          : 'bg-stone-100 text-stone-900 border border-stone-200'
                      }`}
                    >
                      <span>Proposed Rent: {formatINR(m.proposedRent)}/mo</span>
                      {!isUser && !isSettled && (
                        <button
                          onClick={() => handleAcceptLandlordCounter(m.proposedRent!)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-bold transition-colors"
                        >
                          Accept Offer
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isOwnerTyping && (
            <div className="flex items-center gap-2 text-xs text-stone-500 italic px-2 py-1">
              <span className="w-2 h-2 rounded-full bg-stone-400 animate-pulse"></span>
              <span>{room.ownerName} is typing a counter response...</span>
            </div>
          )}
        </div>

        {/* Footer / Settlement Action */}
        <div className="p-4 sm:p-5 bg-white border-t border-stone-200">
          {isSettled ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Deal Agreed! Final Rent: {formatINR(agreedRent)}/month</span>
                </div>
                <p className="text-xs text-emerald-700 mt-1">
                  You saved {formatINR(room.price - agreedRent)}/mo! Complete settlement to reserve room.
                </p>
              </div>
              <button
                onClick={() => onDealAgreed(agreedRent, agreedDeposit)}
                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Proceed to RoomStay Fee Settlement</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                <span className="text-stone-500 font-medium whitespace-nowrap">Quick Counters:</span>
                <button
                  type="button"
                  onClick={() => setCounterRent(Math.max(room.price - 500, 3000))}
                  className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-lg whitespace-nowrap"
                >
                  -₹500 ({formatINR(room.price - 500)})
                </button>
                <button
                  type="button"
                  onClick={() => setCounterRent(Math.max(room.price - 1000, 3000))}
                  className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-lg whitespace-nowrap"
                >
                  -₹1,000 ({formatINR(room.price - 1000)})
                </button>
                <button
                  type="button"
                  onClick={() => setCounterRent(Math.max(room.price - 1500, 3000))}
                  className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-lg whitespace-nowrap"
                >
                  -₹1,500 ({formatINR(room.price - 1500)})
                </button>
              </div>

              {/* Offer Input Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="relative">
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Your Proposed Rent (₹/mo)
                  </label>
                  <input
                    type="number"
                    value={counterRent}
                    onChange={(e) => setCounterRent(Number(e.target.value))}
                    min={2000}
                    max={room.price}
                    step={100}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-stone-900 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Message to Owner
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={userNote}
                      onChange={(e) => setUserNote(e.target.value)}
                      placeholder="e.g. Student at Manav Rachna, immediate move-in..."
                      className="flex-1 px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      type="button"
                      onClick={handleSendOffer}
                      disabled={isOwnerTyping}
                      className="px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-sm"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Offer</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
