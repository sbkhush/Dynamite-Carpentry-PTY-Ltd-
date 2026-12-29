import React, { useEffect, useState } from 'react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import { getCompanyProfile, saveCompanyProfile } from '../../lib/workspaceService';
import { SITE_CONFIG } from '../../config/siteConfig';

export function CompanySettingsPage() {
  const { role } = useWorkspaceAuth();
  const [form, setForm] = useState({
    companyName: SITE_CONFIG.companyName as string,
    abn: '',
    licenceNumber: '',
    phone: SITE_CONFIG.phoneDisplay as string,
    whatsappNumber: SITE_CONFIG.whatsappNumber as string,
    email: SITE_CONFIG.email as string,
    address: '',
    serviceArea: SITE_CONFIG.serviceArea as string,
    businessHours: SITE_CONFIG.hours as string,
  });
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    if (role !== 'admin') return;
    void getCompanyProfile().then((existing) => {
      if (existing) {
        setForm({
          companyName: existing.companyName || SITE_CONFIG.companyName,
          abn: existing.abn || '',
          licenceNumber: existing.licenceNumber || '',
          phone: existing.phone || '',
          whatsappNumber: existing.whatsappNumber || '',
          email: existing.email || '',
          address: existing.address || '',
          serviceArea: existing.serviceArea || '',
          businessHours: existing.businessHours || '',
        });
      }
    });
  }, [role]);

  if (role !== 'admin') {
    return (
      <div className="bg-white border border-neutral-200 p-8">
        <h1 className="font-display text-xl font-bold">Access Restricted</h1>
        <p className="text-sm text-neutral-600 mt-1">Only administrators can edit company settings.</p>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(null);
    await saveCompanyProfile(form);
    setSaved('Company profile saved to Firestore.');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#151515]">Company Profile</h1>
        <p className="text-sm text-neutral-600">Maintain registered business, licence, and contact information.</p>
      </div>

      {saved && <div className="p-4 bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">{saved}</div>}

      <form onSubmit={handleSave} className="bg-white border border-neutral-200 p-6 space-y-4 text-sm">
        <div>
          <label className="block text-xs font-semibold mb-1">Company Name</label>
          <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">ABN (verified)</label>
            <input value={form.abn} onChange={(e) => setForm({ ...form, abn: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Builder / Carpentry Licence</label>
            <input value={form.licenceNumber} onChange={(e) => setForm({ ...form, licenceNumber: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp Number (digits only)</label>
            <input value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Business Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Operating Address</label>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Service Region</label>
          <input value={form.serviceArea} onChange={(e) => setForm({ ...form, serviceArea: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Business Hours</label>
          <input value={form.businessHours} onChange={(e) => setForm({ ...form, businessHours: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
        </div>
        <button type="submit" className="px-6 py-2.5 bg-[#151515] text-white text-sm font-semibold min-h-[42px]">
          Save Company Profile
        </button>
      </form>
    </div>
  );
}
