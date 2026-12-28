import React, { useState, useEffect } from 'react';
import { useEcommerce } from '../context/EcommerceContext';
import { useAuth } from '../hooks/useAuth';
import { formatINR } from '../utils/cart';
import { OptimizedImage } from '../components/OptimizedImage';
import {
  Package,
  MapPin,
  Shield,
  ShoppingBag,
  LogOut,
  LogIn,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

export const AccountPage: React.FC = () => {
  const { userProfile, updateUserProfile, orders, addToCart, navigateTo, showToast } =
    useEcommerce();
  const { user, profile, isAdmin, openAuthModal, signOut, updateProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'addresses'>('orders');
  const [isEditing, setIsEditing] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: profile?.full_name || user?.user_metadata?.full_name || userProfile.name,
    email: profile?.email || user?.email || userProfile.email,
    phone: profile?.phone || user?.user_metadata?.phone || userProfile.phone,
  });

  useEffect(() => {
    setFormData({
      name: profile?.full_name || user?.user_metadata?.full_name || '',
      email: profile?.email || user?.email || '',
      phone: profile?.phone || user?.user_metadata?.phone || '',
    });
  }, [profile, user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);

    if (!user) {
      openAuthModal('login', { redirectTo: 'account' });
      return;
    }

    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.trim();

    if (!cleanName) {
      setProfileError('Please enter your full name.');
      return;
    }
    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 7) {
      setProfileError('Please enter a valid phone number.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const updated = await updateProfile({
        full_name: cleanName,
        phone: cleanPhone,
      });
      updateUserProfile({
        name: updated?.full_name || cleanName,
        phone: updated?.phone || cleanPhone,
      });
      showToast('Profile and phone number saved successfully!');
      setIsEditing(false);
    } catch (err: any) {
      const message = err?.message || 'Failed to save profile changes. Please try again.';
      setProfileError(message);
      showToast(message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleReorder = (item: any) => {
    addToCart(item.product, 1);
  };

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    userProfile.name ||
    (user ? 'Giftora Member' : 'Guest Visitor');
  const displayEmail = profile?.email || user?.email || userProfile.email || 'Not signed in';
  const displayPhone =
    profile?.phone || user?.user_metadata?.phone || userProfile.phone || '';

  return (
    <div className="py-10 lg:py-16 bg-[#FFF9F3] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Guest Auth Banner if not signed in */}
        {!user && (
          <div className="bg-[#FBEBE6] border border-[#F3DDD8] rounded-3xl p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif font-bold text-base text-[#1A111C]">
                Sign in to your Giftora Account
              </h3>
              <p className="text-xs text-[#463C49] mt-0.5">
                Save delivery addresses, earn celebration points, and track live order dispatches.
              </p>
            </div>
            <button
              onClick={() => openAuthModal('login')}
              className="bg-[#A81F4C] hover:bg-[#82143A] text-white text-xs font-semibold px-5 py-2.5 rounded-full flex items-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / Register</span>
            </button>
          </div>
        )}

        {/* Account Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#FFF0F5] border border-pink-200 text-[#A81F4C] flex items-center justify-center font-serif text-2xl font-bold">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A111C]">
                  {displayName}
                </h1>
                {isAdmin && (
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    ADMIN
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#463C49] mt-0.5">
                {displayEmail} {displayPhone && `· ${displayPhone}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                onClick={() => navigateTo('admin')}
                className="flex items-center gap-1.5 bg-[#251C27] hover:bg-[#3B2C3E] text-white px-4 py-2 rounded-2xl text-xs font-semibold transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Admin Console</span>
              </button>
            )}

            <div className="flex items-center gap-2 bg-[#FFF0F5] px-4 py-2 rounded-2xl border border-pink-100 text-xs text-[#A81F4C] font-semibold">
              <Shield className="w-4 h-4" />
              <span>{user ? 'Cloud Authenticated' : 'Guest Account'}</span>
            </div>

            {user && (
              <button
                onClick={() => signOut()}
                className="flex items-center gap-1.5 border border-pink-200 hover:bg-pink-50 text-[#463C49] hover:text-[#A81F4C] px-3.5 py-2 rounded-2xl text-xs font-semibold transition-colors cursor-pointer"
                title="Sign out of account"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex gap-2 mb-8 border-b border-[#EBD3CF] pb-3">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#A81F4C] text-white shadow-xs'
                : 'text-[#1A111C] hover:bg-pink-50'
            }`}
          >
            Order History ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-[#A81F4C] text-white shadow-xs'
                : 'text-[#1A111C] hover:bg-pink-50'
            }`}
          >
            Profile Information
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'addresses'
                ? 'bg-[#A81F4C] text-white shadow-xs'
                : 'text-[#1A111C] hover:bg-pink-50'
            }`}
          >
            Saved Delivery Addresses
          </button>
        </div>

        {/* Tab 1: Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] max-w-md mx-auto">
                <Package className="w-12 h-12 text-[#463C49] mx-auto mb-3" />
                <h3 className="font-serif text-lg font-bold text-[#1A111C]">No orders placed yet</h3>
                <p className="text-xs text-[#463C49] mt-1 mb-6">
                  When you order gifts for your loved ones, you can track their status here.
                </p>
                <button
                  onClick={() => navigateTo('shop')}
                  className="bg-[#A81F4C] text-white text-xs font-semibold px-6 py-2.5 rounded-full"
                >
                  Explore Gifts
                </button>
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#F3DDD8] gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-[#1A111C]">
                          #{ord.id}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                            ord.status === 'Delivered'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                      <span className="text-xs text-[#463C49] mt-0.5 block">
                        Placed on {ord.date} · Delivery Target: {ord.estimatedDelivery}
                      </span>
                    </div>

                    <div className="text-right sm:text-right">
                      <span className="text-xs text-[#463C49] block">Total Amount</span>
                      <span className="font-serif font-bold text-base text-[#1A111C] tabular-nums">
                        {formatINR(ord.totals.total)}
                      </span>
                    </div>
                  </div>

                  {/* Items in order */}
                  <div className="space-y-3">
                    {ord.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-12 h-12 rounded-xl overflow-hidden p-1 flex items-center justify-center shrink-0"
                            style={{ backgroundColor: item.product.pastelBgColor || '#FFF0F5' }}
                          >
                            <OptimizedImage
                              src={item.product.image}
                              alt={item.product.name}
                              width={48}
                              height={48}
                              sizes="48px"
                              className="w-full h-full object-cover rounded-lg"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-[#1A111C]">{item.product.name}</p>
                            <p className="text-[11px] text-[#463C49]">
                              Qty: {item.quantity} · {formatINR(item.price)} each
                              {item.giftWrap && ' · Gift Wrapped'}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleReorder(item)}
                          className="bg-[#FFF0F5] hover:bg-[#A81F4C] text-[#A81F4C] hover:text-white border border-[#F7DDE8] px-3 py-1.5 rounded-xl font-semibold transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Order Again</span>
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Recipient & Address */}
                  <div className="pt-3 border-t border-[#F3DDD8] text-xs text-[#463C49] flex flex-col sm:flex-row justify-between gap-2">
                    <div>
                      <span className="font-medium text-[#1A111C]">Delivering to: </span>
                      <span>
                        {ord.shippingAddress.recipientName || ord.shippingAddress.fullName} (
                        {ord.shippingAddress.city}, {ord.shippingAddress.pincode})
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-[#1A111C]">Payment Method: </span>
                      <span className="uppercase">{ord.paymentMethod}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Profile */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] max-w-xl">
            <h2 className="font-serif text-xl font-bold text-[#1A111C] mb-4">
              Profile Details
            </h2>

            {isEditing ? (
              <form onSubmit={handleProfileSave} className="space-y-4">
                {profileError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{profileError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#1A111C] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full bg-white border border-[#EBD3CF] rounded-xl px-3.5 py-2.5 text-xs text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A111C] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    readOnly
                    disabled
                    className="w-full bg-gray-50 border border-pink-100 rounded-xl px-3.5 py-2.5 text-xs text-[#463C49] cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A111C] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    placeholder="+91 98765 43210"
                    className="w-full bg-white border border-[#EBD3CF] rounded-xl px-3.5 py-2.5 text-xs text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="bg-[#A81F4C] text-white px-5 py-2 rounded-xl text-xs font-semibold hover:bg-[#82143A] cursor-pointer disabled:opacity-60"
                  >
                    {isSavingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileError(null);
                      setIsEditing(false);
                    }}
                    className="border border-pink-200 text-[#1A111C] px-4 py-2 rounded-xl text-xs font-semibold hover:bg-pink-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 text-xs sm:text-sm">
                <div>
                  <span className="text-[#463C49] block">Full Name</span>
                  <strong className="text-[#1A111C]">{displayName}</strong>
                </div>
                <div>
                  <span className="text-[#463C49] block">Email Address</span>
                  <strong className="text-[#1A111C]">{displayEmail}</strong>
                </div>
                <div>
                  <span className="text-[#463C49] block">Phone Number</span>
                  <strong className="text-[#1A111C]">
                    {displayPhone || (
                      <span className="text-[#463C49] font-normal italic">Not added yet</span>
                    )}
                  </strong>
                </div>

                {user ? (
                  <button
                    onClick={() => {
                      setProfileError(null);
                      setIsEditing(true);
                    }}
                    className="mt-4 bg-[#FFF0F5] border border-[#F7DDE8] text-[#A81F4C] px-5 py-2 rounded-xl text-xs font-semibold hover:bg-[#A81F4C] hover:text-white transition-colors cursor-pointer"
                  >
                    {displayPhone ? 'Edit Profile' : 'Add Phone & Edit Profile'}
                  </button>
                ) : (
                  <button
                    onClick={() => openAuthModal('login', { redirectTo: 'account' })}
                    className="mt-4 bg-[#A81F4C] text-white px-5 py-2 rounded-xl text-xs font-semibold hover:bg-[#82143A] transition-colors cursor-pointer"
                  >
                    Sign In to Manage Profile
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Saved Addresses */}
        {activeTab === 'addresses' && (
          <div>
            {userProfile.savedAddresses.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] max-w-md mx-auto">
                <MapPin className="w-10 h-10 text-[#A81F4C] mx-auto mb-3 opacity-80" />
                <h3 className="font-serif text-lg font-bold text-[#1A111C]">
                  No saved addresses yet
                </h3>
                <p className="text-xs text-[#463C49] mt-1 mb-5">
                  Delivery addresses used during checkout will appear here for faster gifting.
                </p>
                <button
                  onClick={() => navigateTo('shop')}
                  className="bg-[#A81F4C] text-white text-xs font-semibold px-6 py-2.5 rounded-full cursor-pointer"
                >
                  Browse Gifts
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {userProfile.savedAddresses.map((addr, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-3xl p-6 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-2 relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#A81F4C] bg-[#FFF0F5] px-2.5 py-1 rounded-full">
                        Primary Address
                      </span>
                      <MapPin className="w-4 h-4 text-[#A81F4C]" />
                    </div>
                    <h3 className="font-serif font-bold text-base text-[#1A111C] pt-1">
                      {addr.fullName}
                    </h3>
                    <p className="text-xs text-[#463C49] leading-relaxed">
                      {addr.addressLine1}, {addr.addressLine2 ? `${addr.addressLine2}, ` : ''}
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-xs text-[#463C49]">Phone: {addr.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
