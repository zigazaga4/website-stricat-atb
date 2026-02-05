// ============================================================================
// Email Verification Screen - Enter 7-character verification code
// ============================================================================

import React, { useState, useRef, useEffect } from 'react';
import * as FeatherIcons from 'react-feather';
import { authService } from '../services/authService';
import './EmailVerificationScreen.css';

interface EmailVerificationScreenProps {
  email: string;
  onVerificationSuccess: () => void;
  onBack: () => void;
}

const CODE_LENGTH = 7;

export const EmailVerificationScreen: React.FC<EmailVerificationScreenProps> = ({
  email,
  onVerificationSuccess,
  onBack,
}) => {
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleInputChange = (index: number, value: string) => {
    // Only allow alphanumeric characters
    const sanitized = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    
    if (sanitized.length <= 1) {
      const newCode = [...code];
      newCode[index] = sanitized;
      setCode(newCode);
      setError(null);

      // Auto-focus next input
      if (sanitized && index < CODE_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }

      // Auto-submit when all fields filled
      const fullCode = newCode.join('');
      if (fullCode.length === CODE_LENGTH) {
        handleVerify(fullCode);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace - go to previous input
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const chars = pastedData.slice(0, CODE_LENGTH).split('');
    
    const newCode = [...code];
    chars.forEach((char, i) => {
      if (i < CODE_LENGTH) newCode[i] = char;
    });
    setCode(newCode);
    setError(null);

    // Focus last filled input or the input after pasted chars
    const focusIndex = Math.min(chars.length, CODE_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();

    // Auto-submit if complete
    if (chars.length === CODE_LENGTH) {
      handleVerify(newCode.join(''));
    }
  };

  const handleVerify = async (verificationCode: string) => {
    setLoading(true);
    setError(null);

    const result = await authService.verifyEmailCode(email, verificationCode);

    if (result.success) {
      onVerificationSuccess();
    } else {
      setError(result.error || 'Invalid verification code');
      setCode(Array(CODE_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    }

    setLoading(false);
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    
    setResending(true);
    setError(null);

    const result = await authService.resendVerificationCode(email);

    if (result.success) {
      setResendCooldown(60); // 60 second cooldown
      setCode(Array(CODE_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } else {
      setError(result.error || 'Failed to resend code');
    }

    setResending(false);
  };

  return (
    <div className="verification-container">
      <div className="verification-content">
        <button className="verification-back-btn" onClick={onBack} disabled={loading}>
          <FeatherIcons.ArrowLeft size={20} />
          <span>Back</span>
        </button>

        <div className="verification-icon">
          <FeatherIcons.Mail size={48} />
        </div>

        <h1 className="verification-title">Verify Your Email</h1>
        <p className="verification-subtitle">
          We sent a 7-character code to<br />
          <strong>{email}</strong>
        </p>

        <div className="verification-code-inputs" onPaste={handlePaste}>
          {code.map((digit, index) => (
            <input
              key={index}
              ref={(el) => { inputRefs.current[index] = el; }}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleInputChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className={`verification-code-input ${error ? 'error' : ''}`}
              disabled={loading}
              autoComplete="off"
            />
          ))}
        </div>

        {error && <p className="verification-error">{error}</p>}

        <button
          className="verification-resend-btn"
          onClick={handleResend}
          disabled={resending || resendCooldown > 0}
        >
          {resending ? 'Sending...' : resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : "Didn't receive code? Resend"}
        </button>

        {loading && (
          <div className="verification-loading">
            <div className="verification-spinner"></div>
            <span>Verifying...</span>
          </div>
        )}
      </div>
    </div>
  );
};

