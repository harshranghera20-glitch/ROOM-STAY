import QRCode from 'qrcode';
import { AdminConfig } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export function generateUpiUrl(params: {
  upiId: string;
  payeeName: string;
  amount: number;
  note: string;
}): string {
  const { upiId, payeeName, amount, note } = params;
  const safeUpiId = encodeURIComponent(upiId.trim());
  const safeName = encodeURIComponent(payeeName.trim());
  const safeNote = encodeURIComponent(note.trim().slice(0, 50));
  return `upi://pay?pa=${safeUpiId}&pn=${safeName}&am=${amount.toFixed(2)}&cu=INR&tn=${safeNote}`;
}

export async function generateQrDataUrl(upiString: string): Promise<string> {
  try {
    return await QRCode.toDataURL(upiString, {
      width: 280,
      margin: 2,
      color: {
        dark: '#1c1917',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'M'
    });
  } catch (err) {
    console.error('Failed to generate QR code', err);
    return '';
  }
}

export function calculatePlatformFee(monthlyRent: number, config: AdminConfig): number {
  if (config.feeType === 'flat') {
    return Math.round(config.flatFeeAmount);
  }
  // percentage
  return Math.round((monthlyRent * config.percentageFeeRate) / 100);
}
