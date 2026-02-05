import React, { useState, useEffect } from 'react';
import * as FeatherIcons from 'react-feather';
import { authService } from '../services/authService';
import { RegistrationForm } from './RegistrationForm';
import { EmailVerificationScreen } from './EmailVerificationScreen';
import { ServerStatusBanner } from './ServerStatusBanner';
import { useNotification } from './notifications';
import { UserRegistrationData } from '../types';
import './AuthScreen.css';

interface AuthScreenProps {
  onAuthSuccess: () => void;
  onGuestSuccess: (sessionToken: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess, onGuestSuccess }) => {
  const { alert } = useNotification();
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Listen for Google OAuth callback from main process via IPC
  useEffect(() => {
    // Check if electronAPI is available (running in Electron)
    if (window.electronAPI) {
      window.electronAPI.onGoogleOAuthCallback(handleGoogleCallback);

      // Cleanup listener on unmount
      return () => {
        if (window.electronAPI) {
          window.electronAPI.removeGoogleOAuthCallback();
        }
      };
    }
  }, []);

  // Handle the Google OAuth callback URL
  const handleGoogleCallback = async (url: string) => {
    console.log('Received Google OAuth callback:', url);
    setGoogleLoading(true);

    const { user, error } = await authService.handleGoogleAuthCallback(url);

    if (error) {
      alert(`Google Sign-In Failed: ${error.message || 'Failed to sign in with Google'}`);
      setGoogleLoading(false);
      return;
    }

    if (user) {
      console.log('Google sign-in successful');
      onAuthSuccess();
    }
    setGoogleLoading(false);
  };

  // Initiate Google Sign-In
  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);

    const { success, error } = await authService.openGoogleSignIn();

    if (!success) {
      alert(`Error: ${error?.message || 'Failed to open Google sign-in'}`);
      setGoogleLoading(false);
    }
    // Note: googleLoading will be reset when the callback is received
  };

  const handleRegistration = async (data: UserRegistrationData) => {
    setLoading(true);

    try {
      const { user, error } = await authService.signUpWithProfile(data);

      if (error) {
        alert(`Registration Failed: ${error.message || 'Failed to create account'}`);
        return;
      }

      if (user) {
        // Show verification screen instead of success message
        setPendingVerificationEmail(data.email);
        setShowRegistrationForm(false);
        setShowVerification(true);
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'An error occurred'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerificationSuccess = () => {
    setShowVerification(false);
    setPendingVerificationEmail('');
    alert('Email verified successfully! You can now sign in.');
  };

  const handleVerificationBack = () => {
    setShowVerification(false);
    setPendingVerificationEmail('');
  };

  const handleAuth = async () => {
    if (!email || !password) {
      alert('Please enter both email and password');
      return;
    }

    setLoading(true);

    try {
      const { user, error } = await authService.signIn(email, password);

      if (error) {
        alert(`Sign In Failed: ${error.message || 'Invalid credentials'}`);
        return;
      }

      if (user) {
        onAuthSuccess();
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'An error occurred'}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle guest sign-in
  const handleGuestSignIn = async () => {
    setGuestLoading(true);

    try {
      const { success, sessionToken, error } = await authService.signInAsGuest();

      if (!success || !sessionToken) {
        alert(`Guest Sign-In Failed: ${error || 'Failed to create guest session'}`);
        return;
      }

      console.log('Guest sign-in successful');
      onGuestSuccess(sessionToken);
    } catch (error: any) {
      alert(`Error: ${error.message || 'An error occurred'}`);
    } finally {
      setGuestLoading(false);
    }
  };

  // Show verification screen after registration
  if (showVerification) {
    return (
      <EmailVerificationScreen
        email={pendingVerificationEmail}
        onVerificationSuccess={handleVerificationSuccess}
        onBack={handleVerificationBack}
      />
    );
  }

  if (showRegistrationForm) {
    return (
      <div className="auth-container">
        <RegistrationForm
          onSubmit={handleRegistration}
          onCancel={() => setShowRegistrationForm(false)}
          loading={loading}
        />
      </div>
    );
  }

  return (
    <div className="auth-container">
      {/* Server Status Banner - Non-invasive notification */}
      <ServerStatusBanner isDarkMode={true} />

      <div className="auth-scroll-content">
        <div className="auth-form-container">
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to continue</p>

          <input
            type="email"
            className="auth-input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />

          <div className="auth-password-container">
            <input
              type={showPassword ? 'text' : 'password'}
              className="auth-password-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAuth();
                }
              }}
            />
            <button
              type="button"
              className="auth-eye-button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FeatherIcons.Eye size={20} /> : <FeatherIcons.EyeOff size={20} />}
            </button>
          </div>

          <button
            className={`auth-button ${loading || googleLoading ? 'auth-button-disabled' : ''}`}
            onClick={handleAuth}
            disabled={loading || googleLoading}
          >
            {loading ? (
              <div className="auth-spinner" />
            ) : (
              'Sign In'
            )}
          </button>

          {/* Divider */}
          <div className="auth-divider-container">
            <div className="auth-divider-line" />
            <span className="auth-divider-text">or</span>
            <div className="auth-divider-line" />
          </div>

          {/* Google Sign-In Button */}
          <button
            className={`auth-google-button ${googleLoading ? 'auth-button-disabled' : ''}`}
            onClick={handleGoogleSignIn}
            disabled={loading || googleLoading}
          >
            {googleLoading ? (
              <div className="auth-spinner auth-spinner-dark" />
            ) : (
              <>
                <img
                  src="https://www.google.com/favicon.ico"
                  alt="Google"
                  className="auth-google-icon"
                />
                <span>Continue with Google</span>
              </>
            )}
          </button>

          <button
            className="auth-switch-button"
            onClick={() => setShowRegistrationForm(true)}
            disabled={loading || googleLoading || guestLoading}
          >
            Don't have an account? Sign Up
          </button>

          {/* Guest Mode Divider */}
          <div className="auth-divider-container" style={{ marginTop: '16px' }}>
            <div className="auth-divider-line" />
            <span className="auth-divider-text">or</span>
            <div className="auth-divider-line" />
          </div>

          {/* Enter as Guest Button */}
          <button
            className={`auth-guest-button ${guestLoading ? 'auth-button-disabled' : ''}`}
            onClick={handleGuestSignIn}
            disabled={loading || googleLoading || guestLoading}
          >
            {guestLoading ? (
              <div className="auth-spinner auth-spinner-dark" />
            ) : (
              <>
                <FeatherIcons.User size={18} style={{ marginRight: '8px' }} />
                <span>Enter as Guest</span>
              </>
            )}
          </button>
          <p className="auth-guest-hint">
            Explore the app with demo data - no account required
          </p>
        </div>
      </div>
    </div>
  );
};
