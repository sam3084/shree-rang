import { useState } from 'react';
import { Check, Copy, Printer, X } from 'lucide-react';
import { getShareableMenuUrl, MerchantSettings } from '../utils/ordering';
import { QrCodeCanvas } from './QrCodeCanvas';

interface QrCardModalProps {
  open: boolean;
  merchant: MerchantSettings;
  onClose: () => void;
}

export function QrCardModal({ open, merchant, onClose }: QrCardModalProps) {
  const defaultUrl = getShareableMenuUrl();
  const [customUrl, setCustomUrl] = useState(defaultUrl);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const targetUrl = customUrl.trim() || defaultUrl;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some headless contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-card-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-white px-5 py-4">
          <div>
            <h2
              id="qr-card-title"
              className="font-display text-lg font-bold text-[#141817]"
            >
              Share Menu QR Card
            </h2>
            <p className="text-xs text-[#5C615E]">
              Scan with any phone camera to open {merchant.shopName}&rsquo;s live
              menu
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR menu card"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#4A4F4D] hover:bg-[#F2F0EB]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          <div
            id="printable-qr-card"
            className="flex flex-col items-center rounded-2xl border border-[#D4D0C8] bg-white p-6 text-center"
          >
            <img
              src="./assets/shreerang/logo.jpeg"
              alt={`${merchant.shopName} emblem`}
              referrerPolicy="no-referrer"
              className="mb-2 h-14 w-14 rounded-xl border border-[#E5E2DA] object-cover"
            />
            <p className="text-xs font-semibold tracking-wide text-[#1B4D3E]">
              SCAN FOR OUR MENU &amp; ORDER
            </p>
            <h3 className="font-display mt-1 text-2xl font-bold text-[#141817]">
              {merchant.shopName}
            </h3>
            <p className="mt-1 text-xs text-[#5C615E]">
              Panipuri · Sandwiches · Kutchi Dabeli
            </p>

            <div className="my-4">
              <QrCodeCanvas
                value={targetUrl}
                size={188}
                darkColor="#1E3A5F"
                alt={`QR code linking to ${merchant.shopName} digital menu`}
              />
            </div>

            <p className="text-xs font-medium text-[#141817] tabular-nums">
              {merchant.phone} · {merchant.instagramHandle}
            </p>
            <p className="mt-1 max-w-xs text-[11px] leading-snug text-[#5C615E]">
              {merchant.address}
            </p>
            <p className="mt-1.5 max-w-xs truncate font-mono text-[11px] text-[#5C615E]">
              {targetUrl}
            </p>
          </div>

          <div className="mt-4">
            <label
              htmlFor="qr-target-url"
              className="block text-xs font-medium text-[#141817]"
            >
              Menu Link in QR Code
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="qr-target-url"
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder={defaultUrl}
                className="min-w-0 flex-1 rounded-lg border border-[#D4D0C8] bg-white px-3 py-2 text-xs text-[#141817] focus:border-[#1B4D3E] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy menu URL"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D4D0C8] bg-white px-3 py-2 text-xs font-semibold text-[#141817] hover:bg-[#F2F0EB]"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-[#1B4D3E]"
                      aria-hidden="true"
                    />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="mt-4 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1B4D3E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#153C30]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Save or Print Menu QR</span>
          </button>
        </div>
      </div>
    </div>
  );
}
