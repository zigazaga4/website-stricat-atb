import { createClient, Session, User } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config/env';
import { webStorage } from '../utils/storage';
import { UserRegistrationData } from '../types';
import { API_ENDPOINTS, buildUrl } from '../config/api';
import { setUser, clearUser, captureException, addBreadcrumb } from '../utils/sentry';

// Get the OAuth callback port from main process (dynamic port to avoid conflicts)
const getGoogleAuthRedirectUrl = async (): Promise<string> => {
  if (window.electronAPI?.getOAuthPort) {
    const port = await window.electronAPI.getOAuthPort();
    return `http://localhost:${port}/google-auth`;
  }
  // Fallback for non-Electron environments
  return 'http://localhost:58585/google-auth';
};

/**
 * Supabase client configured for Web/Electron with localStorage for session persistence
 * NOTE: This is ONLY used for authentication (sign in, sign out, session management)
 * All user registration and profile management goes through the backend API
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: webStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

/**
 * Authentication Service
 * Handles all authentication operations using Supabase Auth
 */
export class AuthService {
  /**
   * Sign up with complete user profile via backend API
   * This is the SECURE way to register users - all validation and database writes happen on the backend
   */
  async signUpWithProfile(registrationData: UserRegistrationData): Promise<{ user: any | null; session: Session | null; error: any }> {
    try {
      // Call backend API to register user
      const response = await fetch(buildUrl(API_ENDPOINTS.AUTH_REGISTER), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.error('Registration failed:', result.error);
        return {
          user: null,
          session: null,
          error: { message: result.error || 'Registration failed' }
        };
      }

      console.log('User registered successfully via backend:', result.user);

      // Return user data (no session yet - user needs to sign in)
      return {
        user: result.user,
        session: null,
        error: null
      };

    } catch (error: any) {
      console.error('Registration request error:', error);
      return {
        user: null,
        session: null,
        error: { message: error.message || 'Network error during registration' }
      };
    }
  }

  /**
   * Sign in with email and password
   */
  async signIn(email: string, password: string): Promise<{ user: User | null; session: Session | null; error: any }> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        captureException(new Error('Sign in failed'), {
          email,
          errorMessage: error.message,
        });
        return { user: null, session: null, error };
      }

      // Set user context in Sentry
      if (data.user) {
        setUser(data.user.id, data.user.email);
        addBreadcrumb('User signed in', 'auth', { email: data.user.email });
      }

      return { user: data.user, session: data.session, error: null };
    } catch (error: any) {
      captureException(error, { context: 'signIn', email });
      return { user: null, session: null, error };
    }
  }

  /**
   * Sign in with magic link (passwordless)
   */
  async signInWithMagicLink(email: string): Promise<{ error: any }> {
    const { error } = await supabase.auth.signInWithOtp({
      email,
    });

    if (error) {
      console.error('Magic link error:', error);
      return { error };
    }

    return { error: null };
  }

  /**
   * Initiate Google OAuth sign-in flow
   * Opens system browser for Google authentication, returns OAuth URL for the caller to open
   * The callback URL will be handled by the deep link handler in the main process
   */
  async initiateGoogleSignIn(): Promise<{ url: string | null; error: any }> {
    try {
      addBreadcrumb('Initiating Google OAuth sign-in', 'auth');

      // Get the redirect URL with dynamic port
      const redirectUrl = await getGoogleAuthRedirectUrl();
      console.log('Google OAuth redirect URL:', redirectUrl);

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true, // We handle the browser opening ourselves
          queryParams: {
            prompt: 'select_account', // Always show account selector
          },
        },
      });

      if (error) {
        console.error('Google OAuth initiation error:', error);
        captureException(new Error('Google OAuth initiation failed'), {
          errorMessage: error.message,
        });
        return { url: null, error };
      }

      if (!data.url) {
        const noUrlError = { message: 'No OAuth URL returned from Supabase' };
        console.error('Google OAuth error:', noUrlError);
        return { url: null, error: noUrlError };
      }

      console.log('Google OAuth URL generated:', data.url);
      return { url: data.url, error: null };

    } catch (error: any) {
      console.error('Google OAuth error:', error);
      captureException(error, { context: 'initiateGoogleSignIn' });
      return { url: null, error };
    }
  }

  /**
   * Handle Google OAuth callback from deep link
   * Extracts tokens from the callback URL and sets the session
   */
  async handleGoogleAuthCallback(url: string): Promise<{ user: User | null; session: Session | null; error: any }> {
    try {
      console.log('Handling Google OAuth callback:', url);
      addBreadcrumb('Handling Google OAuth callback', 'auth', { url });

      // Parse the URL to extract tokens from the hash fragment
      const parsedUrl = new URL(url);
      const hashParams = new URLSearchParams(parsedUrl.hash.substring(1)); // Remove leading '#'

      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');

      if (!accessToken || !refreshToken) {
        // Check for error in the callback
        const errorDescription = hashParams.get('error_description') || hashParams.get('error');
        if (errorDescription) {
          console.error('Google OAuth callback error:', errorDescription);
          return { user: null, session: null, error: { message: errorDescription } };
        }

        const noTokensError = { message: 'No tokens found in OAuth callback URL' };
        console.error('Google OAuth callback error:', noTokensError);
        return { user: null, session: null, error: noTokensError };
      }

      // Set the session with the tokens from Google OAuth
      const { data, error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (error) {
        console.error('Failed to set session from Google OAuth:', error);
        captureException(new Error('Failed to set Google OAuth session'), {
          errorMessage: error.message,
        });
        return { user: null, session: null, error };
      }

      if (data.user) {
        setUser(data.user.id, data.user.email);
        addBreadcrumb('User signed in via Google OAuth', 'auth', { email: data.user.email });
        console.log('Google OAuth sign-in successful:', data.user.email);
      }

      return { user: data.user, session: data.session, error: null };

    } catch (error: any) {
      console.error('Google OAuth callback handling error:', error);
      captureException(error, { context: 'handleGoogleAuthCallback' });
      return { user: null, session: null, error };
    }
  }

  /**
   * Open the Google OAuth URL in the system browser
   * Uses Electron shell.openExternal to open the URL
   */
  async openGoogleSignIn(): Promise<{ success: boolean; error: any }> {
    try {
      const { url, error } = await this.initiateGoogleSignIn();

      if (error || !url) {
        return { success: false, error: error || { message: 'Failed to get OAuth URL' } };
      }

      // Open the URL in the system browser using Electron preload bridge
      if (window.electronAPI?.openExternal) {
        window.electronAPI.openExternal(url);
        console.log('Opened Google sign-in in browser');
        return { success: true, error: null };
      } else {
        throw new Error('electronAPI.openExternal not available');
      }

    } catch (error: any) {
      console.error('Failed to open Google sign-in:', error);
      captureException(error, { context: 'openGoogleSignIn' });
      return { success: false, error };
    }
  }

  /**
   * Sign out
   */
  async signOut(): Promise<{ error: any }> {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error('Sign out error:', error);
        captureException(new Error('Sign out failed'), {
          errorMessage: error.message,
        });
        return { error };
      }

      // Clear user context in Sentry
      clearUser();
      addBreadcrumb('User signed out', 'auth');

      return { error: null };
    } catch (error: any) {
      captureException(error, { context: 'signOut' });
      return { error };
    }
  }

  /**
   * Get current session
   */
  async getSession(): Promise<{ session: Session | null; error: any }> {
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Get session error:', error);
      return { session: null, error };
    }
    
    return { session, error: null };
  }

  /**
   * Get current user
   */
  async getUser(): Promise<{ user: User | null; error: any }> {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      console.error('Get user error:', error);
      return { user: null, error };
    }
    
    return { user, error: null };
  }

  /**
   * Listen to auth state changes
   */
  onAuthStateChange(callback: (event: string, session: Session | null) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session?.user?.email);
      callback(event, session);
    });
  }

  /**
   * Reset password
   */
  async resetPassword(email: string): Promise<{ error: any }> {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    
    if (error) {
      console.error('Reset password error:', error);
      return { error };
    }
    
    return { error: null };
  }

  /**
   * Update password
   */
  async updatePassword(newPassword: string): Promise<{ error: any }> {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      console.error('Update password error:', error);
      return { error };
    }

    return { error: null };
  }

  /**
   * Verify email with 7-character code
   */
  async verifyEmailCode(email: string, code: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(buildUrl(API_ENDPOINTS.AUTH_VERIFY_CODE), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, code }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.error('Verification failed:', result.error);
        return { success: false, error: result.error || 'Verification failed' };
      }

      console.log('Email verified successfully');
      return { success: true };
    } catch (error: any) {
      console.error('Verification request error:', error);
      captureException(error, { context: 'verifyEmailCode', email });
      return { success: false, error: error.message || 'Network error during verification' };
    }
  }

  /**
   * Resend verification code
   */
  async resendVerificationCode(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(buildUrl(API_ENDPOINTS.AUTH_RESEND_CODE), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.error('Resend code failed:', result.error);
        return { success: false, error: result.error || 'Failed to resend code' };
      }

      console.log('Verification code resent');
      return { success: true };
    } catch (error: any) {
      console.error('Resend code request error:', error);
      captureException(error, { context: 'resendVerificationCode', email });
      return { success: false, error: error.message || 'Network error while resending code' };
    }
  }

  /**
   * Request settings verification code for sensitive actions
   */
  async requestSettingsVerification(action: 'change_password' | 'delete_account'): Promise<{ success: boolean; error?: string }> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        return { success: false, error: 'Not authenticated' };
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.AUTH_SETTINGS_VERIFICATION), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ action }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.error('Settings verification request failed:', result.error);
        return { success: false, error: result.error || 'Failed to send verification code' };
      }

      console.log('Settings verification code sent');
      return { success: true };
    } catch (error: any) {
      console.error('Settings verification error:', error);
      captureException(error, { context: 'requestSettingsVerification', action });
      return { success: false, error: error.message || 'Network error' };
    }
  }

  /**
   * Change password (requires verification code)
   */
  async changePassword(currentPassword: string, newPassword: string, verificationCode: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        return { success: false, error: 'Not authenticated' };
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.AUTH_CHANGE_PASSWORD), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword, verificationCode }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.error('Change password failed:', result.error);
        return { success: false, error: result.error || 'Failed to change password' };
      }

      addBreadcrumb('Password changed', 'auth');
      return { success: true };
    } catch (error: any) {
      console.error('Change password error:', error);
      captureException(error, { context: 'changePassword' });
      return { success: false, error: error.message || 'Failed to change password' };
    }
  }

  /**
   * Delete user account permanently (requires verification code)
   */
  async deleteAccount(verificationCode: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        return { success: false, error: 'Not authenticated' };
      }

      // Call backend API to delete account (requires verification code)
      const response = await fetch(buildUrl(API_ENDPOINTS.AUTH_DELETE_ACCOUNT), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ verificationCode }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.error('Delete account failed:', result.error);
        return { success: false, error: result.error || 'Failed to delete account' };
      }

      // Sign out locally
      await supabase.auth.signOut();
      clearUser();
      addBreadcrumb('Account deleted', 'auth');

      return { success: true };
    } catch (error: any) {
      console.error('Delete account error:', error);
      captureException(error, { context: 'deleteAccount' });
      return { success: false, error: error.message || 'Failed to delete account' };
    }
  }

  /**
   * Check/create profile for Google OAuth user
   * Called after successful Google sign-in
   */
  async setupGoogleProfile(fullName?: string, avatarUrl?: string): Promise<{
    success: boolean;
    isComplete: boolean;
    missingFields: string[];
    profile: any | null;
    error: string | null;
  }> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('No active session');
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.AUTH_GOOGLE_PROFILE), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ full_name: fullName, avatar_url: avatarUrl }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to setup Google profile');
      }

      return {
        success: true,
        isComplete: result.isComplete,
        missingFields: result.missingFields || [],
        profile: result.profile,
        error: null,
      };
    } catch (error: any) {
      captureException(error, { context: 'setupGoogleProfile' });
      return {
        success: false,
        isComplete: false,
        missingFields: [],
        profile: null,
        error: error.message || 'Failed to setup Google profile',
      };
    }
  }

  /**
   * Get current profile status (complete or incomplete)
   */
  async getProfileStatus(): Promise<{
    success: boolean;
    exists: boolean;
    isComplete: boolean;
    missingFields: string[];
    profile: any | null;
    error: string | null;
  }> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('No active session');
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.AUTH_PROFILE_STATUS), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to get profile status');
      }

      return {
        success: true,
        exists: result.exists,
        isComplete: result.isComplete,
        missingFields: result.missingFields || [],
        profile: result.profile,
        error: null,
      };
    } catch (error: any) {
      captureException(error, { context: 'getProfileStatus' });
      return {
        success: false,
        exists: false,
        isComplete: false,
        missingFields: [],
        profile: null,
        error: error.message || 'Failed to get profile status',
      };
    }
  }

  /**
   * Complete profile for Google OAuth user
   */
  async completeProfile(data: {
    first_name?: string;
    last_name?: string;
    date_of_birth: string;
    country: string;
    phone_number?: string;
    gender?: 'male' | 'female' | 'prefer_not_to_say';
    timezone?: string;
    terms_accepted: boolean;
    privacy_accepted: boolean;
  }): Promise<{ success: boolean; profile: any | null; error: string | null }> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('No active session');
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.AUTH_COMPLETE_PROFILE), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to complete profile');
      }

      addBreadcrumb('Profile completed', 'auth');
      return { success: true, profile: result.profile, error: null };
    } catch (error: any) {
      captureException(error, { context: 'completeProfile' });
      return { success: false, profile: null, error: error.message || 'Failed to complete profile' };
    }
  }

  /**
   * Sign in as guest user
   * Creates a guest session on the server and returns a session token
   * Guest users can explore the app with demo data but cannot execute real trades
   */
  async signInAsGuest(): Promise<{
    success: boolean;
    sessionToken: string | null;
    sessionId: string | null;
    error: string | null;
  }> {
    try {
      addBreadcrumb('Signing in as guest', 'auth');

      const response = await fetch(buildUrl(API_ENDPOINTS.GUEST_SESSION), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userAgent: navigator.userAgent,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.error('Guest session creation failed:', result.error);
        throw new Error(result.error || 'Failed to create guest session');
      }

      console.log('Guest session created:', result.data.sessionId);
      addBreadcrumb('Guest session created', 'auth', { sessionId: result.data.sessionId });

      // Store guest token in localStorage for persistence
      localStorage.setItem('guest_session_token', result.data.sessionToken);
      localStorage.setItem('guest_session_id', result.data.sessionId);

      return {
        success: true,
        sessionToken: result.data.sessionToken,
        sessionId: result.data.sessionId,
        error: null,
      };
    } catch (error: any) {
      console.error('Guest sign-in error:', error);
      captureException(error, { context: 'signInAsGuest' });
      return {
        success: false,
        sessionToken: null,
        sessionId: null,
        error: error.message || 'Failed to sign in as guest',
      };
    }
  }

  /**
   * Get stored guest session token
   */
  getGuestSessionToken(): string | null {
    return localStorage.getItem('guest_session_token');
  }

  /**
   * Check if user is in guest mode
   */
  isGuestMode(): boolean {
    return localStorage.getItem('guest_session_token') !== null;
  }

  /**
   * Sign out from guest mode
   * Clears the guest session token from localStorage
   */
  signOutGuest(): void {
    localStorage.removeItem('guest_session_token');
    localStorage.removeItem('guest_session_id');
    addBreadcrumb('Guest signed out', 'auth');
    console.log('Guest session cleared');
  }
}

export const authService = new AuthService();

// Export standalone functions for guest mode checks (used by streamingService)
export const getGuestSessionToken = (): string | null => authService.getGuestSessionToken();
export const isGuestMode = (): boolean => authService.isGuestMode();
