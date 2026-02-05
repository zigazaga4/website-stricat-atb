'use client';

import { useState, useEffect } from 'react';
import { WaitlistEntryInput } from '@/lib/waitlist-schemas';

interface WaitlistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WaitlistModal({ isOpen, onClose }: WaitlistModalProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);


  const [formData, setFormData] = useState<WaitlistEntryInput>({
    name: '',
    surname: '',
    email: '',
    phone: '',
    organization: '',
    inquiriesMessage: '',
  });

  // Handle modal opening animation
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      setTimeout(() => {
        setIsAnimating(false);
        setTimeout(() => {
          setShowContent(true);
        }, 100);
      }, 300);
    }
  }, [isOpen]);

  const handleClose = () => {
    setShowContent(false);
    setTimeout(() => {
      setIsAnimating(true);
      setTimeout(() => {
        onClose();
        setIsAnimating(false);
        setSubmitSuccess(false);
        setSubmitError(null);
        setFormData({
          name: '',
          surname: '',
          email: '',
          phone: '',
          organization: '',
          tradingExperience: '',
          inquiriesMessage: '',
        });
      }, 300);
    }, 200);
  };

  const handleInputChange = (field: keyof WaitlistEntryInput, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear errors when user starts typing
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    // Validate that email is provided
    if (!formData.email || formData.email.trim() === '') {
      setSubmitError('Email address is required to join the waitlist.');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        setSubmitSuccess(true);
      } else {
        setSubmitError(result.error || 'Failed to join waitlist');
      }
    } catch {
      setSubmitError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
      <div
        className={`bg-white rounded-2xl max-w-2xl w-full shadow-2xl transition-all duration-500 ease-out overflow-hidden flex flex-col ${
          isAnimating ? 'h-4' : 'h-[90vh] max-h-[700px]'
        }`}
        style={{
          height: isAnimating ? '16px' : 'min(90vh, 700px)'
        }}
      >
        {/* Modal Header */}
        <div className={`flex-shrink-0 bg-gradient-to-r from-indigo-600 to-indigo-900 text-white px-6 py-4 rounded-t-2xl transition-opacity duration-300 ${
          showContent ? 'opacity-100' : 'opacity-0'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h2 className="text-xl font-bold">Join the Waitlist</h2>
            </div>
            <button
              onClick={handleClose}
              className="flex-shrink-0 p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className={`flex-1 overflow-y-auto transition-opacity duration-300 ${
          showContent ? 'opacity-100' : 'opacity-0'
        }`}>
          {submitSuccess ? (
            // Success State
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Welcome to the Waitlist!</h3>
              <p className="text-gray-600 mb-4">
                You've been successfully added to the AllTradeBot waitlist.
              </p>
              <div className="bg-indigo-600/5 border border-indigo-600/20 rounded-lg p-4 mb-6">
                <p className="text-indigo-600 text-sm">
                  We'll notify you when it's your turn to access the platform.
                </p>
              </div>
              <button
                onClick={handleClose}
                className="bg-gradient-to-r from-indigo-600 to-indigo-900 text-white px-6 py-3 rounded-lg font-semibold hover:from-indigo-700 hover:to-indigo-950 transition-all duration-300"
              >
                Close
              </button>
            </div>
          ) : (
            // Form State
            <div className="p-6">
              {/* Professional Notice */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h4 className="font-semibold text-amber-800 mb-1">Professional Trading Platform</h4>
                    <p className="text-amber-700 text-sm">
                      This application is designed for professional traders, quants, and institutional investors. 
                      Please ensure you meet these professional requirements before joining.
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-gray-900 placeholder-gray-500"
                      placeholder="Enter your first name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Surname
                    </label>
                    <input
                      type="text"
                      value={formData.surname || ''}
                      onChange={(e) => handleInputChange('surname', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-gray-900 placeholder-gray-500"
                      placeholder="Enter your surname"
                    />
                  </div>
                </div>

                {/* Contact Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-gray-900 placeholder-gray-500"
                      placeholder="your.email@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number <span className="text-gray-500 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone || ''}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-gray-900 placeholder-gray-500"
                      placeholder="+44 123 456 7890"
                    />
                  </div>
                </div>

                {/* Organization & Trading Experience */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <input
                      type="text"
                      id="organization"
                      value={formData.organization || ''}
                      onChange={(e) => handleInputChange('organization', e.target.value)}
                      className="peer block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      placeholder="Primary Market / Broker"
                    />
                    <label
                      htmlFor="organization"
                      className="absolute left-4 -top-2.5 bg-white px-1 text-xs font-medium text-slate-500 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-indigo-500"
                    >
                      Primary Market / Broker (Optional)
                    </label>
                  </div>

                  <div className="relative">
                    <select
                      id="tradingExperience"
                      value={formData.tradingExperience || ''}
                      onChange={(e) => handleInputChange('tradingExperience', e.target.value)}
                      className="peer block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all appearance-none"
                    >
                      <option value="" disabled hidden></option>
                      <option value="beginner">Beginner (0-2 years)</option>
                      <option value="intermediate">Intermediate (2-5 years)</option>
                      <option value="advanced">Advanced (5+ years)</option>
                      <option value="professional">Professional / Institutional</option>
                    </select>
                    <label
                      htmlFor="tradingExperience"
                      className="absolute left-4 -top-2.5 bg-white px-1 text-xs font-medium text-slate-500 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-indigo-500"
                    >
                      Trading Experience (Optional)
                    </label>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                  </div>
                </div>

                {/* Inquiries Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Information or Inquiries <span className="text-gray-500 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    value={formData.inquiriesMessage || ''}
                    onChange={(e) => handleInputChange('inquiriesMessage', e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-none text-gray-900 placeholder-gray-500"
                    placeholder="Tell us about your trading style, specific needs, or any questions you have about the platform..."
                  />
                </div>

                {/* Error Message */}
                {submitError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-red-800 text-sm">{submitError}</p>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-indigo-600 to-indigo-900 text-white py-3 px-4 rounded-lg font-semibold hover:from-indigo-700 hover:to-indigo-950 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="w-5 h-5 mr-2 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Joining Waitlist...
                      </>
                    ) : (
                      'Join Waitlist'
                    )}
                  </button>
                </div>

                <p className="text-gray-500 text-xs text-center">
                  * Required field. Providing additional information helps us better understand your needs.
                </p>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
