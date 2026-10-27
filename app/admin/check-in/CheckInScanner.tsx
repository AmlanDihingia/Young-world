'use client';

import { useState, useEffect, useRef, useTransition } from 'react';
import { CheckCircle2, XCircle, Loader2, QrCode, KeyRound, AlertCircle, User } from 'lucide-react';
import { checkInAttendee } from '../events/actions';

type Event = { id: string; title: string; event_date: string; slug: string };

type CheckInResult =
  | { status: 'success'; name: string; email: string; eventTitle: string }
  | { status: 'already'; name: string; email: string; eventTitle: string }
  | { status: 'error'; message: string }
  | null;

export default function CheckInScanner({ events }: { events: Event[] }) {
  const [mode, setMode] = useState<'scanner' | 'manual'>('scanner');
  const [manualCode, setManualCode] = useState('');
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<CheckInResult>(null);
  const [scannerReady, setScannerReady] = useState(false);
  const scannerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const processCode = (rawCode: string) => {
    // Extract pass code from either a full URL or a raw pass code
    let code = rawCode.trim();
    try {
      const url = new URL(code);
      const param = url.searchParams.get('code');
      if (param) code = param;
    } catch {
      // Not a URL, use as-is
    }

    if (!code) return;

    startTransition(async () => {
      setResult(null);
      const res = await checkInAttendee(code);

      if (res.error) {
        setResult({ status: 'error', message: res.error });
      } else if (res.alreadyCheckedIn) {
        setResult({
          status: 'already',
          name: res.name!,
          email: res.email!,
          eventTitle: res.eventTitle!,
        });
      } else {
        setResult({
          status: 'success',
          name: res.name!,
          email: res.email!,
          eventTitle: res.eventTitle!,
        });
      }

      // Auto-clear result after 6 seconds to allow next scan
      setTimeout(() => setResult(null), 6000);
    });
  };

  // Set up QR scanner
  useEffect(() => {
    if (mode !== 'scanner') {
      // Cleanup existing scanner
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
        setScannerReady(false);
      }
      return;
    }

    let scanner: any = null;

    const startScanner = async () => {
      try {
        const { Html5QrcodeScanner } = await import('html5-qrcode');
        scanner = new Html5QrcodeScanner(
          'qr-scanner-region',
          { fps: 10, qrbox: { width: 280, height: 280 }, aspectRatio: 1.0 },
          false
        );
        scanner.render(
          (decodedText: string) => {
            processCode(decodedText);
          },
          (err: any) => {
            // Scanning error (no QR in frame) — ignore
          }
        );
        scannerRef.current = scanner;
        setScannerReady(true);
      } catch (err) {
        console.error('Scanner init error:', err);
      }
    };

    startScanner();

    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, [mode]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    processCode(manualCode);
    setManualCode('');
  };

  return (
    <div className="space-y-6">
      {/* Mode Toggle */}
      <div className="flex bg-white/10 p-1 rounded-xl gap-1">
        <button
          onClick={() => { setMode('scanner'); setResult(null); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            mode === 'scanner'
              ? 'bg-white text-[#1E1B18] shadow'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <QrCode className="w-4 h-4" />
          Camera Scan
        </button>
        <button
          onClick={() => { setMode('manual'); setResult(null); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            mode === 'manual'
              ? 'bg-white text-[#1E1B18] shadow'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          Manual Code
        </button>
      </div>

      {/* Result Card */}
      {(result || isPending) && (
        <div className={`rounded-2xl p-5 border transition-all ${
          isPending
            ? 'bg-white/5 border-white/10'
            : result?.status === 'success'
            ? 'bg-emerald-500/15 border-emerald-500/30'
            : result?.status === 'already'
            ? 'bg-amber-500/15 border-amber-500/30'
            : 'bg-red-500/15 border-red-500/30'
        }`}>
          {isPending ? (
            <div className="flex items-center gap-3 text-white/70">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="font-medium">Looking up pass code...</span>
            </div>
          ) : result?.status === 'success' ? (
            <div className="flex items-start gap-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-emerald-300 text-lg">✅ Checked In!</p>
                <p className="font-bold text-white text-base mt-0.5">{result.name}</p>
                <p className="text-white/60 text-sm">{result.email}</p>
                <p className="text-emerald-400/70 text-xs mt-1">{result.eventTitle}</p>
              </div>
            </div>
          ) : result?.status === 'already' ? (
            <div className="flex items-start gap-4">
              <AlertCircle className="w-8 h-8 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-amber-300 text-lg">⚠️ Already Checked In</p>
                <p className="font-bold text-white text-base mt-0.5">{result.name}</p>
                <p className="text-white/60 text-sm">{result.email}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-4">
              <XCircle className="w-8 h-8 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-red-300 text-lg">❌ Invalid Pass</p>
                <p className="text-white/60 text-sm mt-0.5">{result?.message}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Scanner or Manual Mode */}
      {mode === 'scanner' ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div id="qr-scanner-region" ref={containerRef} className="w-full" />
          {!scannerReady && (
            <div className="p-12 text-center text-white/40">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              <p className="text-sm">Starting camera...</p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <p className="text-sm text-white/60">Type or paste the attendee's pass code below.</p>
          <form onSubmit={handleManualSubmit} className="flex gap-3">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.toUpperCase())}
              placeholder="YW-XXXXXX"
              className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-white/30 font-mono text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-[#C49232] uppercase"
              maxLength={9}
              autoFocus
            />
            <button
              type="submit"
              disabled={isPending || !manualCode.trim()}
              className="px-5 py-3 bg-[#C49232] hover:bg-[#b0832d] disabled:opacity-40 text-white font-bold rounded-xl transition-colors"
            >
              {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Check In'}
            </button>
          </form>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-xs text-white/40 space-y-1">
        <p>• <strong className="text-white/60">Camera scan:</strong> Point camera at the attendee's QR code. It will auto-detect and check in.</p>
        <p>• <strong className="text-white/60">Manual:</strong> Enter the pass code (e.g. <span className="font-mono">YW-K4M9PX</span>) if the QR doesn't scan.</p>
        <p>• Green = checked in ✅ · Yellow = already checked in ⚠️ · Red = invalid code ❌</p>
      </div>
    </div>
  );
}
