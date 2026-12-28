import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useEcommerce } from '../context/EcommerceContext';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { orderService } from '../services/orderService';
import { couponService } from '../services/couponService';
import { Product, CategoryId } from '../types/ecommerce';
import { formatINR } from '../utils/cart';
import { OptimizedImage } from '../components/OptimizedImage';
import {
  compressAndResizeImage,
  uploadProductImage,
  deleteProductImageByUrl,
  CompressedImageResult,
} from '../utils/imageUpload';
import {
  Shield,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Tag,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  TrendingUp,
  ArrowLeft,
  X,
  Search,
  Upload,
  Image as ImageIcon,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

interface ProductFormState {
  title: string;
  category: CategoryId | string;
  price: string;
  stock: string;
  description: string;
  image_url: string;
  is_bestseller: boolean;
}

const INITIAL_FORM: ProductFormState = {
  title: '',
  category: 'cakes',
  price: '899',
  stock: '25',
  description: '',
  image_url: '',
  is_bestseller: false,
};

export const AdminPage: React.FC = () => {
  const { user, profile, isAdmin, isLoading: authLoading, signOut } = useAuth();
  const { navigateTo, showToast, refreshProducts } = useEcommerce();

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'categories' | 'orders' | 'coupons'>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState('');

  // Add / Edit product modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formState, setFormState] = useState<ProductFormState>(INITIAL_FORM);
  const [compressedImage, setCompressedImage] = useState<CompressedImageResult | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>('');
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Inline delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const revokePreviewUrl = (url: string) => {
    if (url && url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    return () => {
      revokePreviewUrl(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  const loadData = async () => {
    setLoading(true);
    setCatalogError(null);

    const [pRes, oRes, cRes, coupRes] = await Promise.allSettled([
      productService.getProducts(),
      orderService.getAllOrders(),
      categoryService.getCategories(),
      couponService.getAllCoupons(),
    ]);

    if (pRes.status === 'fulfilled') {
      setProducts(pRes.value);
    } else {
      setCatalogError(pRes.reason?.message || 'Failed to load products from Supabase.');
    }

    setOrders(oRes.status === 'fulfilled' ? oRes.value : []);
    setCategories(cRes.status === 'fulfilled' ? cRes.value : []);
    setCoupons(coupRes.status === 'fulfilled' ? coupRes.value : []);
    setLoading(false);
  };

  useEffect(() => {
    if (authLoading) return;

    if (!user || !isAdmin) {
      setLoading(false);
      if (user && !isAdmin) {
        showToast('Access denied: Admin privileges required');
      }
      navigateTo('admin-login');
      return;
    }

    loadData();
  }, [authLoading, user, isAdmin]);

  // Compute analytics
  const totalRevenue = orders.reduce((sum, ord) => sum + Number(ord.total_amount || 0), 0);
  const pendingOrders = orders.filter(
    (o) => o.order_status === 'pending' || o.order_status === 'confirmed'
  ).length;
  const lowStockCount = products.filter((p) => (p.stock ?? 0) <= 10 || !p.inStock).length;

  const filteredAdminProducts = products.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  const openAddModal = () => {
    revokePreviewUrl(imagePreviewUrl);
    setEditingProduct(null);
    setFormState(INITIAL_FORM);
    setCompressedImage(null);
    setImagePreviewUrl('');
    setModalError(null);
    setIsProductModalOpen(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openEditModal = (product: Product) => {
    revokePreviewUrl(imagePreviewUrl);
    setEditingProduct(product);
    setFormState({
      title: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock ?? 0),
      description: product.description,
      image_url: product.image,
      is_bestseller: product.badge === 'Bestseller',
    });
    setCompressedImage(null);
    setImagePreviewUrl(product.image);
    setModalError(null);
    setIsProductModalOpen(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const closeProductModal = () => {
    if (isSavingProduct) return;
    revokePreviewUrl(imagePreviewUrl);
    setIsProductModalOpen(false);
    setEditingProduct(null);
    setCompressedImage(null);
    setImagePreviewUrl('');
    setModalError(null);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setModalError(null);
    setIsCompressing(true);

    try {
      const result = await compressAndResizeImage(file, 1600, 0.82);
      revokePreviewUrl(imagePreviewUrl);
      const nextPreviewUrl = URL.createObjectURL(result.blob);
      setCompressedImage(result);
      setImagePreviewUrl(nextPreviewUrl);
    } catch (err: any) {
      setModalError(err?.message || 'Failed to process selected image.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const trimmedTitle = formState.title.trim();
    const trimmedDesc = formState.description.trim();
    const parsedPrice = Number(formState.price);
    const parsedStock = Math.max(0, Math.floor(Number(formState.stock)));

    if (!trimmedTitle) {
      setModalError('Please enter a product name.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setModalError('Please enter a valid price greater than 0.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setModalError('Please enter a valid stock quantity (0 or greater).');
      return;
    }
    if (!trimmedDesc) {
      setModalError('Please enter a product description.');
      return;
    }
    if (!editingProduct && !compressedImage && !formState.image_url) {
      setModalError('Please upload a product image before publishing.');
      return;
    }

    setIsSavingProduct(true);
    try {
      let finalImageUrl = formState.image_url;
      const previousImageUrl = editingProduct?.image || '';

      if (compressedImage) {
        const uploaded = await uploadProductImage(compressedImage);
        finalImageUrl = uploaded.publicUrl;
      }

      if (!finalImageUrl) {
        throw new Error('Product image URL is required.');
      }

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, {
          title: trimmedTitle,
          category: formState.category,
          price: parsedPrice,
          description: trimmedDesc,
          image_url: finalImageUrl,
          is_bestseller: formState.is_bestseller,
          stock: parsedStock,
        });

        if (compressedImage && previousImageUrl && previousImageUrl !== finalImageUrl) {
          await deleteProductImageByUrl(previousImageUrl);
        }

        showToast(`Updated "${trimmedTitle}" in catalog!`);
      } else {
        await productService.createProduct({
          title: trimmedTitle,
          category: formState.category,
          price: parsedPrice,
          description: trimmedDesc,
          image_url: finalImageUrl,
          is_bestseller: formState.is_bestseller,
          stock: parsedStock,
        });

        showToast(`Published "${trimmedTitle}" to Giftora storefront!`);
      }

      revokePreviewUrl(imagePreviewUrl);
      setIsProductModalOpen(false);
      setEditingProduct(null);
      setCompressedImage(null);
      setImagePreviewUrl('');

      await Promise.all([loadData(), refreshProducts()]);
    } catch (err: any) {
      setModalError(err?.message || 'Failed to save product to Supabase.');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleConfirmDeleteProduct = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setCatalogError(null);
    try {
      await productService.deleteProduct(deleteTarget.id);
      await deleteProductImageByUrl(deleteTarget.image);
      showToast(`Deleted "${deleteTarget.name}" from store.`);
      setDeleteTarget(null);
      await Promise.all([loadData(), refreshProducts()]);
    } catch (err: any) {
      setCatalogError(err?.message || `Failed to delete "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: any) => {
    try {
      await orderService.updateOrderStatus(orderId, status);
      showToast(`Order status updated to ${status}`);
      loadData();
    } catch (err: any) {
      showToast(err?.message || 'Failed to update order status.');
    }
  };

  const handleToggleBestseller = async (product: Product) => {
    setCatalogError(null);
    try {
      const nextBestseller = product.badge !== 'Bestseller';
      await productService.updateProduct(product.id, {
        is_bestseller: nextBestseller,
      });
      showToast(`Updated bestseller status for ${product.name}`);
      await Promise.all([loadData(), refreshProducts()]);
    } catch (err: any) {
      setCatalogError(err?.message || `Failed to update bestseller status for "${product.name}".`);
    }
  };

  if (authLoading) {
    return (
      <div className="py-24 bg-[#FAFAFB] min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#251C27] text-amber-400 flex items-center justify-center mx-auto animate-pulse">
            <Shield className="w-6 h-6" />
          </div>
          <p className="text-xs font-semibold text-[#463C49]">
            Verifying administrator session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 lg:py-16 bg-[#FAFAFB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateTo('home')}
                className="text-xs text-[#463C49] hover:text-[#A81F4C] flex items-center gap-1 font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Storefront</span>
              </button>
              <span className="text-xs text-[#463C49]">/</span>
              <span className="text-xs font-semibold text-[#A81F4C] uppercase tracking-wider">
                Management Portal
              </span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-[#1A111C] mt-1 flex flex-wrap items-center gap-2.5">
              <span>Giftora Admin Console</span>
              <span className="text-xs font-sans font-bold bg-[#1A111C] text-pink-200 px-3 py-1 rounded-full">
                Supabase Connected
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {user && isAdmin ? (
              <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-pink-100 shadow-xs">
                <div className="w-9 h-9 rounded-full bg-[#251C27] text-amber-400 flex items-center justify-center font-bold text-xs">
                  {(profile?.full_name || user.email || 'A').charAt(0).toUpperCase()}
                </div>
                <div className="text-left text-xs">
                  <p className="font-bold text-[#1A111C]">{profile?.full_name || 'Store Director'}</p>
                  <p className="text-[10px] text-[#463C49]">{user.email}</p>
                </div>
                <button
                  onClick={async () => {
                    await signOut();
                    showToast('Admin session terminated.');
                    navigateTo('admin-login');
                  }}
                  className="ml-2 bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer text-xs"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigateTo('admin-login')}
                className="bg-[#251C27] hover:bg-black text-white px-6 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer"
              >
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Go to Admin Login</span>
              </button>
            )}
          </div>
        </div>

        {(!user || !isAdmin) && (
          <div className="bg-white rounded-3xl p-12 text-center border border-pink-100 max-w-lg mx-auto shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
              <Shield className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#1A111C]">
              Restricted Area: Admin Access Required
            </h2>
            <p className="text-xs text-[#463C49] leading-relaxed">
              You must be logged into a valid Supabase administrator account to access the Giftora management dashboard.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigateTo('admin-login')}
                className="bg-[#251C27] text-white text-xs font-bold px-6 py-3 rounded-2xl hover:bg-black transition-colors cursor-pointer"
              >
                Proceed to Admin Login
              </button>
              <button
                onClick={() => navigateTo('home')}
                className="border border-pink-200 text-[#1A111C] text-xs font-semibold px-6 py-3 rounded-2xl hover:bg-pink-50 transition-colors cursor-pointer"
              >
                Return to Storefront
              </button>
            </div>
          </div>
        )}

        {user && isAdmin && (
          <>
            {/* Tab Controls */}
            <div className="flex items-center gap-2 border-b border-pink-100 pb-3 overflow-x-auto scrollbar-none">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'overview' ? 'bg-[#A81F4C] text-white shadow-xs' : 'text-[#1A111C] hover:bg-pink-50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Store Overview</span>
              </button>

              <button
                onClick={() => setActiveTab('products')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'products' ? 'bg-[#A81F4C] text-white shadow-xs' : 'text-[#1A111C] hover:bg-pink-50'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Products ({products.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('orders')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'orders' ? 'bg-[#A81F4C] text-white shadow-xs' : 'text-[#1A111C] hover:bg-pink-50'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Orders ({orders.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('categories')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'categories' ? 'bg-[#A81F4C] text-white shadow-xs' : 'text-[#1A111C] hover:bg-pink-50'
                }`}
              >
                <Tag className="w-4 h-4" />
                <span>Categories ({categories.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('coupons')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'coupons' ? 'bg-[#A81F4C] text-white shadow-xs' : 'text-[#1A111C] hover:bg-pink-50'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Coupons &amp; Offers</span>
              </button>
            </div>

            {catalogError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{catalogError}</span>
                </div>
                <button
                  onClick={loadData}
                  className="inline-flex items-center gap-1 bg-white border border-red-200 px-3 py-1.5 rounded-xl font-semibold hover:bg-red-100 cursor-pointer shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* KPI Cards Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm space-y-1">
                    <span className="text-xs font-semibold text-[#463C49] uppercase tracking-wider">
                      Total Orders
                    </span>
                    <p className="font-serif text-3xl font-bold text-[#1A111C] tabular-nums">
                      {orders.length}
                    </p>
                    <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 pt-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Real-time Supabase sync</span>
                    </span>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm space-y-1">
                    <span className="text-xs font-semibold text-[#463C49] uppercase tracking-wider">
                      Revenue (INR)
                    </span>
                    <p className="font-serif text-3xl font-bold text-[#A81F4C] tabular-nums">
                      {formatINR(totalRevenue)}
                    </p>
                    <span className="text-[11px] text-[#463C49]">Across completed &amp; confirmed checkouts</span>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm space-y-1">
                    <span className="text-xs font-semibold text-[#463C49] uppercase tracking-wider">
                      Pending Orders
                    </span>
                    <p className="font-serif text-3xl font-bold text-amber-600 tabular-nums">
                      {pendingOrders}
                    </p>
                    <span className="text-[11px] text-[#463C49]">Awaiting fulfillment &amp; dispatch</span>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm space-y-1">
                    <span className="text-xs font-semibold text-[#463C49] uppercase tracking-wider">
                      Live Products
                    </span>
                    <p className="font-serif text-3xl font-bold text-[#1A111C] tabular-nums">
                      {products.length}
                    </p>
                    <span className="text-[11px] text-[#463C49]">
                      {lowStockCount > 0 ? `${lowStockCount} low or out of stock` : 'All stock healthy'}
                    </span>
                  </div>
                </div>

                {/* Recent Orders quick table */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-pink-100 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg font-bold text-[#1A111C]">
                      Latest Customer Orders
                    </h3>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-[#A81F4C] hover:underline cursor-pointer"
                    >
                      View All Orders →
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <p className="text-xs text-[#463C49] py-6 text-center">
                      No customer orders recorded yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-[#1A111C]">
                        <thead>
                          <tr className="border-b border-pink-100 text-[#463C49] uppercase tracking-wider text-[10px]">
                            <th className="pb-3 font-semibold">Order #</th>
                            <th className="pb-3 font-semibold">Customer</th>
                            <th className="pb-3 font-semibold">Date</th>
                            <th className="pb-3 font-semibold">Amount</th>
                            <th className="pb-3 font-semibold">Payment</th>
                            <th className="pb-3 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-pink-50">
                          {orders.slice(0, 5).map((ord) => (
                            <tr key={ord.id} className="hover:bg-pink-50/40">
                              <td className="py-3 font-mono font-bold text-[#A81F4C]">{ord.order_number}</td>
                              <td className="py-3 font-semibold">{ord.customer_name}</td>
                              <td className="py-3 text-[#463C49]">
                                {new Date(ord.created_at).toLocaleDateString('en-GB')}
                              </td>
                              <td className="py-3 font-serif font-bold tabular-nums">
                                {formatINR(ord.total_amount)}
                              </td>
                              <td className="py-3">
                                <span className="bg-pink-50 text-[#832244] px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                                  {ord.payment_method} · {ord.payment_status}
                                </span>
                              </td>
                              <td className="py-3">
                                <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                                  {ord.order_status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: PRODUCTS */}
            {activeTab === 'products' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-pink-100 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#1A111C]">
                      Product Catalog Management
                    </h3>
                    <p className="text-xs text-[#463C49]">
                      Create, edit, delete, upload WebP product images, and manage live stock on Supabase.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#463C49] absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search products..."
                        aria-label="Search admin products"
                        className="bg-[#FAFAFB] border border-pink-200 rounded-full pl-8 pr-3.5 py-2 text-xs text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                      />
                    </div>

                    <button
                      onClick={openAddModal}
                      className="inline-flex items-center gap-1.5 bg-[#A81F4C] hover:bg-[#82143A] text-white px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Product</span>
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div className="py-10 text-center text-xs text-[#463C49]">
                    Loading live products from Supabase...
                  </div>
                ) : filteredAdminProducts.length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-pink-200 rounded-2xl space-y-3">
                    <Package className="w-8 h-8 text-[#A81F4C] mx-auto" />
                    <p className="font-serif text-lg font-bold text-[#1A111C]">
                      {products.length === 0 ? 'No products in Supabase yet' : 'No matching products'}
                    </p>
                    <p className="text-xs text-[#463C49]">
                      {products.length === 0
                        ? 'Click "Add New Product" to publish your first gift to the storefront.'
                        : 'Try clearing your search filter.'}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-[#1A111C]">
                      <thead>
                        <tr className="border-b border-pink-100 text-[#463C49] uppercase tracking-wider text-[10px]">
                          <th className="pb-3 font-semibold">Image</th>
                          <th className="pb-3 font-semibold">Product Name</th>
                          <th className="pb-3 font-semibold">Category</th>
                          <th className="pb-3 font-semibold">Price (INR)</th>
                          <th className="pb-3 font-semibold">Bestseller</th>
                          <th className="pb-3 font-semibold">Stock</th>
                          <th className="pb-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-pink-50">
                        {filteredAdminProducts.map((p) => (
                          <tr key={p.id} className="hover:bg-pink-50/40">
                            <td className="py-3">
                              {p.image ? (
                                <OptimizedImage
                                  src={p.image}
                                  alt={p.name}
                                  width={44}
                                  height={44}
                                  sizes="44px"
                                  className="w-11 h-11 object-cover rounded-xl border border-pink-100 bg-pink-50"
                                />
                              ) : (
                                <div className="w-11 h-11 rounded-xl border border-pink-100 bg-pink-50 flex items-center justify-center text-[#A81F4C]">
                                  <ImageIcon className="w-4 h-4" />
                                </div>
                              )}
                            </td>
                            <td className="py-3 font-semibold max-w-[220px]">
                              <p className="truncate">{p.name}</p>
                            </td>
                            <td className="py-3 text-[#463C49] uppercase text-[10px] font-bold">
                              {p.categoryLabel}
                            </td>
                            <td className="py-3 font-serif font-bold tabular-nums">
                              {formatINR(p.price)}
                            </td>
                            <td className="py-3">
                              <button
                                onClick={() => handleToggleBestseller(p)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                                  p.badge === 'Bestseller'
                                    ? 'bg-[#FFF0F5] text-[#A81F4C] border border-pink-200'
                                    : 'bg-gray-100 text-[#463C49]'
                                }`}
                              >
                                {p.badge === 'Bestseller' ? '★ Bestseller' : 'Standard'}
                              </button>
                            </td>
                            <td className="py-3 font-mono font-medium">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  (p.stock ?? 0) > 0
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-red-50 text-red-700'
                                }`}
                              >
                                {p.stock ?? 0} {(p.stock ?? 0) > 0 ? 'in stock' : 'out'}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => openEditModal(p)}
                                  aria-label={`Edit ${p.name}`}
                                  title="Edit Product"
                                  className="text-[#463C49] hover:text-[#A81F4C] p-1.5 rounded-lg hover:bg-pink-50 transition-colors cursor-pointer"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setDeleteTarget(p)}
                                  aria-label={`Delete ${p.name}`}
                                  title="Delete Product"
                                  className="text-[#463C49] hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: ORDERS */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-pink-100 shadow-sm space-y-6">
                <h3 className="font-serif text-xl font-bold text-[#1A111C]">
                  Customer Orders &amp; Fulfillment
                </h3>

                {orders.length === 0 ? (
                  <p className="text-xs text-[#463C49] py-8 text-center">
                    No customer orders placed yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-5 rounded-2xl border border-pink-100 hover:border-pink-200 transition-colors bg-[#FAFAFB] space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-pink-100/60">
                          <div>
                            <span className="font-mono font-bold text-sm text-[#A81F4C]">
                              {ord.order_number}
                            </span>
                            <p className="text-xs text-[#463C49] mt-0.5">
                              Customer: <strong className="text-[#1A111C]">{ord.customer_name}</strong> ({ord.email} · {ord.phone})
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <select
                              value={ord.order_status}
                              onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                              className="bg-white border border-pink-200 rounded-xl px-3 py-1 text-xs font-semibold text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>

                            <span className="font-serif font-bold text-base text-[#1A111C] tabular-nums">
                              {formatINR(ord.total_amount)}
                            </span>
                          </div>
                        </div>

                        {ord.shipping_address && (
                          <p className="text-xs text-[#463C49]">
                            Shipping: {ord.shipping_address.addressLine1}, {ord.shipping_address.city} - {ord.shipping_address.pincode}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: CATEGORIES */}
            {activeTab === 'categories' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-pink-100 shadow-sm space-y-6">
                <h3 className="font-serif text-xl font-bold text-[#1A111C]">
                  Store Categories
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl border border-pink-100 bg-[#FFF0F5]/30 flex items-center gap-3"
                    >
                      <OptimizedImage
                        src={c.image}
                        alt={c.name}
                        width={56}
                        height={56}
                        sizes="56px"
                        className="w-14 h-14 rounded-xl object-cover border border-pink-200 bg-white"
                      />
                      <div>
                        <h4 className="font-bold text-sm text-[#1A111C]">{c.name}</h4>
                        <p className="text-xs text-[#463C49]">{c.subtext}</p>
                        <span className="text-[10px] text-emerald-700 font-bold uppercase mt-1 block">Active</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: COUPONS */}
            {activeTab === 'coupons' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-pink-100 shadow-sm space-y-6">
                <h3 className="font-serif text-xl font-bold text-[#1A111C]">
                  Promotional Coupons ({coupons.length || 3})
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-[#FFF0F5] border border-pink-200 rounded-2xl p-5 space-y-2">
                    <span className="font-mono text-base font-bold text-[#A81F4C]">GIFTORA10</span>
                    <p className="text-xs text-[#1A111C]">10% off on all orders</p>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block">
                      ACTIVE · UNLIMITED
                    </span>
                  </div>

                  <div className="bg-[#F9E5D4] border border-orange-200 rounded-2xl p-5 space-y-2">
                    <span className="font-mono text-base font-bold text-[#A24419]">SWEET20</span>
                    <p className="text-xs text-[#1A111C]">20% off on orders above ₹1,200</p>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block">
                      ACTIVE · MIN ₹1,200
                    </span>
                  </div>

                  <div className="bg-[#F0E5F5] border border-purple-200 rounded-2xl p-5 space-y-2">
                    <span className="font-mono text-base font-bold text-[#6B21A8]">MAGIC50</span>
                    <p className="text-xs text-[#1A111C]">Flat ₹150 off on orders above ₹800</p>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block">
                      ACTIVE · MIN ₹800
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Modal: Add / Edit Product */}
            {isProductModalOpen && (
              <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
                <div className="fixed inset-0 bg-black/45" onClick={closeProductModal} />
                <div className="relative bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-pink-100 shadow-2xl z-10 space-y-4 my-8">
                  <div className="flex items-center justify-between pb-3 border-b border-pink-100">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-[#1A111C]">
                        {editingProduct ? 'Edit Gift Product' : 'Add New Gift Product'}
                      </h3>
                      <p className="text-[11px] text-[#463C49]">
                        Images are resized to max 1600px and compressed to WebP before upload.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={closeProductModal}
                      aria-label="Close product modal"
                      className="text-[#463C49] hover:text-[#1A111C] p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {modalError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{modalError}</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                    <div>
                      <label htmlFor="admin-product-title" className="font-semibold block mb-1 text-[#1A111C]">
                        Product Name *
                      </label>
                      <input
                        id="admin-product-title"
                        type="text"
                        required
                        value={formState.title}
                        onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                        placeholder="e.g. Royal Strawberry Glaze Cake"
                        className="w-full border border-pink-200 rounded-xl px-3.5 py-2.5 text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="admin-product-category" className="font-semibold block mb-1 text-[#1A111C]">
                          Category *
                        </label>
                        <select
                          id="admin-product-category"
                          value={formState.category}
                          onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                          className="w-full border border-pink-200 rounded-xl px-3 py-2.5 text-[#1A111C] bg-white focus:outline-none focus:border-[#A81F4C]"
                        >
                          <option value="cakes">Cakes</option>
                          <option value="chocolates">Chocolates</option>
                          <option value="teddy-bears">Teddy Bears</option>
                          <option value="live-plants">Live Plants</option>
                          <option value="bouquets">Bouquets</option>
                          <option value="personalized-gifts">Personalized Gifts</option>
                          <option value="hampers">Hampers</option>
                          <option value="birthday-gifts">Birthday Gifts</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="admin-product-price" className="font-semibold block mb-1 text-[#1A111C]">
                          Price (INR) *
                        </label>
                        <input
                          id="admin-product-price"
                          type="number"
                          required
                          min="1"
                          step="1"
                          value={formState.price}
                          onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                          className="w-full border border-pink-200 rounded-xl px-3.5 py-2.5 text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                        />
                      </div>

                      <div>
                        <label htmlFor="admin-product-stock" className="font-semibold block mb-1 text-[#1A111C]">
                          Stock Quantity *
                        </label>
                        <input
                          id="admin-product-stock"
                          type="number"
                          required
                          min="0"
                          step="1"
                          value={formState.stock}
                          onChange={(e) => setFormState({ ...formState, stock: e.target.value })}
                          className="w-full border border-pink-200 rounded-xl px-3.5 py-2.5 text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="admin-product-description" className="font-semibold block mb-1 text-[#1A111C]">
                        Description *
                      </label>
                      <textarea
                        id="admin-product-description"
                        rows={3}
                        required
                        value={formState.description}
                        onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                        placeholder="Artisanal description of this gift..."
                        className="w-full border border-pink-200 rounded-xl px-3.5 py-2.5 text-[#1A111C] focus:outline-none focus:border-[#A81F4C]"
                      />
                    </div>

                    {/* Product Image Upload + Preview */}
                    <div className="space-y-2">
                      <label htmlFor="admin-product-image" className="font-semibold block text-[#1A111C]">
                        {editingProduct ? 'Replace Product Image' : 'Product Image Upload *'}
                      </label>

                      <div className="border-2 border-dashed border-pink-200 rounded-2xl p-4 bg-[#FFF0F5]/30 flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-24 h-24 rounded-xl border border-pink-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                          {imagePreviewUrl ? (
                            <img
                              src={imagePreviewUrl}
                              alt="Product preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-7 h-7 text-pink-300" />
                          )}
                        </div>

                        <div className="flex-1 space-y-2 text-center sm:text-left">
                          <input
                            ref={fileInputRef}
                            id="admin-product-image"
                            type="file"
                            accept="image/*"
                            onChange={handleImageFileChange}
                            className="sr-only"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isCompressing || isSavingProduct}
                            className="inline-flex items-center gap-1.5 bg-white hover:bg-pink-50 border border-pink-200 text-[#A81F4C] font-semibold px-4 py-2 rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {isCompressing
                                ? 'Optimizing image...'
                                : editingProduct
                                  ? 'Replace Product Image'
                                  : imagePreviewUrl
                                    ? 'Choose Different Image'
                                    : 'Upload Product Image'}
                            </span>
                          </button>

                          {isCompressing ? (
                            <p className="text-[11px] text-[#A81F4C] font-medium">
                              Optimizing image to WebP...
                            </p>
                          ) : compressedImage ? (
                            <p className="text-[11px] text-emerald-700 font-medium">
                              Optimized ({compressedImage.width}×{compressedImage.height}px ·{' '}
                              {compressedImage.extension.toUpperCase()}):{' '}
                              {Math.max(1, Math.round(compressedImage.originalSize / 1024))} KB →{' '}
                              {Math.max(1, Math.round(compressedImage.compressedSize / 1024))} KB
                              {compressedImage.originalSize > 0 &&
                                ` (${Math.max(
                                  0,
                                  Math.round(
                                    (1 - compressedImage.compressedSize / compressedImage.originalSize) *
                                      100
                                  )
                                )}% smaller)`}
                            </p>
                          ) : (
                            <p className="text-[11px] text-[#463C49]">
                              PNG, JPG, or WebP. Auto-resized up to 1600px and converted to WebP.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 pt-1">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={formState.is_bestseller}
                          onChange={(e) =>
                            setFormState({ ...formState, is_bestseller: e.target.checked })
                          }
                          className="accent-[#A81F4C] w-4 h-4"
                        />
                        <span className="font-semibold text-[#1A111C]">Highlight as Bestseller</span>
                      </label>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={closeProductModal}
                        disabled={isSavingProduct}
                        className="px-5 py-3 rounded-full border border-pink-200 text-[#1A111C] font-semibold hover:bg-pink-50 cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingProduct || isCompressing}
                        className="flex-1 bg-[#A81F4C] hover:bg-[#82143A] disabled:opacity-60 text-white py-3 rounded-full font-semibold shadow-md cursor-pointer"
                      >
                        {isSavingProduct
                          ? compressedImage
                            ? 'Uploading Image & Saving...'
                            : 'Saving Product...'
                          : editingProduct
                            ? 'Save Product Changes'
                            : 'Publish Product'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Modal: Delete Confirmation */}
            {deleteTarget && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div
                  className="fixed inset-0 bg-black/45"
                  onClick={() => !isDeleting && setDeleteTarget(null)}
                />
                <div className="relative bg-white rounded-3xl max-w-md w-full p-6 border border-pink-100 shadow-2xl z-10 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                      <Trash2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-bold text-[#1A111C]">
                        Delete Product
                      </h3>
                      <p className="text-xs text-[#463C49]">
                        Are you sure you want to remove &ldquo;{deleteTarget.name}&rdquo;?
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[#463C49]">
                    This permanently removes the product from Supabase and the Giftora storefront.
                  </p>
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(null)}
                      disabled={isDeleting}
                      className="px-4 py-2 rounded-xl border border-pink-200 text-xs font-semibold text-[#1A111C] hover:bg-pink-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmDeleteProduct}
                      disabled={isDeleting}
                      className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                    >
                      {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
