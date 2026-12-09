import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { RoomListing, AIChatMessage, CityName } from '../types';
import { formatINR } from '../utils/upi';
import {
  Bot,
  X,
  Send,
  Sparkles,
  MapPin,
  TrendingDown,
  Building,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  Minimize2,
  Maximize2
} from 'lucide-react';

interface Props {
  rooms: RoomListing[];
  onSelectCity: (city: CityName | 'All') => void;
  onSelectRoom: (room: RoomListing) => void;
  onOpenNegotiate: (room: RoomListing) => void;
  onOpenAdmin: () => void;
}

export const AIChatCompanion: React.FC<Props> = ({
  rooms,
  onSelectCity,
  onSelectRoom,
  onOpenNegotiate,
  onOpenAdmin
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);

  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Namaste! I am your RoomStay AI Companion by Harsh & Vansh. Whether you are looking for college student rooms near Manav Rachna / Delhi University, tech studios in Cyber City or Bengaluru, or need help negotiating rent, feel free to ask me anything!',
      timestamp: 'Just now'
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage.trim();
    if (!text) return;

    const userMsg: AIChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: 'Just now'
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsTyping(true);

    const lower = text.toLowerCase();

    // Check if Gemini API key exists
    let aiResponseText = '';
    let suggestedRooms: RoomListing[] = [];
    let suggestedAction: AIChatMessage['suggestedAction'] = undefined;

    // Check for room matches in our Pan-India inventory
    if (lower.includes('manav rachna') || lower.includes('faridabad')) {
      suggestedRooms = rooms.filter((r) => r.locality === 'Manav Rachna' || r.city === 'Faridabad').slice(0, 2);
      aiResponseText = `I found student rooms right next to Manav Rachna University (MRIIRS & MRU) on Surajkund Road, Faridabad. They include 3-time homestyle meals, dual study desks, AC, and 24x7 power backup starting at just ${formatINR(6800)}/mo with zero broker charges!`;
      suggestedAction = {
        label: 'Filter to Faridabad Hubs',
        actionType: 'filter_city',
        payload: 'Faridabad'
      };
    } else if (lower.includes('cyber city') || lower.includes('gurugram') || lower.includes('sec 56')) {
      suggestedRooms = rooms.filter((r) => r.city === 'Gurugram').slice(0, 2);
      aiResponseText = `In Gurugram, we have verified rooms near Cyber City Rapid Metro and Sector 56. Prices range from ${formatINR(11000)} to ${formatINR(18500)}/mo with ergonomic desks, soundproofing, and immediate metro walking access.`;
      suggestedAction = {
        label: 'Filter to Gurugram Hubs',
        actionType: 'filter_city',
        payload: 'Gurugram'
      };
    } else if (lower.includes('bengaluru') || lower.includes('bangalore') || lower.includes('koramangala')) {
      suggestedRooms = rooms.filter((r) => r.city === 'Bengaluru').slice(0, 2);
      aiResponseText = `For Bengaluru, we have startup-ready studios in Koramangala 4th Block and peaceful 1RKs in HSR Layout Sector 1 with 300 Mbps fiber and private balconies!`;
      suggestedAction = {
        label: 'Explore Bengaluru Rooms',
        actionType: 'filter_city',
        payload: 'Bengaluru'
      };
    } else if (lower.includes('kota') || lower.includes('allen') || lower.includes('neet') || lower.includes('jee')) {
      suggestedRooms = rooms.filter((r) => r.city === 'Kota').slice(0, 1);
      aiResponseText = `For students in Kota preparing for JEE/NEET, we have dedicated study rooms in Talwandi near Allen Samarth campus with 4 nutritious student meals included and strict quiet study hours!`;
      suggestedAction = {
        label: 'Explore Kota Student Rooms',
        actionType: 'filter_city',
        payload: 'Kota'
      };
    } else if (lower.includes('negotiat') || lower.includes('discount') || lower.includes('offer')) {
      aiResponseText = `RoomStay features a live Direct Negotiation simulator! When viewing any room, click "Negotiate Rent" to propose a counter-offer (typically 5% to 15% discount). Owners review your student status and often agree or offer a middle counter! Once agreed, the deal is locked.`;
    } else if (lower.includes('fee') || lower.includes('brokerage') || lower.includes('qr') || lower.includes('upi')) {
      aiResponseText = `RoomStay replaces traditional brokers (who take 15 to 30 days rent) with a small transparent platform fee (e.g. flat ₹499) paid directly via Harsh's UPI ID (harshranghera20@oksbi) upon completing agreement. Both renter and owner get a verified, stamped booking certificate.`;
    } else if (lower.includes('admin') || lower.includes('harsh') || lower.includes('vansh')) {
      aiResponseText = `The Admin Console is strictly private and reserved for Harsh and Vansh with authorized partner emails. If you are Harsh or Vansh, you can access the portal securely via the private link in the website footer or keyboard shortcut.`;
      suggestedAction = {
        label: 'Open Partner Admin Auth',
        actionType: 'open_admin'
      };
    } else {
      // General or smart response
      aiResponseText = `I can help you discover verified rooms across Delhi NCR (Gurugram, Faridabad, DU Campus), Bengaluru, Pune, Mumbai, Hyderabad, and Kota. You can filter by metro station walk time, student meals, and negotiate rent directly! What is your preferred city or budget?`;
    }

    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          text: aiResponseText,
          timestamp: 'Just now',
          suggestedRooms: suggestedRooms.length > 0 ? suggestedRooms : undefined,
          suggestedAction
        }
      ]);
    }, 700);
  };

  const handleActionClick = (action: AIChatMessage['suggestedAction']) => {
    if (!action) return;
    if (action.actionType === 'filter_city' && action.payload) {
      onSelectCity(action.payload as CityName);
      setIsOpen(false);
    } else if (action.actionType === 'open_admin') {
      onOpenAdmin();
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-[1100] group flex items-center gap-2.5 px-4 py-3 bg-stone-900/95 text-white hover:bg-stone-900 rounded-2xl shadow-xl border border-stone-700/80 backdrop-blur-md transition-all hover:scale-105 active:scale-95"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-500 to-amber-400 p-0.5 flex items-center justify-center">
            <div className="w-full h-full bg-stone-900 rounded-[10px] flex items-center justify-center text-amber-400">
              <Bot className="w-4 h-4" />
            </div>
          </div>
          <div className="text-left">
            <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
              <span>RoomStay AI</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <div className="text-[10px] text-stone-400 leading-tight">Pan-India Room Assistant</div>
          </div>
        </button>
      )}

      {/* Interactive Chat Window */}
      {isOpen && (
        <div
          className={`fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-[1200] bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col transition-all duration-200 animate-in fade-in slide-in-from-bottom-5 ${
            isMinimized
              ? 'w-72 h-16'
              : 'w-[calc(100vw-2rem)] sm:w-96 max-w-sm h-[520px] max-h-[85vh]'
          }`}
        >
          {/* Header */}
          <div className="px-4 py-3 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-teal-500 to-amber-400 p-0.5">
                <div className="w-full h-full bg-stone-900 rounded-md flex items-center justify-center text-amber-400">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold">RoomStay AI Companion</h4>
                <p className="text-[10px] text-teal-300">Harsh & Vansh Intelligence</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 text-stone-400 hover:text-white rounded transition-colors"
                title={isMinimized ? 'Expand' : 'Minimize'}
              >
                {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-stone-400 hover:text-white rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Message Feed */}
              <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-stone-50/70 text-xs">
                {messages.map((m) => {
                  const isUser = m.sender === 'user';
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 shadow-xs leading-relaxed ${
                          isUser
                            ? 'bg-stone-900 text-white rounded-br-none'
                            : 'bg-white text-stone-800 border border-stone-200 rounded-bl-none'
                        }`}
                      >
                        <p>{m.text}</p>

                        {/* Room Cards Recommendation inside AI Chat */}
                        {m.suggestedRooms && m.suggestedRooms.length > 0 && (
                          <div className="mt-2 space-y-1.5 pt-2 border-t border-stone-100">
                            {m.suggestedRooms.map((room) => (
                              <div
                                key={room.id}
                                onClick={() => {
                                  onSelectRoom(room);
                                  setIsOpen(false);
                                }}
                                className="p-2 bg-stone-50 hover:bg-stone-100 rounded-xl border border-stone-200 cursor-pointer transition-colors"
                              >
                                <div className="font-bold text-[11px] text-stone-900 line-clamp-1">
                                  {room.title}
                                </div>
                                <div className="text-[10px] text-stone-500 flex justify-between items-center mt-1">
                                  <span>{room.locality}, {room.city}</span>
                                  <span className="font-bold text-amber-700 font-mono">
                                    {formatINR(room.price)}/mo
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Suggested Action Button */}
                        {m.suggestedAction && (
                          <div className="mt-2 pt-2 border-t border-stone-100">
                            <button
                              onClick={() => handleActionClick(m.suggestedAction)}
                              className="w-full py-1.5 px-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10px] rounded-lg transition-colors flex items-center justify-center gap-1.5"
                            >
                              <span>{m.suggestedAction.label}</span>
                              <ArrowRight className="w-3 h-3 text-amber-700" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {isTyping && (
                  <div className="flex items-center gap-1.5 text-[11px] text-stone-500 italic p-1">
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                    <span>RoomStay AI is finding best options...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompts */}
              <div className="p-2 bg-white border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto text-[10px]">
                <button
                  type="button"
                  onClick={() => handleSendMessage('Student rooms near Manav Rachna')}
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-md whitespace-nowrap shrink-0"
                >
                  Manav Rachna Rooms
                </button>
                <button
                  type="button"
                  onClick={() => handleSendMessage('Studios in Cyber City Gurugram')}
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-md whitespace-nowrap shrink-0"
                >
                  Cyber City Hub
                </button>
                <button
                  type="button"
                  onClick={() => handleSendMessage('How does rent negotiation work?')}
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-md whitespace-nowrap shrink-0"
                >
                  Negotiation Tips
                </button>
                <button
                  type="button"
                  onClick={() => handleSendMessage('Rooms in Bengaluru & Kota')}
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-md whitespace-nowrap shrink-0"
                >
                  Bengaluru & Kota
                </button>
              </div>

              {/* Chat Input */}
              <div className="p-2.5 bg-white border-t border-stone-200">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask about rooms, college, metro walk..."
                    className="flex-1 px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <button
                    type="submit"
                    disabled={!inputMessage.trim() || isTyping}
                    className="p-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white rounded-xl transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};
