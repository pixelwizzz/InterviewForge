import { AppLayout } from '../layouts/AppLayout';
import { useAuth } from '../lib/auth-context';

export default function Settings() {
  const { viewer } = useAuth();

  return (
    <AppLayout>
      <div className="flex flex-col select-text">
        {/* Editorial Page Header */}
        <div className="mb-8 border-b border-[#ECEAE6] pb-6">
          <h1 className="font-serif text-3xl text-textPrimary leading-none">
            Settings
          </h1>
          <p className="text-sm font-sans text-textMuted mt-2">
            Configure your preparation workstation
          </p>
        </div>

        {/* Muted technical view of user settings details */}
        <div className="max-w-2xl border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] mt-4 flex flex-col gap-6">
          <div>
            <h2 className="font-serif text-xl text-textPrimary">Account Profile</h2>
            <p className="text-xs text-textMuted mt-1 font-mono uppercase">
              Authenticated Account Metadata
            </p>
          </div>

          <div className="flex flex-col gap-4 font-sans text-sm">
            <div className="grid grid-cols-3 py-3 border-b border-[#ECEAE6] items-center">
              <span className="text-xs tracking-wider uppercase text-textMuted font-medium">User ID</span>
              <span className="col-span-2 font-mono text-xs truncate bg-[#F5F4F0] px-2 py-1 border border-[#ECEAE6] rounded-[2px]">{viewer.id}</span>
            </div>

            <div className="grid grid-cols-3 py-3 border-b border-[#ECEAE6] items-center">
              <span className="text-xs tracking-wider uppercase text-textMuted font-medium">Email Address</span>
              <span className="col-span-2 font-mono text-xs">{viewer.email}</span>
            </div>

            <div className="grid grid-cols-3 py-3 items-center">
              <span className="text-xs tracking-wider uppercase text-textMuted font-medium">Display Name</span>
              <span className="col-span-2 font-mono text-xs font-semibold text-accent">{viewer.name || 'Not configured'}</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
