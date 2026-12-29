import React, { useState } from 'react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import { updateOwnProfile } from '../../lib/workspaceService';
import { AVAILABILITY_OPTIONS, AvailabilityStatus } from '../../types/workspace';

export function ProfilePage() {
  const { user, profile, role, refreshProfile } = useWorkspaceAuth();
  const [fullName, setFullName] = useState(profile?.fullName || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [availability, setAvailability] = useState<AvailabilityStatus>(profile?.availability || 'Available');
  const [skillsText, setSkillsText] = useState((profile?.skills || []).join(', '));
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) {
      setError('Owner account profile is managed under Company Profile.');
      return;
    }
    setError(null);
    setSaved(null);
    try {
      await updateOwnProfile(user.uid, {
        fullName,
        phone,
        photoUrl: profile.photoUrl || user.photoURL || '',
        availability,
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      await refreshProfile();
      setSaved('Profile updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#151515]">My Profile</h1>
        <p className="text-sm text-neutral-600">Account details and availability status.</p>
      </div>

      {saved && <div className="p-4 bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">{saved}</div>}
      {error && <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">{error}</div>}

      <div className="bg-white border border-neutral-200 p-6 space-y-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 border-b border-neutral-200">
          <div>
            <p className="text-xs text-neutral-500">Email</p>
            <p className="font-medium break-all">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Role</p>
            <p className="font-semibold capitalize">{role?.replace('_', ' ')}</p>
          </div>
        </div>

        {profile ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Full Name</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Availability</label>
              <select value={availability} onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                {AVAILABILITY_OPTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Skills (comma separated)</label>
              <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className="w-full px-3 py-2 border border-neutral-300" />
            </div>
            <button type="submit" className="px-5 py-2.5 bg-[#151515] text-white text-sm font-semibold min-h-[42px]">
              Save Profile
            </button>
          </form>
        ) : (
          <p className="text-sm text-neutral-600">
            Signed in as the bootstrapped workspace owner ({user?.email}). Use the Company Profile tab to update business contact settings.
          </p>
        )}
      </div>
    </div>
  );
}
