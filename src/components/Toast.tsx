import React from 'react';
import { useEcommerce } from '../context/EcommerceContext';
import { Sparkles } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast } = useEcommerce();

  if (!toast) return null;

  return (
    <div className="fixed bottom-24 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300 pointer-events-none">
      <div className="bg-[#1A111C] text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-pink-900/40 text-xs sm:text-sm font-medium max-w-sm ml-auto">
        <div className="w-6 h-6 rounded-full bg-[#A81F4C] flex items-center justify-center shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
        <span>{toast}</span>
      </div>
    </div>
  );
};
