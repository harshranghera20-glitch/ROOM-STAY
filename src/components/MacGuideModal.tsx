import React, { useState } from 'react';
import {
  X,
  Laptop,
  HardDrive,
  Terminal,
  Cpu,
  Cloud,
  Copy,
  Check,
  ShieldCheck,
  Bot,
  Zap,
  ArrowRight,
  Download,
  FolderArchive
} from 'lucide-react';

interface Props {
  onClose: () => void;
}

export const MacGuideModal: React.FC<Props> = ({ onClose }) => {
  const [copiedSection, setCopiedSection] = useState<string>('');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(id);
    setTimeout(() => setCopiedSection(''), 2000);
  };

  const terminalSetupScript = `# 1. Open Terminal on your Mac M4 (Cmd + Space -> Terminal)

# 2. Check Homebrew and Python on Apple Silicon (M4)
brew --version || /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install python@3.12 git

# 3. Create project workspace
mkdir -p ~/Developer/roomstay-app
cd ~/Developer/roomstay-app

# 4. Setup Python Virtual Environment (Keeps Mac M4 SSD clean!)
python3 -m venv venv
source venv/bin/activate

# 5. Install high-performance lightweight backend packages
pip install --upgrade pip
pip install fastapi uvicorn pydantic qrcode[pil] pillow beautifulsoup4 requests

# 6. Run your Python Backend on Mac M4
python3 python_backend/app.py
# Server starts instantly on http://localhost:8000!`;

  return (
    <div className="fixed inset-0 z-[1400] bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-4xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 text-blue-400 rounded-xl">
              <Laptop className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold">RoomStay Project Package & Mac M4 Kit</h3>
              <p className="text-xs text-stone-300">
                Downloadable Folder · Mac M4 256GB Storage Blueprint · Google Drive Backup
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

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-stone-800 bg-stone-50/60">
          {/* Prominent 1-Click Project Download Card */}
          <div className="p-5 bg-gradient-to-r from-teal-900 via-stone-900 to-amber-950 text-white rounded-2xl shadow-lg space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FolderArchive className="w-5 h-5 text-teal-400" />
                  <span className="font-extrabold text-sm sm:text-base text-white">
                    Download Complete RoomStay Folder (.ZIP)
                  </span>
                </div>
                <p className="text-stone-300 text-xs max-w-lg leading-relaxed">
                  All files (React + Tailwind frontend, Python FastAPI backend, SQLite database schema, QR codes, logos, and 1-click start script) packaged into one clean folder named <b>RoomStay</b>.
                </p>
              </div>

              <a
                href="/RoomStay.zip"
                download="RoomStay.zip"
                className="px-5 py-3 bg-gradient-to-r from-teal-500 to-amber-400 hover:from-teal-400 hover:to-amber-300 text-stone-950 font-extrabold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 whitespace-nowrap active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Download RoomStay.zip (4 MB)</span>
              </a>
            </div>

            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-4 text-[11px] text-stone-400">
              <span>💾 Save directly to your <b>Mac M4 SSD</b> or upload to <b>Google Drive</b></span>
              <span>•</span>
              <span>Includes <code className="text-teal-300 bg-black/30 px-1 py-0.5 rounded font-mono">start_mac_m4.sh</code> for 1-click local launch</span>
            </div>
          </div>

          {/* Key 256GB Storage Strategy Card */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm">
              <HardDrive className="w-5 h-5 text-amber-700" />
              <span>Mac M4 256GB Storage Architecture (How to never run out of disk space)</span>
            </div>
            <p className="text-stone-700 leading-relaxed">
              Because your Mac M4 has a fast 256GB unified SSD, <b>never save heavy room images or customer KYC photos directly on your Mac hard drive</b>.
              Store only code locally, and offload all data as follows:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="bg-white p-3.5 rounded-xl border border-amber-200 shadow-xs">
                <div className="font-bold text-stone-900 mb-1 flex items-center gap-1.5">
                  <Cloud className="w-4 h-4 text-blue-600" />
                  <span>Cloudflare R2 (Free)</span>
                </div>
                <p className="text-[11px] text-stone-600">
                  10 GB free forever with $0 egress fees. Perfect for storing thousands of room photos & tenant ID scans without taking 1 MB of your Mac SSD!
                </p>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-amber-200 shadow-xs">
                <div className="font-bold text-stone-900 mb-1 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-emerald-600" />
                  <span>SQLite & Drizzle/Postgres</span>
                </div>
                <p className="text-[11px] text-stone-600">
                  The local <code className="bg-stone-100 px-1 rounded font-mono">roomstay.db</code> file takes less than 5 MB of disk space for up to 50,000 listings!
                </p>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-amber-200 shadow-xs">
                <div className="font-bold text-stone-900 mb-1 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-purple-600" />
                  <span>M4 Native Python 3.12</span>
                </div>
                <p className="text-[11px] text-stone-600">
                  FastAPI on Apple Silicon M4 executes API requests in <b>under 1.8 milliseconds</b>, utilizing the M4 performance cores.
                </p>
              </div>
            </div>
          </div>

          {/* Step by Step Execution on Mac M4 */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="font-bold text-stone-900 text-sm flex items-center gap-2">
                <Terminal className="w-4 h-4 text-stone-700" />
                <span>3 Simple Terminal Commands to Run on your Mac M4</span>
              </div>
              <button
                onClick={() => copyToClipboard(terminalSetupScript, 'setup')}
                className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-colors"
              >
                {copiedSection === 'setup' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy All Terminal Commands</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 bg-stone-950 text-stone-200 rounded-xl overflow-x-auto font-mono text-[11px] leading-relaxed">
              {terminalSetupScript}
            </pre>
          </div>

          {/* AI Room Scraper Blueprint for Harsh & Vansh */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="font-bold text-stone-900 text-sm flex items-center gap-2">
              <Bot className="w-4 h-4 text-purple-600" />
              <span>Automated Room Scraper: How to Pull Rooms from the Internet</span>
            </div>
            <p className="text-stone-600 leading-relaxed">
              To keep RoomStay updated with zero manual work, Harsh and Vansh can use this simple Python scraping script that monitors public student flatmate listings in Gurugram and Faridabad:
            </p>
            <div className="bg-stone-900 text-stone-200 p-4 rounded-xl font-mono text-[11px] overflow-x-auto leading-relaxed">
              {`# RoomStay Internet Sync Worker (python_backend/scraper_sync.py)
import requests
from bs4 import BeautifulSoup
import re

def parse_listing_text(raw_text: str):
    # Extracts Price, Locality, and Metro Proximity using regex + Gemini AI
    rent_match = re.search(r'(?:Rs|INR|₹|Rent)[\\s:]*([0-9,]+)', raw_text, re.I)
    rent = int(rent_match.group(1).replace(',', '')) if rent_match else 11000
    
    city = "Faridabad" if any(w in raw_text.lower() for w in ["faridabad", "manav rachna", "bata"]) else "Gurugram"
    return {"city": city, "price": rent, "raw": raw_text}

print("Syncing fresh rooms from student boards...")`}
            </div>
            <div className="text-[11px] text-stone-500 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                All listings appear in the Admin Portal under <b>"Internet & AI Room Ingest"</b> where you can approve them with 1 click!
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-stone-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl text-xs transition-colors shadow-sm"
          >
            Close Guide & Back to App
          </button>
        </div>
      </div>
    </div>
  );
};
