import React, { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { X } from "lucide-react";
import { triggerHaptic } from "../../lib/utils";

interface ScannerOverlayProps {
  onClose: () => void;
  onScan: (decodedText: string) => void;
}

export default function ScannerOverlay({ onClose, onScan }: ScannerOverlayProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        triggerHaptic();
        onScan(decodedText);
        scanner.clear();
      },
      (errorMessage) => {
        // console.log(errorMessage);
      }
    );

    scannerRef.current = scanner;

    return () => {
      scanner.clear();
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/50 p-2 text-gray-800 backdrop-blur-sm"
        >
          <X className="h-6 w-6" />
        </button>
        <div id="qr-reader" className="w-full"></div>
      </div>
    </div>
  );
};
