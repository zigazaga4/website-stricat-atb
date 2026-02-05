import React, { useState, useEffect, useMemo } from 'react';
import * as FeatherIcons from 'react-feather';
import { getDaysInMonth, isValid } from 'date-fns';
import { useNotification } from './notifications';
import { UserRegistrationData } from '../types';
import './RegistrationForm.css';

// List of countries for the picker
const COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Argentina', 'Armenia', 'Australia',
  'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium',
  'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei',
  'Bulgaria', 'Burkina Faso', 'Burundi', 'Cambodia', 'Cameroon', 'Canada', 'Cape Verde',
  'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros', 'Congo', 'Costa Rica',
  'Croatia', 'Cuba', 'Cyprus', 'Czech Republic', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic',
  'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea', 'Estonia', 'Ethiopia', 'Fiji',
  'Finland', 'France', 'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada',
  'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana', 'Haiti', 'Honduras', 'Hungary', 'Iceland', 'India',
  'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan',
  'Kenya', 'Kiribati', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia',
  'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives',
  'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia', 'Moldova',
  'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Myanmar', 'Namibia', 'Nauru', 'Nepal',
  'Netherlands', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria', 'North Korea', 'North Macedonia',
  'Norway', 'Oman', 'Pakistan', 'Palau', 'Palestine', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru',
  'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania', 'Russia', 'Rwanda', 'Saint Kitts and Nevis',
  'Saint Lucia', 'Saint Vincent and the Grenadines', 'Samoa', 'San Marino', 'Sao Tome and Principe',
  'Saudi Arabia', 'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia',
  'Solomon Islands', 'Somalia', 'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka',
  'Sudan', 'Suriname', 'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand',
  'Timor-Leste', 'Togo', 'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu',
  'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan',
  'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe'
];

interface RegistrationFormProps {
  onSubmit: (data: UserRegistrationData) => Promise<void>;
  onCancel: () => void;
  loading: boolean;
}

/**
 * Get device timezone using JavaScript Intl API
 */
const getDeviceTimezone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch (error) {
    console.error('Failed to detect timezone:', error);
    return 'America/New_York'; // Fallback
  }
};

export const RegistrationForm: React.FC<RegistrationFormProps> = ({
  onSubmit,
  onCancel,
  loading,
}) => {
  const { alert } = useNotification();
  const [formData, setFormData] = useState<Partial<UserRegistrationData>>({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    date_of_birth: '',
    gender: undefined,
    country: '',
    timezone: getDeviceTimezone(),
    terms_accepted: false,
    privacy_accepted: false,
  });

  // Auto-detect timezone on component mount
  useEffect(() => {
    const detectedTimezone = getDeviceTimezone();
    console.log('Auto-detected timezone:', detectedTimezone);
    setFormData(prev => ({ ...prev, timezone: detectedTimezone }));
  }, []);

  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  // Filter countries based on search
  const filteredCountries = useMemo(() => {
    if (!countrySearch) return COUNTRIES;
    return COUNTRIES.filter(country =>
      country.toLowerCase().includes(countrySearch.toLowerCase())
    );
  }, [countrySearch]);

  const updateField = (field: keyof UserRegistrationData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Password strength validation
  const getPasswordStrength = (password: string) => {
    const hasCapital = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasMinLength = password.length >= 8;

    // Count capital letters, numbers, and symbols
    const capitalCount = (password.match(/[A-Z]/g) || []).length;
    const numberCount = (password.match(/[0-9]/g) || []).length;
    const symbolCount = (password.match(/[!@#$%^&*(),.?":{}|<>]/g) || []).length;

    // Calculate strength level
    let strengthLevel: 'weak' | 'medium' | 'strong' = 'weak';
    let strengthPercentage = 0;

    if (!password) {
      strengthLevel = 'weak';
      strengthPercentage = 0;
    } else if (!hasCapital || !hasNumber || !hasSymbol || !hasMinLength) {
      // Missing requirements = weak (red)
      strengthLevel = 'weak';
      strengthPercentage = 33;
    } else if (password.length >= 8 && password.length < 12 && capitalCount === 1 && numberCount === 1 && symbolCount === 1) {
      // Meets bare minimum = medium (yellow/orange)
      strengthLevel = 'medium';
      strengthPercentage = 66;
    } else if (password.length >= 12 || capitalCount >= 2 || numberCount >= 2 || symbolCount >= 2) {
      // Exceeds expectations = strong (green)
      strengthLevel = 'strong';
      strengthPercentage = 100;
    } else {
      // Default to medium if meets requirements
      strengthLevel = 'medium';
      strengthPercentage = 66;
    }

    return {
      hasCapital,
      hasNumber,
      hasSymbol,
      hasMinLength,
      isStrong: hasCapital && hasNumber && hasSymbol && hasMinLength,
      strengthLevel,
      strengthPercentage,
    };
  };

  const passwordStrength = getPasswordStrength(formData.password || '');

  // Generate arrays for date selection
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
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => currentYear - i);

  // Calculate valid days based on selected month and year
  const getValidDays = () => {
    if (!selectedMonth || !selectedYear) {
      // If no month/year selected, show all 31 days
      return Array.from({ length: 31 }, (_, i) => i + 1);
    }

    // Get the actual number of days in the selected month/year
    const daysInMonth = getDaysInMonth(new Date(selectedYear, selectedMonth - 1));
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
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
        updateField('date_of_birth', formattedDate);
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
        updateField('date_of_birth', '');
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
        updateField('date_of_birth', '');
      } else {
        updateDateOfBirth(selectedDay, selectedMonth, year);
      }
    }
  };

  const validateForm = (): boolean => {
    if (!formData.email || !formData.password) {
      alert('Email and password are required');
      return false;
    }

    if (!formData.first_name || !formData.last_name) {
      alert('First name and last name are required');
      return false;
    }

    if (!passwordStrength.isStrong) {
      alert('Weak Password: Password must contain at least 8 characters, one capital letter, one number, and one symbol (!@#$%^&*...)');
      return false;
    }

    if (formData.password !== confirmPassword) {
      alert('Passwords do not match');
      return false;
    }

    if (!formData.date_of_birth) {
      alert('Date of birth is required');
      return false;
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(formData.date_of_birth)) {
      alert('Date of birth must be in format YYYY-MM-DD');
      return false;
    }

    if (!formData.country) {
      alert('Country is required');
      return false;
    }

    if (!formData.terms_accepted || !formData.privacy_accepted) {
      alert('You must accept the terms and privacy policy');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      alert('Please enter a valid email address');
      return false;
    }

    if (formData.password.length < 6) {
      alert('Password must be at least 6 characters');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    await onSubmit(formData as UserRegistrationData);
  };

  return (
    <div className="reg-container">
      <div className="reg-content-container">
        <div className="reg-header">
          <button
            className="reg-back-button"
            onClick={onCancel}
            disabled={loading}
          >
            <FeatherIcons.ArrowLeft size={16} style={{ marginRight: 4 }} /> Back
          </button>
        </div>

        <h1 className="reg-title">Create Account</h1>
        <p className="reg-subtitle">Complete your registration</p>

        <div className="reg-row">
          <input
            type="text"
            className="reg-input reg-half-input"
            placeholder="First Name *"
            value={formData.first_name}
            onChange={(e) => updateField('first_name', e.target.value)}
            disabled={loading}
          />
          <input
            type="text"
            className="reg-input reg-half-input"
            placeholder="Last Name *"
            value={formData.last_name}
            onChange={(e) => updateField('last_name', e.target.value)}
            disabled={loading}
          />
        </div>

        <input
          type="email"
          className="reg-input"
          placeholder="Email *"
          value={formData.email}
          onChange={(e) => updateField('email', e.target.value)}
          disabled={loading}
        />

        <div className="reg-password-container">
          <input
            type={showPassword ? 'text' : 'password'}
            className="reg-password-input"
            placeholder="Password *"
            value={formData.password}
            onChange={(e) => updateField('password', e.target.value)}
            disabled={loading}
          />
          <button
            type="button"
            className="reg-eye-button"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <FeatherIcons.Eye size={20} /> : <FeatherIcons.EyeOff size={20} />}
          </button>
        </div>

        {formData.password && (
          <div className="reg-password-strength-container">
            <div className="reg-strength-bar-container">
              <div className="reg-strength-bar-background">
                <div
                  className="reg-strength-bar-fill"
                  style={{
                    width: `${passwordStrength.strengthPercentage}%`,
                    backgroundColor:
                      passwordStrength.strengthLevel === 'weak' ? '#ef4444' :
                      passwordStrength.strengthLevel === 'medium' ? '#f59e0b' :
                      '#10b981'
                  }}
                />
              </div>
              <span
                className="reg-strength-label"
                style={{
                  color:
                    passwordStrength.strengthLevel === 'weak' ? '#ef4444' :
                    passwordStrength.strengthLevel === 'medium' ? '#f59e0b' :
                    '#10b981'
                }}
              >
                {passwordStrength.strengthLevel === 'weak' ? 'Too Weak' :
                 passwordStrength.strengthLevel === 'medium' ? 'Medium' :
                 'Strong'}
              </span>
            </div>

            <div className="reg-password-requirement">
              <span className={`reg-requirement-row ${passwordStrength.hasMinLength ? 'reg-requirement-met' : 'reg-requirement-unmet'}`}>
                {passwordStrength.hasMinLength ? <FeatherIcons.Check size={14} /> : <FeatherIcons.Circle size={14} />} At least 8 characters
              </span>
            </div>
            <div className="reg-password-requirement">
              <span className={`reg-requirement-row ${passwordStrength.hasCapital ? 'reg-requirement-met' : 'reg-requirement-unmet'}`}>
                {passwordStrength.hasCapital ? <FeatherIcons.Check size={14} /> : <FeatherIcons.Circle size={14} />} One capital letter
              </span>
            </div>
            <div className="reg-password-requirement">
              <span className={`reg-requirement-row ${passwordStrength.hasNumber ? 'reg-requirement-met' : 'reg-requirement-unmet'}`}>
                {passwordStrength.hasNumber ? <FeatherIcons.Check size={14} /> : <FeatherIcons.Circle size={14} />} One number
              </span>
            </div>
            <div className="reg-password-requirement">
              <span className={`reg-requirement-row ${passwordStrength.hasSymbol ? 'reg-requirement-met' : 'reg-requirement-unmet'}`}>
                {passwordStrength.hasSymbol ? <FeatherIcons.Check size={14} /> : <FeatherIcons.Circle size={14} />} One symbol (!@#$%...)
              </span>
            </div>
          </div>
        )}

        <div className="reg-password-container">
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            className="reg-password-input"
            placeholder="Confirm Password *"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={loading}
          />
          <button
            type="button"
            className="reg-eye-button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <FeatherIcons.Eye size={20} /> : <FeatherIcons.EyeOff size={20} />}
          </button>
        </div>

        {confirmPassword && formData.password !== confirmPassword && (
          <p className="reg-password-mismatch">Passwords do not match</p>
        )}

        <input
          type="tel"
          className="reg-input"
          placeholder="Phone Number"
          value={formData.phone_number}
          onChange={(e) => updateField('phone_number', e.target.value)}
          disabled={loading}
        />

        <p className="reg-date-label">Date of Birth *</p>
        <div className="reg-date-picker-row">
          <button
            type="button"
            className="reg-date-box"
            onClick={() => setShowDayPicker(true)}
            disabled={loading}
          >
            <span className={selectedDay ? 'reg-date-box-text-selected' : 'reg-date-box-text'}>
              {selectedDay ? String(selectedDay).padStart(2, '0') : 'DD'}
            </span>
          </button>

          <button
            type="button"
            className="reg-date-box"
            onClick={() => setShowMonthPicker(true)}
            disabled={loading}
          >
            <span className={selectedMonth ? 'reg-date-box-text-selected' : 'reg-date-box-text'}>
              {selectedMonth ? String(selectedMonth).padStart(2, '0') : 'MM'}
            </span>
          </button>

          <button
            type="button"
            className="reg-date-box reg-year-box"
            onClick={() => setShowYearPicker(true)}
            disabled={loading}
          >
            <span className={selectedYear ? 'reg-date-box-text-selected' : 'reg-date-box-text'}>
              {selectedYear || 'YYYY'}
            </span>
          </button>
        </div>

        {showDayPicker && (
          <div className="reg-scroll-picker-modal" onClick={() => setShowDayPicker(false)}>
            <div className="reg-scroll-picker-content" onClick={(e) => e.stopPropagation()}>
              <h3 className="reg-scroll-picker-title">Select Day</h3>
              <div className="reg-scroll-picker-scroll">
                {days.map((day) => (
                  <button
                    key={day}
                    type="button"
                    className={`reg-scroll-picker-item ${day === selectedDay ? 'reg-scroll-picker-item-selected' : ''}`}
                    onClick={() => handleDaySelect(day)}
                  >
                    {String(day).padStart(2, '0')}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="reg-scroll-picker-close"
                onClick={() => setShowDayPicker(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {showMonthPicker && (
          <div className="reg-scroll-picker-modal" onClick={() => setShowMonthPicker(false)}>
            <div className="reg-scroll-picker-content" onClick={(e) => e.stopPropagation()}>
              <h3 className="reg-scroll-picker-title">Select Month</h3>
              <div className="reg-scroll-picker-scroll">
                {months.map((month) => (
                  <button
                    key={month.value}
                    type="button"
                    className={`reg-scroll-picker-item ${month.value === selectedMonth ? 'reg-scroll-picker-item-selected' : ''}`}
                    onClick={() => handleMonthSelect(month.value)}
                  >
                    {month.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="reg-scroll-picker-close"
                onClick={() => setShowMonthPicker(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {showYearPicker && (
          <div className="reg-scroll-picker-modal" onClick={() => setShowYearPicker(false)}>
            <div className="reg-scroll-picker-content" onClick={(e) => e.stopPropagation()}>
              <h3 className="reg-scroll-picker-title">Select Year</h3>
              <div className="reg-scroll-picker-scroll">
                {years.map((year) => (
                  <button
                    key={year}
                    type="button"
                    className={`reg-scroll-picker-item ${year === selectedYear ? 'reg-scroll-picker-item-selected' : ''}`}
                    onClick={() => handleYearSelect(year)}
                  >
                    {year}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="reg-scroll-picker-close"
                onClick={() => setShowYearPicker(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Country Picker */}
        <div className="reg-country-picker-container">
          <input
            type="text"
            className="reg-country-search"
            placeholder={formData.country || 'Select Country *'}
            value={countrySearch}
            onChange={(e) => {
              setCountrySearch(e.target.value);
              setShowCountryPicker(true);
            }}
            onFocus={() => setShowCountryPicker(true)}
            disabled={loading}
          />
          {showCountryPicker && (
            <div className="reg-country-dropdown">
              {filteredCountries.slice(0, 10).map((country) => (
                <div
                  key={country}
                  className="reg-country-item"
                  onClick={() => {
                    updateField('country', country);
                    setCountrySearch('');
                    setShowCountryPicker(false);
                  }}
                >
                  {country}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Gender Picker */}
        <button
          type="button"
          className="reg-picker-button"
          onClick={() => setShowGenderPicker(!showGenderPicker)}
          disabled={loading}
        >
          <span className={formData.gender ? 'reg-picker-button-text-selected' : 'reg-picker-button-text'}>
            {formData.gender ? formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1).replace(/_/g, ' ') : 'Select Gender'}
          </span>
        </button>

        {showGenderPicker && (
          <div className="reg-picker-container">
            {['male', 'female', 'prefer_not_to_say'].map((gender) => (
              <button
                key={gender}
                type="button"
                className="reg-picker-item"
                onClick={() => {
                  updateField('gender', gender as 'male' | 'female' | 'prefer_not_to_say');
                  setShowGenderPicker(false);
                }}
              >
                {gender.charAt(0).toUpperCase() + gender.slice(1).replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        )}

        {/* Terms Checkbox */}
        <div className="reg-checkbox-container">
          <button
            type="button"
            className="reg-checkbox"
            onClick={() => updateField('terms_accepted', !formData.terms_accepted)}
            disabled={loading}
          >
            <div className={`reg-checkbox-box ${formData.terms_accepted ? 'reg-checkbox-box-checked' : ''}`}>
              {formData.terms_accepted && <FeatherIcons.Check size={12} className="reg-checkbox-check-icon" />}
            </div>
            <span className="reg-checkbox-label">I accept the Terms of Service *</span>
          </button>
        </div>

        {/* Privacy Checkbox */}
        <div className="reg-checkbox-container">
          <button
            type="button"
            className="reg-checkbox"
            onClick={() => updateField('privacy_accepted', !formData.privacy_accepted)}
            disabled={loading}
          >
            <div className={`reg-checkbox-box ${formData.privacy_accepted ? 'reg-checkbox-box-checked' : ''}`}>
              {formData.privacy_accepted && <FeatherIcons.Check size={12} className="reg-checkbox-check-icon" />}
            </div>
            <span className="reg-checkbox-label">I accept the Privacy Policy *</span>
          </button>
        </div>

        {/* Submit Button */}
        <button
          type="button"
          className="reg-submit-button"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <div className="reg-spinner" />
          ) : (
            'Create Account'
          )}
        </button>

        {/* Cancel Button */}
        <button
          type="button"
          className="reg-cancel-button"
          onClick={onCancel}
          disabled={loading}
        >
          Back to Sign In
        </button>
      </div>
    </div>
  );
};
