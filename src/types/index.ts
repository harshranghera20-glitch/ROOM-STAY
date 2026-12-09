export type CityName =
  | 'Gurugram'
  | 'Faridabad'
  | 'Delhi'
  | 'Bengaluru'
  | 'Pune'
  | 'Mumbai'
  | 'Hyderabad'
  | 'Kota';

export type LocalityName =
  | 'Sector 56'
  | 'Cyber City'
  | 'Sector 54 Chowk'
  | 'Golf Course Road'
  | 'Manav Rachna'
  | 'Bata Chowk'
  | 'Badarpur Border'
  | 'NHPC Chowk'
  | 'Neelam Flyover'
  | 'North Campus DU'
  | 'Satya Niketan'
  | 'Laxmi Nagar'
  | 'Koramangala'
  | 'HSR Layout'
  | 'Electronic City'
  | 'Indiranagar'
  | 'Whitefield'
  | 'Hinjewadi'
  | 'Kothrud'
  | 'Viman Nagar'
  | 'Andheri West'
  | 'Powai'
  | 'Bandra'
  | 'Gachibowli'
  | 'Hitec City'
  | 'Vigyan Nagar'
  | 'Talwandi';

export type RoomType = '1RK' | '1BHK' | '2BHK' | 'Single Private' | 'Shared 2-Bed' | 'Luxury Studio';

export interface RoomListing {
  id: string;
  title: string;
  city: CityName;
  locality: LocalityName;
  address: string;
  coordinates: [number, number]; // [lat, lng]
  price: number; // monthly rent in INR
  originalPrice: number;
  deposit: number;
  roomType: RoomType;
  furnishing: 'Fully Furnished' | 'Semi Furnished' | 'Unfurnished';
  nearestMetro: string;
  metroDistanceMeters: number;
  walkingTimeToMetroMin: number;
  studentFriendly: boolean;
  workingProFriendly: boolean;
  verified: boolean;
  availableDate: string;
  images: string[];
  amenities: string[];
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  ownerUpi?: string;
  ownerWhatsapp?: string;
  callingHours?: string;
  rating: number;
  reviewsCount: number;
  description: string;
  foodIncluded: boolean;
  rules: string[];
}

export interface NegotiationMessage {
  id: string;
  sender: 'renter' | 'owner' | 'system';
  senderName: string;
  message: string;
  proposedRent?: number;
  proposedDeposit?: number;
  timestamp: string;
  isOffer?: boolean;
  offerStatus?: 'pending' | 'accepted' | 'declined';
}

export type PaymentMethodType =
  | 'gpay_upi'
  | 'phonepe_upi'
  | 'paytm_upi'
  | 'net_banking'
  | 'card_payment'
  | 'cash_move_in';

export interface BookingSettlement {
  id: string;
  roomId: string;
  roomTitle: string;
  city: CityName;
  locality: LocalityName;
  renterName: string;
  renterPhone: string;
  agreedMonthlyRent: number;
  depositAmount: number;
  platformFee: number;
  ownerAmount: number;
  totalSettlementAmount: number;
  settlementType: 'full_package' | 'brokerage_only';
  paymentMethod: PaymentMethodType;
  upiIdUsed: string;
  ownerEmail: string;
  ownerPhone: string;
  transactionRef: string;
  paidAt: string;
  status: 'pending_verification' | 'confirmed';
}

export interface AdminConfig {
  harshUpiId: string;
  vanshUpiId: string;
  activeUpiId: string;
  partnerName: string;
  feeType: 'flat' | 'percentage';
  flatFeeAmount: number; // e.g. 499
  percentageFeeRate: number; // e.g. 3.5%
  feePayer: 'renter' | 'owner' | 'split';
  qrCustomNote: string;
  emergencyMasterKeyHarsh: string;
  emergencyMasterKeyVansh: string;
  securityQuestion: string;
  securityAnswer: string;
  // Specific private admin email access options
  harshAllowedEmails: string[];
  vanshAllowedEmails: string[];
  customQrImageUrl?: string;
}

export interface UserSession {
  isLoggedIn: boolean;
  role: 'renter' | 'owner' | 'admin_harsh' | 'admin_vansh' | 'guest';
  name: string;
  email: string;
  phone: string;
  isStudent?: boolean;
  collegeOrCompany?: string;
  verifiedKyc?: boolean;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  suggestedRooms?: RoomListing[];
  suggestedAction?: {
    label: string;
    actionType: 'filter_city' | 'filter_student' | 'open_negotiation' | 'open_admin';
    payload?: string;
  };
}
