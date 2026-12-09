import React from 'react';
import { RoomListing } from '../types';
import { formatINR } from '../utils/upi';
import {
  Train,
  ShieldCheck,
  MapPin,
  Utensils,
  GraduationCap,
  Briefcase,
  TrendingDown,
  ArrowUpRight,
  Check
} from 'lucide-react';

interface Props {
  room: RoomListing;
  onSelect: (room: RoomListing) => void;
  onNegotiate: (room: RoomListing) => void;
  onDirectSettle: (room: RoomListing) => void;
  isSelected?: boolean;
}

export const RoomCard: React.FC<Props> = ({
  room,
  onSelect,
  onNegotiate,
  onDirectSettle,
  isSelected
}) => {
  return (
    <div
      className={`group relative bg-white rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col ${
        isSelected
          ? 'border-amber-600 shadow-lg ring-2 ring-amber-500/20'
          : 'border-stone-200 hover:border-stone-300 hover:shadow-md'
      }`}
    >
      {/* Room Photo Container */}
      <div className="relative aspect-[4/3] w-full bg-stone-100 overflow-hidden cursor-pointer" onClick={() => onSelect(room)}>
        <img
          src={room.images[0]}
          alt={room.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            // Elegant fallback container if image fails
            (e.target as HTMLElement).style.display = 'none';
          }}
        />

        {/* Verification & City Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
          {room.verified && (
            <div className="flex items-center gap-1 px-2.5 py-1 bg-stone-900/90 text-amber-400 backdrop-blur-md rounded-lg text-[10px] font-bold shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>RoomStay Verified</span>
            </div>
          )}
          <div className="px-2.5 py-1 bg-white/95 text-stone-800 backdrop-blur-md rounded-lg text-[10px] font-bold shadow-xs">
            {room.city} · {room.locality}
          </div>
        </div>

        {/* Price Tag Floating Overlay */}
        <div className="absolute bottom-3 right-3 z-10 pointer-events-none">
          <div className="px-3 py-1.5 bg-stone-950/90 text-white backdrop-blur-md rounded-xl shadow-md flex items-baseline gap-1">
            <span className="text-sm font-extrabold font-mono">{formatINR(room.price)}</span>
            <span className="text-[10px] text-stone-300 font-normal">/mo</span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Metadata Row: unboxed text with typographic separators */}
          <div className="flex items-center gap-1.5 text-[11px] text-stone-500 mb-1.5 flex-wrap">
            <span className="font-semibold text-stone-700">{room.roomType}</span>
            <span aria-hidden="true">·</span>
            <span>{room.furnishing}</span>
            <span aria-hidden="true">·</span>
            {room.studentFriendly && (
              <span className="text-purple-700 font-semibold flex items-center gap-1">
                <GraduationCap className="w-3 h-3" />
                Student Friendly
              </span>
            )}
            {room.foodIncluded && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <Utensils className="w-3 h-3" />
                  Meals Included
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <h3
            onClick={() => onSelect(room)}
            className="text-sm sm:text-base font-bold text-stone-900 leading-snug cursor-pointer hover:text-amber-700 transition-colors line-clamp-1"
          >
            {room.title}
          </h3>

          {/* Metro Station Guide */}
          <div className="mt-2 flex items-center gap-1.5 text-xs text-stone-600 bg-stone-50 px-2.5 py-1.5 rounded-lg border border-stone-100">
            <Train className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="truncate font-medium">{room.nearestMetro}</span>
            <span className="text-stone-400 shrink-0">·</span>
            <span className="font-bold text-stone-800 shrink-0">
              {room.walkingTimeToMetroMin} min walk ({room.metroDistanceMeters}m)
            </span>
          </div>

          {/* Key Amenities Snippet */}
          <div className="mt-2.5 flex flex-wrap gap-1 text-[11px] text-stone-600">
            {room.amenities.slice(0, 3).map((amenity, idx) => (
              <span key={idx} className="bg-stone-100 px-2 py-0.5 rounded text-[10px] font-medium text-stone-700">
                {amenity}
              </span>
            ))}
            {room.amenities.length > 3 && (
              <span className="text-[10px] text-stone-400 self-center">
                +{room.amenities.length - 3} more
              </span>
            )}
          </div>
          {/* Land Owner Contact & Email Strip */}
          <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-600">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-stone-400">Owner:</span>
              <span className="font-semibold text-stone-900 truncate">{room.ownerName}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`mailto:${room.ownerEmail}`}
                onClick={(e) => e.stopPropagation()}
                className="text-stone-400 hover:text-teal-700 transition-colors p-1"
                title={`Email owner: ${room.ownerEmail}`}
              >
                ✉️
              </a>
              <a
                href={`tel:${room.ownerPhone}`}
                onClick={(e) => e.stopPropagation()}
                className="text-stone-400 hover:text-stone-900 transition-colors p-1"
                title={`Call owner: ${room.ownerPhone}`}
              >
                📞
              </a>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-3 border-t border-stone-100 flex items-center gap-2">
          <button
            onClick={() => onNegotiate(room)}
            className="flex-1 py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
          >
            <TrendingDown className="w-3.5 h-3.5 text-amber-700" />
            <span>Negotiate Rent</span>
          </button>

          <button
            onClick={() => onDirectSettle(room)}
            className="py-2 px-3 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1"
          >
            <span>Book & Settle</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-stone-300" />
          </button>
        </div>
      </div>
    </div>
  );
};
