'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Loader2, ArrowRight, RefreshCw, ShieldCheck } from 'lucide-react';

interface EventOtpModalProps {
  isOpen: boolean;
  email: string;
  devOtp?: string;
  warning?: string;
  onClose: () => void;
  onVerify: (otp: string) => Promise<{ success?: boolean; error?: string } | void>;
  onResend: () => Promise<{ success?: boolean; error?: string; devOtp?: string } | void>;
}

export default function EventOtpModal({
  isOpen,
  email,
  devOtp,
  warning,
  onClose,
  onVerify,
  onResend,
}: EventOtpModalProps) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(60);
  const [error, setError] = useState('');
  const [currentDevOtp, setCurrentDevOtp] = useState<string | undefined>(devOtp);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (devOtp) {
      setCurrentDevOtp(devOtp);
    }
  }, [devOtp]);

  // Timer countdown
  useEffect(() => {
    if (!isOpen) return;
    setResendCooldown(60);
    setError('');
    setDigits(['', '', '', '', '', '']);

    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  // Auto focus first input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 150);
    }
  }, [isOpen]);

  const handleChange = (index: number, value: string) => {
    setError('');
    // If multiple characters pasted (e.g. from clipboard)
    if (value.length > 1) {
      const pasted = value.replace(/\D/g, '').slice(0, 6);
      if (pasted.length > 0) {
        const newDigits = [...digits];
        for (let i = 0; i < 6; i++) {
          newDigits[i] = pasted[i] || '';
        }
        setDigits(newDigits);
        const nextIndex = Math.min(pasted.length, 5);
        inputRefs.current[nextIndex]?.focus();

        // If complete, can auto verify
        if (pasted.length === 6) {
          submitOtp(pasted);
        }
      }
      return;
    }

    const singleDigit = value.replace(/\D/g, '');
    const newDigits = [...digits];
    newDigits[index] = singleDigit;
    setDigits(newDigits);

    if (singleDigit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto submit if all filled
    if (singleDigit && index === 5) {
      const fullCode = newDigits.join('');
      if (fullCode.length === 6) {
        submitOtp(fullCode);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const submitOtp = async (codeToSubmit?: string) => {
    const code = codeToSubmit || digits.join('');
    if (code.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }

    setIsVerifying(true);
    setError('');
    try {
      const res = await onVerify(code);
      if (res && res.error) {
        setError(res.error);
      }
    } catch (err: any) {
      setError(err?.message || 'Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isResending) return;
    setIsResending(true);
    setError('');
    try {
      const res = await onResend();
      if (res && res.error) {
        setError(res.error);
      } else {
        if (res && (res as any).devOtp) {
          setCurrentDevOtp((res as any).devOtp);
        }
        setResendCooldown(60);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to resend verification code.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden z-10 border border-gray-100 p-6 sm:p-8"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon Header */}
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-amber-50 text-[#C49232] mx-auto flex items-center justify-center mb-3">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Verify Your Email</h2>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                We sent a 6-digit verification code to <span className="font-semibold text-gray-800">{email}</span>
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3 text-xs bg-red-50 border border-red-200 text-red-600 rounded-xl text-center">
                {error}
              </div>
            )}

            {currentDevOtp && (
              <div className="mb-5 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[11px] uppercase tracking-wide text-amber-800">
                    🛠️ Test OTP Code:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const split = currentDevOtp.split('').slice(0, 6);
                      setDigits(split);
                      submitOtp(currentDevOtp);
                    }}
                    className="text-[11px] font-bold text-[#C49232] bg-white px-2 py-0.5 rounded-md border border-amber-300 hover:bg-amber-100 cursor-pointer shadow-xs"
                  >
                    Auto-fill & Submit
                  </button>
                </div>
                <div className="font-mono text-lg font-bold tracking-widest text-[#1E1B18]">
                  {currentDevOtp}
                </div>
                <p className="text-[10px] text-amber-700/80 leading-tight">
                  Domain <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">youngworld.live</code> is pending DNS verification on Resend. Code is retrieved directly from DB so you can test right now.
                </p>
              </div>
            )}

            {/* 6 Digit Inputs */}
            <div className="flex justify-between gap-2 sm:gap-2.5 mb-6">
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-black bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232] focus:border-transparent text-gray-900 transition-all shadow-xs"
                />
              ))}
            </div>

            {/* Confirm Button */}
            <button
              type="button"
              disabled={isVerifying || digits.join('').length !== 6}
              onClick={() => submitOtp()}
              className="w-full py-3.5 px-4 bg-[#C49232] hover:bg-[#b0832d] text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Verifying Code...
                </>
              ) : (
                <>
                  Verify & Submit Event <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Resend Link */}
            <div className="mt-5 text-center">
              {resendCooldown > 0 ? (
                <p className="text-xs text-gray-400">
                  Resend code in <span className="font-semibold text-gray-700">{resendCooldown}s</span>
                </p>
              ) : (
                <button
                  type="button"
                  disabled={isResending}
                  onClick={handleResend}
                  className="text-xs font-bold text-[#C49232] hover:underline inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                  Resend verification code
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

