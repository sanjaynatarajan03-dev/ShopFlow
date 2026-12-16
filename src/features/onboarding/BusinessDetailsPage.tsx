import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';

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
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-10">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#2563EB] text-white">
              <Store className="h-5 w-5" />
            </div>
            <span className="text-base font-semibold text-[#0F172A]">ShopFlow Setup</span>
          </div>
          <span className="text-xs font-medium text-[#475569]">Step 1 of 2</span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="h-full w-1/2 rounded-full bg-[#2563EB] transition-all duration-200" />
        </div>

        <Card className="p-6 sm:p-8">
          <h1 className="text-xl font-semibold text-[#0F172A]">Business Details</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Tell us about your store so we can tailor invoices and reports.
          </p>

          <div className="mt-5 space-y-4">
            <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Business Name"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
                <Select
                  label="Business Type"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                >
                  <option value="Grocery & Kirana">Grocery &amp; Kirana</option>
                  <option value="Electronics & Mobile">Electronics &amp; Mobile</option>
                  <option value="Apparel & Footwear">Apparel &amp; Footwear</option>
                  <option value="Pharmacy & Medical">Pharmacy &amp; Medical</option>
                  <option value="Hardware & Stationery">Hardware &amp; Stationery</option>
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Phone Number"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Input
                  label="Business Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <Input
                label="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Input label="City" required value={city} onChange={(e) => setCity(e.target.value)} />
                <Input label="State" value={state} onChange={(e) => setState(e.target.value)} />
                <Input
                  label="Pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
                <Button type="submit">Continue</Button>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
