import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeCanvasProps {
  value: string;
  size?: number;
  alt: string;
  darkColor?: string;
  lightColor?: string;
  className?: string;
}

export function QrCodeCanvas({
  value,
  size = 220,
  alt,
  darkColor = '#141817',
  lightColor = '#FFFFFF',
  className = '',
}: QrCodeCanvasProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((url) => {
        if (active) {
          setDataUrl(url);
          setError(false);
        }
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [value, size, darkColor, lightColor]);

  if (error) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl border border-[#E5E2DA] bg-[#F2F0EB] p-4 text-center text-xs text-[#5C615E] ${className}`}
        style={{ width: size, height: size }}
      >
        QR code unavailable
      </div>
    );
  }

  if (!dataUrl) {
    return (
      <div
        className={`animate-pulse rounded-xl bg-[#F2F0EB] ${className}`}
        style={{ width: size, height: size }}
        aria-label={alt}
      />
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      className={`block rounded-xl bg-white p-1 ${className}`}
    />
  );
}
