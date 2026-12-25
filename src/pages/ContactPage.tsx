import React, { useState } from 'react';
import { useEcommerce } from '../context/EcommerceContext';
import {
  Mail,
  Phone,
  Clock,
  MapPin,
  Send,
  HelpCircle,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';

interface FAQ {
  q: string;
  a: string;
}

const FAQS: FAQ[] = [
  {
    q: 'How does scheduled or same-day delivery work?',
    a: 'We offer same-day delivery on all orders placed before 2:00 PM in metro cities (Bengaluru, Mumbai, Delhi-NCR, Pune, Hyderabad, Chennai). You can also choose your desired delivery date during checkout up to 30 days in advance.',
  },
  {
    q: 'Can I add eggless or dietary customization to cakes?',
    a: 'Yes! All our celebratory cakes have 100% eggless options clearly noted on their product details page. Our bakeries maintain dedicated sterilization for eggless preparation.',
  },
  {
    q: 'What is included in the complimentary greeting card?',
    a: 'Every Giftora order includes a complimentary designer embossed greeting card. You can write your custom message during product customization or checkout, and our studio calligraphers will print it beautifully.',
  },
  {
    q: 'Can I send a surprise gift anonymously to the recipient?',
    a: 'Yes. Simply specify the recipient details and check the message card. We never include pricing or invoice details inside the physical gift parcel delivered to the recipient.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept instant UPI (Google Pay, PhonePe, Paytm, BHIM), all major Credit/Debit Cards, Net Banking, and Cash on Delivery (COD) in eligible PIN codes.',
  },
];

export const ContactPage: React.FC = () => {
  const { showToast } = useEcommerce();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    showToast('Your message has been sent to our boutique concierge team.');
  };

  return (
    <div className="py-12 lg:py-20 bg-[#FFF9F3] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-semibold tracking-widest text-[#A81F4C] uppercase font-sans">
            Here to Help
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A111C]">
            Get in Touch with Giftora Concierge
          </h1>
          <p className="text-sm text-[#463C49]">
            Have a question about an order, custom corporate hamper, or bulk celebration?
            Our gifting specialists are ready to assist you.
          </p>
        </div>

        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] text-[#A81F4C] flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-[#1A111C]">Direct Helpline</h3>
              <p className="font-mono text-xs text-[#1A111C] mt-1 font-bold">+91 (80) 4123-8890</p>
              <p className="text-[11px] text-[#463C49] mt-0.5">Toll-free customer assistance</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F9E5D4] text-[#A24419] flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-[#1A111C]">Email Inquiries</h3>
              <p className="text-xs text-[#1A111C] mt-1 font-medium">concierge@giftora.com</p>
              <p className="text-[11px] text-[#463C49] mt-0.5">Responses within 2 business hours</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F0E5F5] text-[#6B21A8] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-[#1A111C]">Concierge Hours</h3>
              <p className="text-xs text-[#1A111C] mt-1 font-medium">8:00 AM – 10:00 PM IST</p>
              <p className="text-[11px] text-[#463C49] mt-0.5">Open all 7 days including holidays</p>
            </div>
          </div>
        </div>

        {/* Form & FAQ Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Form */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#1A111C]">
              Send Us a Message
            </h2>

            {submitted ? (
              <div className="bg-[#FBEBE6] border border-[#F3DDD8] rounded-2xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#A81F4C] mx-auto" />
                <h3 className="font-serif font-bold text-lg text-[#1A111C]">
                  Message Received!
                </h3>
                <p className="text-xs text-[#463C49] leading-relaxed">
                  Thank you for reaching out to Giftora. A gifting concierge member has received
                  your inquiry and will respond to your email shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 text-xs text-[#A81F4C] underline font-semibold"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1A111C] mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Priya Sharma"
                    className="w-full bg-white border border-[#EBD3CF] rounded-xl px-3.5 py-2.5 text-xs text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A111C] mb-1">
                    Your Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="priya@example.com"
                    className="w-full bg-white border border-[#EBD3CF] rounded-xl px-3.5 py-2.5 text-xs text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A111C] mb-1">
                    Subject / Order Reference
                  </label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g. Inquiring about Order #GIF-98214"
                    className="w-full bg-white border border-[#EBD3CF] rounded-xl px-3.5 py-2.5 text-xs text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A111C] mb-1">
                    Your Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="How may we assist you today?"
                    className="w-full bg-white border border-[#EBD3CF] rounded-xl px-3.5 py-2.5 text-xs text-[#1A111C] focus:outline-none focus:border-[#8C1C45]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#A81F4C] hover:bg-[#82143A] text-white py-3.5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Inquiry</span>
                </button>
              </form>
            )}
          </div>

          {/* Right: FAQs */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#F3DDD8] shadow-[0_8px_30px_rgba(140,28,69,0.08)] space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#1A111C] flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#A81F4C]" />
              <span>Frequently Asked Questions</span>
            </h2>

            <div className="divide-y divide-[#F3DDD8] space-y-3">
              {FAQS.map((faq, i) => (
                <div key={i} className="pt-3 first:pt-0">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between text-left text-xs sm:text-sm font-semibold text-[#1A111C] hover:text-[#A81F4C] py-2 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#463C49] shrink-0 transition-transform ${
                        openFaq === i ? 'rotate-180 text-[#A81F4C]' : ''
                      }`}
                    />
                  </button>
                  {openFaq === i && (
                    <p className="text-xs text-[#463C49] leading-relaxed pb-3 pt-1 animate-in fade-in duration-200">
                      {faq.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
