import { useState } from 'react';
import { Plus } from 'lucide-react';
import { DataTable } from '@/components/shared/DataTable';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Tabs } from '@/components/ui/Tabs';

interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
}

const initialSuppliers: Supplier[] = [
  { id: 'SUP-01', name: 'Metro Cash & Carry', contactPerson: 'Vikram Mehta', phone: '+91 98200 11223', email: 'orders@metro.in', city: 'Mumbai' },
  { id: 'SUP-02', name: 'Hindustan Distributors', contactPerson: 'Suresh Iyer', phone: '+91 98192 33445', email: 'sales@hindustandist.in', city: 'Thane' },
  { id: 'SUP-03', name: 'Amul Dairy Depot', contactPerson: 'Kiran Patel', phone: '+91 97654 22110', email: 'depot@amulwest.in', city: 'Mumbai' },
];

export function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [activeTab, setActiveTab] = useState<'listing' | 'add'>('listing');
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setNotice({ type: 'error', message: 'Supplier name and phone are required.' });
      return;
    }
    setSuppliers((prev) => [
      { id: `SUP-0${prev.length + 1}`, name, contactPerson, phone, email, city },
      ...prev,
    ]);
    setName('');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setCity('');
    setActiveTab('listing');
    setNotice({ type: 'success', message: 'Preview: Supplier added.' });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Suppliers" description="Manage vendor contacts and supply relationships." />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'listing', label: 'Supplier Listing' },
          { id: 'add', label: 'Add Supplier', icon: <Plus className="h-4 w-4" /> },
        ]}
      />

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {activeTab === 'listing' ? (
        <DataTable
          data={suppliers}
          keyExtractor={(row) => row.id}
          columns={[
            { key: 'name', header: 'Supplier Name', render: (row) => <span className="font-medium">{row.name}</span> },
            { key: 'contact', header: 'Contact Person', render: (row) => row.contactPerson || '—' },
            { key: 'phone', header: 'Phone', render: (row) => row.phone },
            { key: 'email', header: 'Email', render: (row) => row.email || '—' },
            { key: 'city', header: 'City', render: (row) => row.city || '—' },
          ]}
        />
      ) : (
        <Card className="p-6">
          <h2 className="text-base font-semibold text-[#0F172A]">Add Supplier</h2>
          <form onSubmit={handleAddSupplier} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Supplier Name" required value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Contact Person" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
              <Input label="Phone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
              <Button type="button" variant="outline" onClick={() => setActiveTab('listing')}>
                Cancel
              </Button>
              <Button type="submit">Save Supplier</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
