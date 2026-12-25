/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useEcommerce } from '../context/EcommerceContext';
import { authService } from '../services/authService';
import { Shield, Lock, Mail, ArrowLeft, AlertCircle, Eye, EyeOff } from 'lucide-react';

export const AdminLoginPage: React.FC = () => {
  const { signIn, signOut } = useAuth();
  const { navigateTo, showToast } = useEcommerce();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setError('Please enter both your admin email and password.');
      return;
    }

    setLoading(true);

    try {
      // 1. Authenticate directly against Supabase Auth
      const authResult = await signIn({
        email: cleanEmail,
        password: cleanPassword,
      });

      if (!authResult.user) {
        throw new Error('Authentication did not return an active user session.');
      }

      // 2. Fetch user's role directly from public.profiles
      const profileRecord =
        authResult.profile ?? (await authService.getProfileStrict(authResult.user.id));

      const userRole = String(profileRecord?.role || '').trim().toLowerCase();

      if (userRole !== 'admin') {
        await signOut();
        setError('Access denied: Admin privileges required');
        return;
      }

      showToast('Admin session authenticated successfully! 👑');
      navigateTo('admin');
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFB] py-16 px-4 flex flex-col justify-center items-center">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-pink-100 shadow-xl space-y-6">
        {/* Back Link */}
        <button
          onClick={() => navigateTo('home')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#463C49] hover:text-[#A81F4C] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Giftora Boutique</span>
        </button>

        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-[#251C27] text-amber-400 flex items-center justify-center mx-auto shadow-md">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A111C]">
            Admin Portal Login
          </h1>
          <p className="text-xs text-[#463C49]">
            Secure authentication for Giftora store directors and managers.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1A111C] mb-1">
              Admin Email Address *
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#FAFAFB] border border-pink-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                placeholder="admin@giftora.com"
              />
              <Mail className="w-4 h-4 text-[#463C49] absolute left-3.5 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1A111C] mb-1">
              Secure Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#FAFAFB] border border-pink-200 rounded-xl pl-10 pr-10 py-2.5 text-xs text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                placeholder="••••••••"
              />
              <Lock className="w-4 h-4 text-[#463C49] absolute left-3.5 top-3" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-[#463C49] hover:text-[#1A111C] transition-colors cursor-pointer focus:outline-none"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#251C27] hover:bg-[#3B2C3E] text-white py-3 rounded-2xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <span>Authenticating Admin Session...</span>
            ) : (
              <>
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Sign In to Admin Dashboard</span>
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2">
          <p className="text-[11px] text-[#463C49]">
            Authorized personnel only. All access attempts are logged securely.
          </p>
        </div>
      </div>
    </div>
  );
};
