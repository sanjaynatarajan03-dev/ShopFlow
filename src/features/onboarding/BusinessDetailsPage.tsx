import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Store } from 'lucide-react';
import { ShopFlowLogo } from '@/components/brand/ShopFlowLogo';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { Button } from '@/components/ui/Button';

const inputCls =
  'h-11 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3.5 text-sm text-[#172B21] placeholder:text-[#78877D] transition-colors focus:border-[#2F6B4F] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/20';

export function BusinessDetailsPage() {
  const navigate = useNavigate();
  const [businessName, setBusinessName] = useState('Shree Ganesh Kirana & General Store');
  const [businessType, setBusinessType] = useState('Grocery & Kirana');
  const [phone, setPhone] = useState('+91 98201 44510');
  const [email, setEmail] = useState('contact@ganeshkirana.in');
  const [address, setAddress] = useState('Shop 14, Station Road, Andheri West');
  const [city, setCity] = useState('Mumbai');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('400058');
  const [notice, setNotice] = useState<Notice | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !phone.trim() || !city.trim()) {
      setNotice({ type: 'error', message: 'Please complete all required business details.' });
      return;
    }
    navigate('/onboarding/complete');
  };

  return (
    <div className="min-h-screen bg-[#F5F8F5] text-[#46574D]">
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8">
        {/* Left: Brand Introduction & Live Shop Identity Preview */}
        <div className="space-y-6 lg:col-span-5">
          <ShopFlowLogo variant="full" size="md" />

          <div className="space-y-3">
            <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight text-[#172B21] sm:text-4xl">
              Let&apos;s bring your shop into ShopFlow.
            </h1>
            <p className="text-base leading-relaxed text-[#46574D]">
              A few details are all we need to create your digital store.
            </p>
            <p className="text-xs font-medium text-[#78877D]">
              Your shop. Your business. One simpler way to manage it.
            </p>
          </div>

          {/* Minimal Storefront Illustration */}
          <div
            className="hidden rounded-[12px] border border-[#C5E0CE] bg-[#E5F1E8]/60 p-6 lg:block"
            aria-hidden="true"
          >
            <svg viewBox="0 0 280 120" className="mx-auto h-28 w-full max-w-[240px]" fill="none">
              <rect
                x="40"
                y="44"
                width="200"
                height="64"
                rx="6"
                fill="#FFFFFF"
                stroke="#163B2B"
                strokeWidth="2"
              />
              <path d="M32 44L48 18H232L248 44H32Z" fill="#163B2B" />
              <rect
                x="60"
                y="60"
                width="68"
                height="32"
                rx="4"
                fill="#E5F1E8"
                stroke="#2F6B4F"
                strokeWidth="1.5"
              />
              <rect x="152" y="60" width="56" height="48" rx="4" fill="#2F6B4F" />
              <circle cx="198" cy="84" r="2.5" fill="#E5F1E8" />
            </svg>
          </div>

          {/* Live Shop Identity Preview */}
          <div className="rounded-[12px] border border-[#C5E0CE] bg-white p-4 shadow-xs">
            <p className="text-[11px] font-semibold tracking-wider text-[#2F6B4F] uppercase">
              Live Shop Identity Preview
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#E5F1E8] text-[#163B2B]">
                <Store className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#172B21]">
                  {businessName.trim() || 'Your Shop Name'}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[#78877D]">
                  <span>{businessType}</span>
                  {city.trim() && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <MapPin className="h-3 w-3 text-[#2F6B4F]" />
                        {city}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Onboarding Workspace */}
        <div className="lg:col-span-7">
          <div className="rounded-[16px] border border-[#E3EAE4] bg-white p-6 shadow-[0_2px_12px_rgba(23,43,33,0.05)] sm:p-8">
            {/* Connected 2-Step Stepper */}
            <div className="mb-6 flex items-center justify-between border-b border-[#E3EAE4] pb-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#163B2B] text-xs font-bold text-white">
                    1
                  </span>
                  <span className="text-xs font-semibold text-[#172B21]">Business Identity</span>
                </div>
                <span className="h-px w-6 bg-[#C5E0CE]" aria-hidden="true" />
                <div className="flex items-center gap-2 opacity-60">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C5E0CE] bg-[#F5F8F5] text-xs font-semibold text-[#78877D]">
                    2
                  </span>
                  <span className="hidden text-xs font-medium text-[#78877D] sm:inline">
                    Store Ready
                  </span>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#2F6B4F]">Step 1 of 2</span>
            </div>

            <div className="mb-5">
              <h2 className="font-heading text-xl font-bold text-[#172B21]">Business Details</h2>
              <p className="mt-1 text-sm text-[#78877D]">
                Tell us about your store so we can tailor invoices and reports.
              </p>
            </div>

            <div className="space-y-4">
              <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {/* Section A — Business Identity */}
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                    Business Identity
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">
                        Business Name <span className="text-[#D66A45]">*</span>
                      </label>
                      <input
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">
                        Business Type
                      </label>
                      <select
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}
                        className={inputCls}
                      >
                        <option value="Grocery & Kirana">Grocery &amp; Kirana</option>
                        <option value="Electronics & Mobile">Electronics &amp; Mobile</option>
                        <option value="Apparel & Footwear">Apparel &amp; Footwear</option>
                        <option value="Pharmacy & Medical">Pharmacy &amp; Medical</option>
                        <option value="Hardware & Stationery">Hardware &amp; Stationery</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">
                        Phone Number <span className="text-[#D66A45]">*</span>
                      </label>
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">
                        Business Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </section>

                {/* Section B — Shop Location */}
                <section className="space-y-4 border-t border-[#E3EAE4] pt-5">
                  <h3 className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                    Shop Location
                  </h3>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-[#172B21]">Address</label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">
                        City <span className="text-[#D66A45]">*</span>
                      </label>
                      <input
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">State</label>
                      <input
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">Pincode</label>
                      <input
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                  </div>
                </section>

                <div className="flex justify-end border-t border-[#E3EAE4] pt-5">
                  <Button type="submit" variant="primary" className="group px-6">
                    <span>Continue</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-[3px]" />
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
