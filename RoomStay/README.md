# 🏠 RoomStay — Full Project Package for Harsh & Vansh

**RoomStay** is a verified room discovery, metro walking guide, and direct settlement platform created for **Harsh Ranghera** (Primary Founder & Admin) and **Vansh** (Partner Admin).

---

## 📦 What is Inside this "RoomStay" Folder?

```
RoomStay/
├── public/
│   └── assets/aistudio/
│       ├── Logo_c5e3761a.jpg           # Official 3D Glass Badge Logo
│       └── Harsh_QR_Code_c53c5a06.jpg  # Harsh Ranghera's Google Pay Scanner
├── python_backend/
│   ├── app.py                         # FastAPI + SQLite Backend
│   ├── requirements.txt               # Backend dependencies
│   └── test_backend.py                # Fast verification tests
├── src/
│   ├── components/                    # React 19 + Tailwind UI Components
│   │   ├── Navbar.tsx
│   │   ├── RoomCard.tsx               # Displays Land Owner Phone & Email
│   │   ├── NegotiationModal.tsx       # Live Rent & Deposit Bargaining
│   │   ├── SettlementPaymentModal.tsx # Full Payment + Platform Cut to Harsh's UPI
│   │   ├── AdminPortal.tsx            # Protected Partner Console for Harsh & Vansh
│   │   ├── MacGuideModal.tsx          # Mac M4 256GB Storage Architecture & Setup
│   │   ├── AIChatCompanion.tsx        # RoomStay AI Virtual Assistant
│   │   └── AuthModal.tsx              # Student & Land Owner Safety Sign-in
│   ├── data/mockRooms.ts              # Pan-India Inventory with Land Owner Emails & Contacts
│   ├── types/index.ts                 # TypeScript Data Models
│   ├── utils/upi.ts                   # Dynamic UPI Intent & QR Generator
│   ├── App.tsx                        # Main Interactive Application
│   └── main.tsx
├── start_mac_m4.sh                    # 1-Click Startup Script for Apple Silicon Mac M4
├── package.json                       # Frontend Vite & React dependencies
├── tsconfig.json                      # Strict TypeScript Configuration
├── vite.config.ts                     # Vite Dev Server Config
└── README.md                          # Complete Documentation & Storage Blueprint
```

---

## 💾 How to Save to Google Drive

1. Open **[Google Drive](https://drive.google.com)** in your browser.
2. Sign in with your Google Account (`harshranghera20@gmail.com`).
3. Click the **"+ New"** button on the top left.
4. Select **"Folder upload"** and choose this `RoomStay` folder (or upload `RoomStay.zip`).
5. Your entire project is safely backed up to the cloud and accessible from any computer or mobile device!

---

## 💻 How to Save & Run on Mac M4 (Apple Silicon 256GB SSD)

Your Mac M4 has an ultra-fast M4 chip and 256GB SSD. To keep your SSD uncluttered:

### 1. Place the Folder on your Mac
Recommended location:
```bash
~/Developer/RoomStay
```

### 2. One-Click Launch Script
Open **Terminal** (`Cmd + Space` -> type `Terminal`) and run:
```bash
cd ~/Developer/RoomStay
chmod +x start_mac_m4.sh
./start_mac_m4.sh
```
This automatically:
- Configures a lightweight Python virtual environment (`venv`) for your Mac M4.
- Starts the FastAPI backend at `http://localhost:8000`.
- Launches the Vite React frontend at `http://localhost:3000`.

---

## 💳 Settlement & Payout Details (Harsh Ranghera)

- **UPI ID**: `harshranghera20@oksbi`
- **Payee Name**: Harsh Ranghera
- **Supported Payment Channels**:
  - Google Pay UPI (Real QR included)
  - PhonePe / Paytm / BHIM UPI
  - Net Banking IMPS / NEFT
  - Debit / Credit Cards
  - Cash on Move-in Token
- **Brokerage Cutout**: The platform automatically routes the platform convenience fee directly to Harsh's account while routing the remainder directly to the verified land owner.
- **Land Owner Contact Dossier**: Every listing includes the land owner's verified email, direct mobile number, and one-tap WhatsApp contact link.

---

## 🔐 Private Partner Access for Harsh & Vansh

The Admin Console is hidden from general renters and protected by authorized email whitelisting:
- **Harsh Ranghera**: `harshranghera20@gmail.com` / `harsh@roomstay.in` (Pass: `harsh2026`)
- **Vansh (Partner Admin)**: `vansh.partner@roomstay.in` (Pass: `vansh2026`)
- **Emergency SuperAdmin Bypass Token**: `HARSH-SUPERADMIN-2026` or `VANSH-ADMIN-2026`
- **Quick Keyboard Shortcut**: Press `Cmd + Shift + A` (Mac) or `Ctrl + Shift + A` (Windows/Linux) anywhere on the website to open the Private Partner Console.
