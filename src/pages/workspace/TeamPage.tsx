import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Plus, UserCheck, UserX } from 'lucide-react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  createOrUpdateUserProfile,
  createTeamInvitation,
  listInvitations,
  listWorkspaceUsers,
  revokeInvitation,
} from '../../lib/workspaceService';
import {
  AccountStatus,
  AVAILABILITY_OPTIONS,
  AvailabilityStatus,
  EMPLOYMENT_TYPES,
  EmploymentType,
  TeamInvitation,
  TRADE_CATEGORIES,
  TradeCategory,
  UserRole,
  WorkspaceUser,
} from '../../types/workspace';
import { StatusTag } from '../../components/workspace/StatusBadge';

export function TeamPage() {
  const { role } = useWorkspaceAuth();
  const [users, setUsers] = useState<WorkspaceUser[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Invite form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [inviteRole, setInviteRole] = useState<'team_member' | 'subcontractor'>('team_member');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('Direct Employee');
  const [tradeCategory, setTradeCategory] = useState<TradeCategory>('Carpenter');
  const [skillsText, setSkillsText] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingUser, setEditingUser] = useState<WorkspaceUser | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [u, inv] = await Promise.all([listWorkspaceUsers(), listInvitations()]);
      setUsers(u);
      setInvitations(inv);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load team records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (role !== 'admin') return;
    void loadData();
  }, [role, loadData]);

  if (role !== 'admin') {
    return (
      <div className="bg-white border border-neutral-200 p-8">
        <h1 className="font-display text-xl font-bold">Access Restricted</h1>
        <p className="text-sm text-neutral-600 mt-1">Only administrators can manage team members and invitations.</p>
      </div>
    );
  }

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const created = await createTeamInvitation({
        fullName,
        email,
        phone,
        role: inviteRole,
        employmentType,
        tradeCategory,
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setInvitations((prev) => [created, ...prev]);
      setFullName('');
      setEmail('');
      setPhone('');
      setSkillsText('');
      setShowInviteForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create invitation.');
    } finally {
      setSaving(false);
    }
  };

  const copyInviteLink = async (inv: TeamInvitation) => {
    const base = import.meta.env.BASE_URL.replace(/\/$/, '');
    const link = `${window.location.origin}${base}/workspace/invite?token=${inv.token}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(inv.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError(`Copy link manually: ${link}`);
    }
  };

  const handleQuickStatus = async (u: WorkspaceUser, nextStatus: AccountStatus) => {
    setError(null);
    try {
      await createOrUpdateUserProfile(
        u.id,
        {
          email: u.email,
          fullName: u.fullName,
          phone: u.phone,
          photoUrl: u.photoUrl,
          role: u.role,
          employmentType: u.employmentType,
          tradeCategory: u.tradeCategory,
          skills: u.skills,
          availability: u.availability,
          accountStatus: nextStatus,
        },
        false
      );
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, accountStatus: nextStatus } : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update account status.');
    }
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSaving(true);
    setError(null);
    try {
      await createOrUpdateUserProfile(
        editingUser.id,
        {
          email: editingUser.email,
          fullName: editingUser.fullName,
          phone: editingUser.phone,
          photoUrl: editingUser.photoUrl,
          role: editingUser.role,
          employmentType: editingUser.employmentType,
          tradeCategory: editingUser.tradeCategory,
          skills: editingUser.skills,
          availability: editingUser.availability,
          accountStatus: editingUser.accountStatus,
        },
        false
      );
      setUsers((prev) => prev.map((item) => (item.id === editingUser.id ? editingUser : item)));
      setEditingUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.tradeCategory.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151515]">Team &amp; Subcontractors</h1>
          <p className="text-sm text-neutral-600">Invite workers, approve registrations, and manage roles.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowInviteForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold min-h-[42px]"
        >
          <Plus className="w-4 h-4" aria-hidden />
          <span>Invite Member / Sub</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">
          {error}
        </div>
      )}

      {showInviteForm && (
        <form onSubmit={handleInviteSubmit} className="bg-white border border-neutral-200 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">Send Team Invitation</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Full Name *</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 border border-neutral-300 text-sm min-h-[40px]" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Google Email *</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border border-neutral-300 text-sm min-h-[40px]" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Mobile Number</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-neutral-300 text-sm min-h-[40px]" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Role</label>
              <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as 'team_member' | 'subcontractor')} className="w-full px-3 py-2 border border-neutral-300 text-sm bg-white min-h-[40px]">
                <option value="team_member">Team Member</option>
                <option value="subcontractor">Subcontractor</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Employment Type</label>
              <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value as EmploymentType)} className="w-full px-3 py-2 border border-neutral-300 text-sm bg-white min-h-[40px]">
                {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Trade Category</label>
              <select value={tradeCategory} onChange={(e) => setTradeCategory(e.target.value as TradeCategory)} className="w-full px-3 py-2 border border-neutral-300 text-sm bg-white min-h-[40px]">
                {TRADE_CATEGORIES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Skills (comma separated)</label>
            <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Framing, Decking, Lock-Up" className="w-full px-3 py-2 border border-neutral-300 text-sm min-h-[40px]" />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="px-5 py-2.5 bg-[#151515] text-white text-sm font-semibold min-h-[40px]">
              {saving ? 'Creating…' : 'Create Secure Invite Link'}
            </button>
            <button type="button" onClick={() => setShowInviteForm(false)} className="px-4 py-2.5 border border-neutral-300 text-sm min-h-[40px]">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search & Team Directory */}
      <div className="bg-white border border-neutral-200">
        <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold">Registered Team ({filteredUsers.length})</h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or trade…"
            className="w-full sm:w-64 px-3 py-2 border border-neutral-300 text-sm min-h-[38px]"
          />
        </div>
        {loading ? (
          <p className="p-6 text-sm text-neutral-500">Loading team…</p>
        ) : filteredUsers.length === 0 ? (
          <p className="p-6 text-sm text-neutral-500">No registered workers yet. Create an invitation above to onboard your crew.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F5F3] border-b border-neutral-200 text-xs text-neutral-600">
                <tr>
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Trade / Type</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-neutral-50">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#151515]">{u.fullName}</p>
                      <p className="text-xs text-neutral-500">{u.email}</p>
                    </td>
                    <td className="py-3 px-4 capitalize text-xs font-medium">{u.role.replace('_', ' ')}</td>
                    <td className="py-3 px-4 text-xs">
                      <p className="text-[#151515]">{u.tradeCategory}</p>
                      <p className="text-neutral-500">{u.employmentType}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">{u.availability}</td>
                    <td className="py-3 px-4"><StatusTag value={u.accountStatus} /></td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      {u.accountStatus === 'pending_approval' && (
                        <button
                          type="button"
                          onClick={() => void handleQuickStatus(u, 'active')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-700 text-white text-xs font-semibold"
                        >
                          <UserCheck className="w-3.5 h-3.5" aria-hidden />
                          <span>Approve</span>
                        </button>
                      )}
                      {u.accountStatus === 'active' && (
                        <button
                          type="button"
                          onClick={() => void handleQuickStatus(u, 'suspended')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-neutral-300 text-xs font-medium hover:border-red-600 hover:text-red-700"
                        >
                          <UserX className="w-3.5 h-3.5" aria-hidden />
                          <span>Suspend</span>
                        </button>
                      )}
                      {u.accountStatus === 'suspended' && (
                        <button
                          type="button"
                          onClick={() => void handleQuickStatus(u, 'active')}
                          className="px-2.5 py-1 border border-neutral-300 text-xs font-medium"
                        >
                          Reactivate
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingUser(u)}
                        className="px-2.5 py-1 border border-neutral-300 text-xs font-medium hover:border-[#151515]"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pending Invitations */}
      <div className="bg-white border border-neutral-200">
        <div className="p-4 border-b border-neutral-200">
          <h2 className="font-display text-base font-bold">Invitations ({invitations.length})</h2>
        </div>
        {invitations.length === 0 ? (
          <p className="p-6 text-sm text-neutral-500">No invitations sent yet.</p>
        ) : (
          <div className="divide-y divide-neutral-200">
            {invitations.map((inv) => (
              <div key={inv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#151515]">
                    {inv.fullName} <span className="font-normal text-neutral-500">({inv.email})</span>
                  </p>
                  <p className="text-xs text-neutral-600 mt-0.5 capitalize">
                    {inv.role.replace('_', ' ')} · {inv.tradeCategory} · {inv.employmentType}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusTag value={inv.status} />
                  {inv.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => void copyInviteLink(inv)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-300 text-xs font-semibold hover:border-[#151515]"
                      >
                        {copiedId === inv.id ? <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden /> : <Copy className="w-3.5 h-3.5" aria-hidden />}
                        <span>{copiedId === inv.id ? 'Copied' : 'Copy Invite Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void revokeInvitation(inv.id).then(() => loadData())}
                        className="px-3 py-1.5 text-xs font-medium text-red-700 hover:underline"
                      >
                        Revoke
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setEditingUser(null)}>
          <form onSubmit={handleSaveUserEdit} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg bg-white border border-neutral-200 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Edit Member Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name</label>
                <input value={editingUser.fullName} onChange={(e) => setEditingUser({ ...editingUser, fullName: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone</label>
                <input value={editingUser.phone} onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })} className="w-full px-3 py-2 border border-neutral-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Role</label>
                <select value={editingUser.role} onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as UserRole })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                  <option value="team_member">Team Member</option>
                  <option value="subcontractor">Subcontractor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Account Status</label>
                <select value={editingUser.accountStatus} onChange={(e) => setEditingUser({ ...editingUser, accountStatus: e.target.value as AccountStatus })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                  <option value="pending_approval">Pending Approval</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Trade Category</label>
                <select value={editingUser.tradeCategory} onChange={(e) => setEditingUser({ ...editingUser, tradeCategory: e.target.value as TradeCategory })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                  {TRADE_CATEGORIES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Availability</label>
                <select value={editingUser.availability} onChange={(e) => setEditingUser({ ...editingUser, availability: e.target.value as AvailabilityStatus })} className="w-full px-3 py-2 border border-neutral-300 bg-white">
                  {AVAILABILITY_OPTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingUser(null)} className="px-4 py-2 border border-neutral-300 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 bg-[#151515] text-white text-sm font-semibold">Save Changes</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
