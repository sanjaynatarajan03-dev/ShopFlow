import { useState } from 'react';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';

type SettingsTab = 'business' | 'account' | 'preferences';

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('business');
  const [businessName, setBusinessName] = useState('Shree Ganesh Kirana & General Store');
  const [phone, setPhone] = useState('+91 98201 44510');
  const [fullName, setFullName] = useState('Rajesh Sharma');
  const [currency, setCurrency] = useState('INR');
  const [notice, setNotice] = useState<Notice | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice({ type: 'success', message: 'Preview: Settings saved locally.' });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your business profile, account, and preferences." />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'business', label: 'Business Profile' },
          { id: 'account', label: 'Account Settings' },
          { id: 'preferences', label: 'Preferences' },
        ]}
      />

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4">
          {activeTab === 'business' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Business Name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
              <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          )}

          {activeTab === 'account' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              <Input label="Email" value="rajesh@ganeshkirana.in" disabled />
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="INR">Indian Rupee (₹)</option>
                <option value="USD">US Dollar ($)</option>
              </Select>
            </div>
          )}

          <div className="flex justify-end border-t border-[#E2E8F0] pt-4">
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
