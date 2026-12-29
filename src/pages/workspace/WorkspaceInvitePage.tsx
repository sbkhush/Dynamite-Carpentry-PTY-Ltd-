import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import { acceptInvitation, findPendingInvitationByEmail } from '../../lib/workspaceService';
import { TeamInvitation } from '../../types/workspace';
import { SeoHead } from '../../components/SeoHead';

export function WorkspaceInvitePage() {
  const { authReady, user, signIn, refreshProfile } = useWorkspaceAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tokenParam = searchParams.get('token') ?? '';

  const [invite, setInvite] = useState<TeamInvitation | null>(null);
  const [loading, setLoading] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user?.email) return;
    setLoading(true);
    setError(null);
    void findPendingInvitationByEmail(user.email)
      .then((found) => {
        if (!found) {
          setInvite(null);
          return;
        }
        if (tokenParam && found.token !== tokenParam) {
          setError('The invitation token does not match the pending invite for your email.');
          setInvite(null);
          return;
        }
        setInvite(found);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to check invitation.'))
      .finally(() => setLoading(false));
  }, [authReady, user?.email, tokenParam]);

  const handleAccept = async () => {
    if (!invite || !user) return;
    setAccepting(true);
    setError(null);
    try {
      await acceptInvitation(invite, user.uid, user.photoURL || '');
      await refreshProfile();
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept invitation.');
    } finally {
      setAccepting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Accept Team Invitation"
        description="Complete onboarding for Dynamite Carpentry PTY Ltd — Dynamite Workspace."
        path="/workspace/invite"
      />
      <div className="min-h-screen bg-[#151515] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-lg bg-white text-[#151515] border border-neutral-200 p-8 space-y-6">
          <div>
            <p className="font-mono text-xs text-[#C2410C] mb-1">TEAM ONBOARDING</p>
            <h1 className="font-display text-2xl font-bold">Dynamite Workspace Invitation</h1>
          </div>

          {!authReady ? (
            <p className="text-sm text-neutral-600">Checking session…</p>
          ) : !user ? (
            <div className="space-y-4">
              <p className="text-sm text-neutral-700 leading-relaxed">
                Sign in with the Google account matching the email address your administrator
                invited.
              </p>
              <button
                type="button"
                onClick={() => void signIn()}
                className="w-full py-3.5 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold min-h-[44px]"
              >
                Sign in with Google
              </button>
            </div>
          ) : done ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden />
                <div>
                  <h2 className="font-display text-lg font-bold">Registration Submitted</h2>
                  <p className="text-sm text-neutral-700 mt-1">
                    Your onboarding request has been sent to the administrator for final approval.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/workspace')}
                className="px-5 py-2.5 bg-[#151515] text-white text-sm font-semibold min-h-[42px]"
              >
                Go to Workspace Status
              </button>
            </div>
          ) : loading ? (
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
              <span>Checking pending invitations for {user.email}…</span>
            </div>
          ) : error ? (
            <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">
              {error}
            </div>
          ) : !invite ? (
            <div className="space-y-4">
              <p className="text-sm text-neutral-700 leading-relaxed">
                No pending invitation was found for <strong>{user.email}</strong>. Ask your
                Dynamite Carpentry administrator to invite this email address first.
              </p>
              <Link to="/" className="text-sm font-semibold text-[#C2410C] hover:underline">
                ← Back to Dynamite Carpentry
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-[#F5F5F3] border border-neutral-200 p-4">
                <div>
                  <dt className="text-xs text-neutral-500">Full Name</dt>
                  <dd className="font-semibold">{invite.fullName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Role</dt>
                  <dd className="font-semibold capitalize">{invite.role.replace('_', ' ')}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Employment Type</dt>
                  <dd>{invite.employmentType}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Trade Category</dt>
                  <dd>{invite.tradeCategory}</dd>
                </div>
              </dl>

              <p className="text-xs text-neutral-600">
                By accepting, your profile is created as <strong>Pending Approval</strong>. Once
                approved by the owner, you will see your assigned projects and tasks.
              </p>

              <button
                type="button"
                disabled={accepting}
                onClick={() => void handleAccept()}
                className="w-full py-3.5 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold disabled:opacity-60 min-h-[44px]"
              >
                {accepting ? 'Submitting…' : 'Accept Invitation & Submit Profile'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
