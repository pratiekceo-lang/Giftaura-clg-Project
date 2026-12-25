/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useEcommerce } from '../context/EcommerceContext';
import { X, Mail, Lock, User, Phone, Sparkles, AlertCircle, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authModalMode,
    postAuthRedirect,
    openAuthModal,
    closeAuthModal,
    clearPostAuthRedirect,
    signIn,
    signUp,
    resetPassword,
  } = useAuth();
  const { navigateTo, showToast } = useEcommerce();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handlePostAuthNavigation = () => {
    if (postAuthRedirect) {
      const target = postAuthRedirect;
      clearPostAuthRedirect();
      navigateTo(target);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (authModalMode === 'login') {
        await signIn({ email, password });
        showToast('Welcome back to Giftora! 💕');
        closeAuthModal();
        handlePostAuthNavigation();
      } else if (authModalMode === 'register') {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }
        if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
          throw new Error('Please enter a valid phone number.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters');
        }

        const result = await signUp({
          email,
          password,
          fullName: fullName.trim(),
          phone: phone.trim(),
        });

        if (result.needsEmailConfirmation) {
          setConfirmationEmail(email.trim());
          showToast('Account created! Please check your email to confirm.');
        } else {
          showToast('Account created successfully! Welcome to Giftora.');
          closeAuthModal();
          handlePostAuthNavigation();
        }
      } else if (authModalMode === 'forgot') {
        await resetPassword(email);
        setResetSent(true);
        showToast('Password reset link sent to your email.');
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={closeAuthModal}
      />

      {/* Modal Card */}
      <div className="relative bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-pink-100 z-10 animate-in zoom-in-95 duration-200 p-6 sm:p-8">
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-pink-50 hover:bg-pink-100 text-[#463C49] hover:text-[#1A111C] flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close auth dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] text-[#A81F4C] flex items-center justify-center mx-auto mb-3 shadow-xs">
            <Sparkles className="w-6 h-6 text-[#A81F4C]" />
          </div>

          <h2 className="font-serif text-2xl font-bold text-[#1A111C]">
            {authModalMode === 'login' && 'Sign in to Giftora'}
            {authModalMode === 'register' && 'Create Your Account'}
            {authModalMode === 'forgot' && 'Reset Your Password'}
          </h2>

          <p className="text-xs text-[#463C49] mt-1">
            {authModalMode === 'login' && 'Access your saved wishlist, cart, and secure checkout.'}
            {authModalMode === 'register' && 'Join our gifting community for exclusive perks and 10% off.'}
            {authModalMode === 'forgot' && 'Enter your email address to receive recovery instructions.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {confirmationEmail ? (
          <div className="bg-[#FFF0F5] border border-pink-200 p-5 rounded-2xl text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-[#A81F4C] mx-auto" />
            <h3 className="font-serif text-base font-bold text-[#1A111C]">
              Confirm Your Email
            </h3>
            <p className="text-xs text-[#463C49] leading-relaxed">
              We&apos;ve sent a confirmation link to <strong className="text-[#1A111C]">{confirmationEmail}</strong>. Please verify your email and sign in to continue.
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmationEmail(null);
                openAuthModal('login');
              }}
              className="w-full bg-[#A81F4C] hover:bg-[#82143A] text-white py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer"
            >
              Proceed to Sign In
            </button>
          </div>
        ) : resetSent ? (
          <div className="bg-[#FFF0F5] border border-pink-200 p-4 rounded-2xl text-center space-y-2">
            <p className="text-xs font-semibold text-[#832244]">
              Password reset link sent! Check your inbox to set a new password.
            </p>
            <button
              type="button"
              onClick={() => {
                setResetSent(false);
                openAuthModal('login');
              }}
              className="text-xs text-[#A81F4C] underline font-bold cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {authModalMode === 'register' && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-[#1A111C] mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Maya Roy"
                      className="w-full bg-[#FAFAFB] border border-pink-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                    />
                    <User className="w-3.5 h-3.5 text-[#463C49] absolute left-3 top-2.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#1A111C] mb-1">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-[#FAFAFB] border border-pink-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                    />
                    <Phone className="w-3.5 h-3.5 text-[#463C49] absolute left-3 top-2.5" />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-[#1A111C] mb-1">
                Email Address *
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full bg-[#FAFAFB] border border-pink-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                />
                <Mail className="w-3.5 h-3.5 text-[#463C49] absolute left-3 top-2.5" />
              </div>
            </div>

            {authModalMode !== 'forgot' && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-semibold text-[#1A111C]">
                    Password *
                  </label>
                  {authModalMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        openAuthModal('forgot');
                      }}
                      className="text-[10px] text-[#A81F4C] hover:underline cursor-pointer"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#FAFAFB] border border-pink-200 rounded-xl pl-9 pr-9 py-2 text-xs text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                  />
                  <Lock className="w-3.5 h-3.5 text-[#463C49] absolute left-3 top-2.5" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-[#463C49] hover:text-[#1A111C] transition-colors cursor-pointer focus:outline-none"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            )}

            {authModalMode === 'register' && (
              <div>
                <label className="block text-[11px] font-semibold text-[#1A111C] mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#FAFAFB] border border-pink-200 rounded-xl pl-9 pr-9 py-2 text-xs text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                  />
                  <Lock className="w-3.5 h-3.5 text-[#463C49] absolute left-3 top-2.5" />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-2.5 text-[#463C49] hover:text-[#1A111C] transition-colors cursor-pointer focus:outline-none"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#A81F4C] hover:bg-[#82143A] text-white py-3 rounded-full text-xs font-semibold shadow-md transition-all cursor-pointer disabled:opacity-60 mt-2"
            >
              {loading
                ? 'Processing...'
                : authModalMode === 'login'
                ? 'Sign In'
                : authModalMode === 'register'
                ? 'Create Account'
                : 'Send Reset Link'}
            </button>
          </form>
        )}

        {/* Mode Toggle Footer */}
        <div className="mt-5 pt-4 border-t border-pink-100 text-center text-xs text-[#463C49]">
          {authModalMode === 'login' ? (
            <p>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setConfirmationEmail(null);
                  openAuthModal('register');
                }}
                className="text-[#A81F4C] font-semibold hover:underline cursor-pointer"
              >
                Sign up now
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setConfirmationEmail(null);
                  openAuthModal('login');
                }}
                className="text-[#A81F4C] font-semibold hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
