// ============================================================================
// Settings Screen - Electron - User settings with delete account, change password
// Requires email verification for sensitive actions
// ============================================================================

import React, { useState, useRef } from 'react';
import * as FeatherIcons from 'react-feather';
import { getDaysInMonth, isValid } from 'date-fns';
import { authService } from '../services/authService';
import { UserProfile } from '../types';
import './SettingsScreen.css';

// Month names for date picker
const months = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

// Generate years from 1900 to 18 years ago (must be 18+ to use the app)
const currentYear = new Date().getFullYear();
const years = Array.from({ length: currentYear - 1900 - 17 }, (_, i) => currentYear - 18 - i);

// List of countries for country picker
const countries = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Argentina', 'Armenia', 'Australia',
  'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium',
  'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei',
  'Bulgaria', 'Burkina Faso', 'Burundi', 'Cambodia', 'Cameroon', 'Canada', 'Cape Verde',
  'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros', 'Congo', 'Costa Rica',
  'Croatia', 'Cuba', 'Cyprus', 'Czech Republic', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic',
  'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea', 'Estonia', 'Eswatini', 'Ethiopia',
  'Fiji', 'Finland', 'France', 'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada',
  'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana', 'Haiti', 'Honduras', 'Hungary', 'Iceland', 'India',
  'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan',
  'Kenya', 'Kiribati', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya',
  'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali',
  'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia', 'Moldova', 'Monaco',
  'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Myanmar', 'Namibia', 'Nauru', 'Nepal', 'Netherlands',
  'New Zealand', 'Nicaragua', 'Niger', 'Nigeria', 'North Korea', 'North Macedonia', 'Norway', 'Oman',
  'Pakistan', 'Palau', 'Palestine', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines',
  'Poland', 'Portugal', 'Qatar', 'Romania', 'Russia', 'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia',
  'Saint Vincent and the Grenadines', 'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia',
  'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands',
  'Somalia', 'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname',
  'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste', 'Togo',
  'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda', 'Ukraine',
  'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan', 'Vanuatu',
  'Vatican City', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe'
];

interface SettingsScreenProps {
  userProfile: UserProfile | null;
  onClose: () => void;
  onLogout: () => void;
  isDarkMode?: boolean;
  isProfileComplete: boolean;
  missingProfileFields: string[];
  onProfileCompleted: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  userProfile,
  onClose,
  onLogout,
  isDarkMode = true,
  isProfileComplete,
  missingProfileFields,
  onProfileCompleted,
}) => {
  // Section visibility
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCompleteProfile, setShowCompleteProfile] = useState(!isProfileComplete);

  // Change password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVerificationCode, setPasswordVerificationCode] = useState(['', '', '', '', '', '', '']);
  const [passwordCodeSent, setPasswordCodeSent] = useState(false);

  // Delete account form state
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteVerificationCode, setDeleteVerificationCode] = useState(['', '', '', '', '', '', '']);
  const [deleteCodeSent, setDeleteCodeSent] = useState(false);

  // Profile completion form state
  const [profileFirstName, setProfileFirstName] = useState(userProfile?.first_name || '');
  const [profileLastName, setProfileLastName] = useState(userProfile?.last_name || '');
  const [profileDateOfBirth, setProfileDateOfBirth] = useState('');
  const [profileCountry, setProfileCountry] = useState('');
  const [profilePhoneNumber, setProfilePhoneNumber] = useState('');
  const [profileGender, setProfileGender] = useState<'male' | 'female' | 'prefer_not_to_say' | ''>('');
  // Initialize terms/privacy based on whether they're missing - if not missing, they're already accepted
  const [profileTermsAccepted, setProfileTermsAccepted] = useState(!missingProfileFields.includes('terms_accepted'));
  const [profilePrivacyAccepted, setProfilePrivacyAccepted] = useState(!missingProfileFields.includes('privacy_accepted'));

  // Date picker state
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  // Common state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Refs for code inputs
  const passwordInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const deleteInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Get valid days based on selected month and year
  const getValidDays = (): number[] => {
    if (selectedMonth && selectedYear) {
      const daysInMonth = getDaysInMonth(new Date(selectedYear, selectedMonth - 1));
      return Array.from({ length: daysInMonth }, (_, i) => i + 1);
    }
    // Default to 31 days if month/year not selected
    return Array.from({ length: 31 }, (_, i) => i + 1);
  };

  const days = getValidDays();

  // Update date of birth when day, month, or year changes
  const updateDateOfBirth = (day: number | null, month: number | null, year: number | null) => {
    if (day && month && year) {
      // Validate the date is possible
      const date = new Date(year, month - 1, day);
      const isValidDate = isValid(date) &&
                          date.getDate() === day &&
                          date.getMonth() === month - 1 &&
                          date.getFullYear() === year;

      if (isValidDate) {
        const formattedDay = String(day).padStart(2, '0');
        const formattedMonth = String(month).padStart(2, '0');
        const formattedDate = `${year}-${formattedMonth}-${formattedDay}`;
        setProfileDateOfBirth(formattedDate);
      }
    }
  };

  const handleDaySelect = (day: number) => {
    setSelectedDay(day);
    setShowDayPicker(false);
    updateDateOfBirth(day, selectedMonth, selectedYear);
  };

  const handleMonthSelect = (month: number) => {
    setSelectedMonth(month);
    setShowMonthPicker(false);

    // Check if current selected day is valid for the new month
    if (selectedDay && selectedYear) {
      const daysInMonth = getDaysInMonth(new Date(selectedYear, month - 1));
      if (selectedDay > daysInMonth) {
        // Reset day if it's invalid for the new month
        setSelectedDay(null);
        setProfileDateOfBirth('');
      } else {
        updateDateOfBirth(selectedDay, month, selectedYear);
      }
    }
  };

  const handleYearSelect = (year: number) => {
    setSelectedYear(year);
    setShowYearPicker(false);

    // Check if current selected day is valid for the new year (leap year check)
    if (selectedDay && selectedMonth) {
      const daysInMonth = getDaysInMonth(new Date(year, selectedMonth - 1));
      if (selectedDay > daysInMonth) {
        // Reset day if it's invalid for the new year (e.g., Feb 29 in non-leap year)
        setSelectedDay(null);
        setProfileDateOfBirth('');
      } else {
        updateDateOfBirth(selectedDay, selectedMonth, year);
      }
    }
  };

  // Handle verification code input for password change
  const handlePasswordCodeChange = (index: number, value: string) => {
    if (value.length > 1) value = value.charAt(0);
    const newCode = [...passwordVerificationCode];
    newCode[index] = value.toUpperCase();
    setPasswordVerificationCode(newCode);

    // Auto-focus next input
    if (value && index < 6) {
      passwordInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle verification code input for delete account
  const handleDeleteCodeChange = (index: number, value: string) => {
    if (value.length > 1) value = value.charAt(0);
    const newCode = [...deleteVerificationCode];
    newCode[index] = value.toUpperCase();
    setDeleteVerificationCode(newCode);

    // Auto-focus next input
    if (value && index < 6) {
      deleteInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle backspace for password code
  const handlePasswordKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !passwordVerificationCode[index] && index > 0) {
      passwordInputRefs.current[index - 1]?.focus();
    }
  };

  // Handle backspace for delete code
  const handleDeleteKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !deleteVerificationCode[index] && index > 0) {
      deleteInputRefs.current[index - 1]?.focus();
    }
  };

  // Start resend cooldown timer
  const startResendCooldown = () => {
    setResendCooldown(60);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Request verification code for password change
  const handleRequestPasswordCode = async () => {
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await authService.requestSettingsVerification('change_password');

    if (result.success) {
      setPasswordCodeSent(true);
      startResendCooldown();
      setSuccess('Verification code sent to your email');
    } else {
      setError(result.error || 'Failed to send verification code');
    }

    setLoading(false);
  };

  // Submit password change with verification code
  const handleChangePassword = async () => {
    const code = passwordVerificationCode.join('');
    if (code.length !== 7) {
      setError('Please enter the complete 7-character verification code');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await authService.changePassword(currentPassword, newPassword, code);

    if (result.success) {
      setSuccess('Password changed successfully');
      setShowChangePassword(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordVerificationCode(['', '', '', '', '', '', '']);
      setPasswordCodeSent(false);
    } else {
      setError(result.error || 'Failed to change password');
    }

    setLoading(false);
  };

  // Request verification code for delete account
  const handleRequestDeleteCode = async () => {
    if (deleteConfirmText !== 'DELETE') {
      setError('Please type DELETE to confirm');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await authService.requestSettingsVerification('delete_account');

    if (result.success) {
      setDeleteCodeSent(true);
      startResendCooldown();
      setSuccess('Verification code sent to your email');
    } else {
      setError(result.error || 'Failed to send verification code');
    }

    setLoading(false);
  };

  // Submit delete account with verification code
  const handleDeleteAccount = async () => {
    const code = deleteVerificationCode.join('');
    if (code.length !== 7) {
      setError('Please enter the complete 7-character verification code');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await authService.deleteAccount(code);

    if (result.success) {
      onLogout();
    } else {
      setError(result.error || 'Failed to delete account');
      setLoading(false);
    }
  };

  // Handle profile completion submission
  const handleCompleteProfile = async () => {
    // Validate required fields
    if (missingProfileFields.includes('date_of_birth') && !profileDateOfBirth) {
      setError('Please select your date of birth');
      return;
    }
    if (missingProfileFields.includes('country') && !profileCountry) {
      setError('Country is required');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await authService.completeProfile({
      first_name: profileFirstName || undefined,
      last_name: profileLastName || undefined,
      date_of_birth: profileDateOfBirth,
      country: profileCountry,
      phone_number: profilePhoneNumber || undefined,
      gender: profileGender || undefined,
      terms_accepted: profileTermsAccepted,
      privacy_accepted: profilePrivacyAccepted,
    });

    if (result.success) {
      setSuccess('Profile completed successfully');
      setShowCompleteProfile(false);
      onProfileCompleted();
    } else {
      setError(result.error || 'Failed to complete profile');
    }

    setLoading(false);
  };

  return (
    <div className={`settings-screen ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <div className={`settings-header ${isDarkMode ? 'dark' : ''}`}>
        <button className="settings-back-btn" onClick={onClose}>
          <FeatherIcons.ArrowLeft size={20} color={isDarkMode ? '#fff' : '#333'} />
        </button>
        <h1 className="settings-title">Settings</h1>
        <div className="settings-header-spacer" />
      </div>

      {/* Content */}
      <div className="settings-content">
        {error && <div className="settings-error">{error}</div>}
        {success && <div className="settings-success">{success}</div>}

        {/* Complete Profile Section - Show at top if profile is incomplete */}
        {!isProfileComplete && (
          <div className={`settings-section warning ${isDarkMode ? 'dark' : ''}`}>
            <button
              className={`settings-item warning ${isDarkMode ? 'dark' : ''}`}
              onClick={() => setShowCompleteProfile(!showCompleteProfile)}
            >
              <FeatherIcons.AlertTriangle size={18} color="#f59e0b" />
              <span className="settings-item-text warning">Complete Your Profile</span>
              {showCompleteProfile ? (
                <FeatherIcons.ChevronDown size={18} color="#f59e0b" />
              ) : (
                <FeatherIcons.ChevronRight size={18} color="#f59e0b" />
              )}
            </button>

            {showCompleteProfile && (
              <div className="settings-form">
                <p className="settings-form-description">
                  Please complete your profile to access all features. Missing: {missingProfileFields.join(', ').replace(/_/g, ' ')}
                </p>

                {/* First Name - if missing or editable */}
                {(missingProfileFields.includes('first_name') || !userProfile?.first_name) && (
                  <input
                    type="text"
                    placeholder="First Name"
                    value={profileFirstName}
                    onChange={(e) => setProfileFirstName(e.target.value)}
                    className={`settings-input ${isDarkMode ? 'dark' : ''}`}
                  />
                )}

                {/* Last Name - if missing or editable */}
                {(missingProfileFields.includes('last_name') || !userProfile?.last_name) && (
                  <input
                    type="text"
                    placeholder="Last Name"
                    value={profileLastName}
                    onChange={(e) => setProfileLastName(e.target.value)}
                    className={`settings-input ${isDarkMode ? 'dark' : ''}`}
                  />
                )}

                {/* Date of Birth */}
                {missingProfileFields.includes('date_of_birth') && (
                  <>
                    <p className="date-label">Date of Birth *</p>
                    <div className="date-picker-row">
                      <button
                        type="button"
                        className="date-box"
                        onClick={() => setShowDayPicker(true)}
                        disabled={loading}
                      >
                        <span className={selectedDay ? 'date-box-text-selected' : 'date-box-text'}>
                          {selectedDay ? String(selectedDay).padStart(2, '0') : 'DD'}
                        </span>
                      </button>

                      <button
                        type="button"
                        className="date-box"
                        onClick={() => setShowMonthPicker(true)}
                        disabled={loading}
                      >
                        <span className={selectedMonth ? 'date-box-text-selected' : 'date-box-text'}>
                          {selectedMonth ? String(selectedMonth).padStart(2, '0') : 'MM'}
                        </span>
                      </button>

                      <button
                        type="button"
                        className="date-box year-box"
                        onClick={() => setShowYearPicker(true)}
                        disabled={loading}
                      >
                        <span className={selectedYear ? 'date-box-text-selected' : 'date-box-text'}>
                          {selectedYear ? String(selectedYear) : 'YYYY'}
                        </span>
                      </button>
                    </div>
                  </>
                )}

                {/* Country */}
                {missingProfileFields.includes('country') && (
                  <button
                    type="button"
                    className="picker-button"
                    onClick={() => setShowCountryPicker(true)}
                    disabled={loading}
                  >
                    <span className={profileCountry ? 'picker-button-text-selected' : 'picker-button-text'}>
                      {profileCountry || 'Select Country *'}
                    </span>
                  </button>
                )}

                {/* Phone Number - optional */}
                <input
                  type="tel"
                  placeholder="Phone Number (optional)"
                  value={profilePhoneNumber}
                  onChange={(e) => setProfilePhoneNumber(e.target.value)}
                  className={`settings-input ${isDarkMode ? 'dark' : ''}`}
                />

                {/* Gender - optional */}
                <div className="gender-container">
                  <span className="gender-label">Gender (optional):</span>
                  <div className="gender-options">
                    {(['male', 'female', 'prefer_not_to_say'] as const).map((g) => (
                      <button
                        key={g}
                        className={`gender-option ${profileGender === g ? 'selected' : ''}`}
                        onClick={() => setProfileGender(g)}
                      >
                        {g === 'prefer_not_to_say' ? 'Prefer not to say' : g.charAt(0).toUpperCase() + g.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Terms and Privacy checkboxes */}
                {(missingProfileFields.includes('terms_accepted') || missingProfileFields.includes('privacy_accepted')) && (
                  <div className="checkbox-container">
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={profileTermsAccepted}
                        onChange={(e) => setProfileTermsAccepted(e.target.checked)}
                        className="checkbox-input"
                      />
                      <span className="checkbox-label">I accept the Terms of Service</span>
                    </label>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={profilePrivacyAccepted}
                        onChange={(e) => setProfilePrivacyAccepted(e.target.checked)}
                        className="checkbox-input"
                      />
                      <span className="checkbox-label">I accept the Privacy Policy</span>
                    </label>
                  </div>
                )}

                <button
                  className="settings-btn warning"
                  onClick={handleCompleteProfile}
                  disabled={loading || !profileTermsAccepted || !profilePrivacyAccepted}
                >
                  {loading ? 'Saving...' : 'Complete Profile'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Change Password Section */}
        <div className={`settings-section ${isDarkMode ? 'dark' : ''}`}>
          <button
            className={`settings-item ${isDarkMode ? 'dark' : ''}`}
            onClick={() => setShowChangePassword(!showChangePassword)}
          >
            <FeatherIcons.Lock size={18} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
            <span className="settings-item-text">Change Password</span>
            <FeatherIcons.ChevronRight size={18} color={isDarkMode ? '#6b7280' : '#9ca3af'} />
          </button>

          {showChangePassword && (
            <div className="settings-form">
              <input
                type="password"
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={`settings-input ${isDarkMode ? 'dark' : ''}`}
                disabled={passwordCodeSent}
              />
              <input
                type="password"
                placeholder="New password (min 8 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={`settings-input ${isDarkMode ? 'dark' : ''}`}
                disabled={passwordCodeSent}
              />
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`settings-input ${isDarkMode ? 'dark' : ''}`}
                disabled={passwordCodeSent}
              />

              {!passwordCodeSent ? (
                <button
                  className="settings-btn primary"
                  onClick={handleRequestPasswordCode}
                  disabled={loading || !currentPassword || !newPassword || !confirmPassword}
                >
                  {loading ? 'Sending...' : 'Send Verification Code'}
                </button>
              ) : (
                <>
                  <p className="settings-info">
                    <FeatherIcons.Mail size={14} />
                    Enter the 7-character code sent to your email
                  </p>
                  <div className="verification-code-inputs">
                    {passwordVerificationCode.map((char, index) => (
                      <input
                        key={index}
                        ref={(el) => { passwordInputRefs.current[index] = el; }}
                        type="text"
                        maxLength={1}
                        value={char}
                        onChange={(e) => handlePasswordCodeChange(index, e.target.value)}
                        onKeyDown={(e) => handlePasswordKeyDown(index, e)}
                        className={`code-input ${isDarkMode ? 'dark' : ''}`}
                      />
                    ))}
                  </div>
                  <button
                    className="settings-btn primary"
                    onClick={handleChangePassword}
                    disabled={loading || passwordVerificationCode.join('').length !== 7}
                  >
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                  {resendCooldown > 0 ? (
                    <p className="resend-text">Resend code in {resendCooldown}s</p>
                  ) : (
                    <button
                      className="settings-btn-link"
                      onClick={handleRequestPasswordCode}
                      disabled={loading}
                    >
                      Resend verification code
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Delete Account Section */}
        <div className={`settings-section danger ${isDarkMode ? 'dark' : ''}`}>
          <button
            className={`settings-item danger ${isDarkMode ? 'dark' : ''}`}
            onClick={() => setShowDeleteConfirm(!showDeleteConfirm)}
          >
            <FeatherIcons.Trash2 size={18} color="#ef4444" />
            <span className="settings-item-text danger">Delete Account</span>
            <FeatherIcons.ChevronRight size={18} color="#ef4444" />
          </button>

          {showDeleteConfirm && (
            <div className="settings-form">
              <p className="settings-warning">
                This action is permanent and cannot be undone. All your data will be deleted.
              </p>
              <input
                type="text"
                placeholder="Type DELETE to confirm"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value.toUpperCase())}
                className={`settings-input danger ${isDarkMode ? 'dark' : ''}`}
                disabled={deleteCodeSent}
              />

              {!deleteCodeSent ? (
                <button
                  className="settings-btn danger"
                  onClick={handleRequestDeleteCode}
                  disabled={loading || deleteConfirmText !== 'DELETE'}
                >
                  {loading ? 'Sending...' : 'Send Verification Code'}
                </button>
              ) : (
                <>
                  <p className="settings-info danger">
                    <FeatherIcons.Mail size={14} />
                    Enter the 7-character code sent to your email
                  </p>
                  <div className="verification-code-inputs">
                    {deleteVerificationCode.map((char, index) => (
                      <input
                        key={index}
                        ref={(el) => { deleteInputRefs.current[index] = el; }}
                        type="text"
                        maxLength={1}
                        value={char}
                        onChange={(e) => handleDeleteCodeChange(index, e.target.value)}
                        onKeyDown={(e) => handleDeleteKeyDown(index, e)}
                        className={`code-input danger ${isDarkMode ? 'dark' : ''}`}
                      />
                    ))}
                  </div>
                  <button
                    className="settings-btn danger"
                    onClick={handleDeleteAccount}
                    disabled={loading || deleteVerificationCode.join('').length !== 7}
                  >
                    {loading ? 'Deleting...' : 'Permanently Delete Account'}
                  </button>
                  {resendCooldown > 0 ? (
                    <p className="resend-text">Resend code in {resendCooldown}s</p>
                  ) : (
                    <button
                      className="settings-btn-link danger"
                      onClick={handleRequestDeleteCode}
                      disabled={loading}
                    >
                      Resend verification code
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Day Picker Modal */}
      {showDayPicker && (
        <div className="scroll-picker-modal" onClick={() => setShowDayPicker(false)}>
          <div className="scroll-picker-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="scroll-picker-title">Select Day</h3>
            <div className="scroll-picker-scroll">
              {days.map((day) => (
                <button
                  key={day}
                  className={`scroll-picker-item ${day === selectedDay ? 'selected' : ''}`}
                  onClick={() => handleDaySelect(day)}
                >
                  {String(day).padStart(2, '0')}
                </button>
              ))}
            </div>
            <button className="scroll-picker-close" onClick={() => setShowDayPicker(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Month Picker Modal */}
      {showMonthPicker && (
        <div className="scroll-picker-modal" onClick={() => setShowMonthPicker(false)}>
          <div className="scroll-picker-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="scroll-picker-title">Select Month</h3>
            <div className="scroll-picker-scroll">
              {months.map((month) => (
                <button
                  key={month.value}
                  className={`scroll-picker-item ${month.value === selectedMonth ? 'selected' : ''}`}
                  onClick={() => handleMonthSelect(month.value)}
                >
                  {month.label}
                </button>
              ))}
            </div>
            <button className="scroll-picker-close" onClick={() => setShowMonthPicker(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Year Picker Modal */}
      {showYearPicker && (
        <div className="scroll-picker-modal" onClick={() => setShowYearPicker(false)}>
          <div className="scroll-picker-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="scroll-picker-title">Select Year</h3>
            <div className="scroll-picker-scroll">
              {years.map((year) => (
                <button
                  key={year}
                  className={`scroll-picker-item ${year === selectedYear ? 'selected' : ''}`}
                  onClick={() => handleYearSelect(year)}
                >
                  {year}
                </button>
              ))}
            </div>
            <button className="scroll-picker-close" onClick={() => setShowYearPicker(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Country Picker Modal */}
      {showCountryPicker && (
        <div className="scroll-picker-modal" onClick={() => { setShowCountryPicker(false); setCountrySearch(''); }}>
          <div className="scroll-picker-content country-picker" onClick={(e) => e.stopPropagation()}>
            <h3 className="scroll-picker-title">Select Country</h3>
            <div className="country-search-container">
              <input
                type="text"
                className="country-search-input"
                placeholder="Search countries..."
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                autoFocus
              />
            </div>
            <div className="scroll-picker-scroll">
              {countries
                .filter(country => country.toLowerCase().includes(countrySearch.toLowerCase()))
                .map((country) => (
                  <button
                    key={country}
                    className={`scroll-picker-item ${country === profileCountry ? 'selected' : ''}`}
                    onClick={() => {
                      setProfileCountry(country);
                      setShowCountryPicker(false);
                      setCountrySearch('');
                    }}
                  >
                    {country}
                  </button>
                ))}
            </div>
            <button className="scroll-picker-close" onClick={() => { setShowCountryPicker(false); setCountrySearch(''); }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

