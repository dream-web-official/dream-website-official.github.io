import {
  Bell,
  FolderKanban,
  History,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Settings,
  User,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type { ProjectRecord, StudioNotification, UserProfile } from '../types/studio';
import { StatusText } from './StatusText';

type CustomerTab =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'submit'
  | 'history'
  | 'notifications'
  | 'settings';

interface CustomerDashboardProps {
  token: string;
  user: UserProfile;
  refreshSignal: number;
  onUserUpdated: (user: UserProfile) => void;
  onStartNewProject: () => void;
  onLogout: () => void;
  onBackToSite: () => void;
}

export function CustomerDashboard({
  token,
  user,
  refreshSignal,
  onUserUpdated,
  onStartNewProject,
  onLogout,
  onBackToSite,
}: CustomerDashboardProps) {
  const [tab, setTab] = useState<CustomerTab>('overview');
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [notifications, setNotifications] = useState<StudioNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Settings form
  const [displayName, setDisplayName] = useState(user.displayName);
  const [company, setCompany] = useState(user.company || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getCustomerDashboard(token)
      .then((res) => {
        if (!active) return;
        setProjects(res.projects);
        setNotifications(res.notifications);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, refreshSignal]);

  const activeProjects = projects.filter((p) =>
    ['New Request', 'Under Review', 'Accepted', 'In Progress'].includes(p.status)
  );
  const completedProjects = projects.filter((p) => p.status === 'Completed');
  const historyProjects = projects.filter((p) =>
    ['Completed', 'Rejected'].includes(p.status)
  );
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = async (id: string) => {
    try {
      await api.markNotificationRead(token, id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch {
      // ignore transient error
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setProfileNotice('');
    try {
      const res = await api.updateProfile(token, { displayName, company, phone });
      onUserUpdated(res.user);
      setProfileNotice('Account details updated.');
    } catch (err) {
      setProfileNotice(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const navItems: { id: CustomerTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'projects', label: 'My Projects', icon: FolderKanban },
    { id: 'submit', label: 'Submit New Project', icon: PlusCircle },
    { id: 'history', label: 'Project History', icon: History },
    { id: 'notifications', label: `Notifications (${unreadCount})`, icon: Bell },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Account Settings', icon: Settings },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F8F9F5]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 lg:w-64">
          <div className="rounded-lg border border-[#123D30]/12 bg-white p-4">
            <div className="border-b border-[#E8EFE7] pb-4">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#C6A15B]">
                CLIENT WORKSPACE
              </p>
              <p className="mt-1 truncate text-base font-semibold text-[#0B291F]">
                {user.displayName}
              </p>
              <p className="truncate text-xs text-[#52665C]">{user.email}</p>
            </div>

            <nav className="mt-3 flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'submit') {
                        onStartNewProject();
                      } else {
                        setTab(item.id);
                      }
                    }}
                    className={`flex min-h-[42px] items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#123D30] text-[#F8F9F5]'
                        : 'text-[#52665C] hover:bg-[#E8EFE7] hover:text-[#0B291F]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onLogout}
                className="mt-2 flex min-h-[42px] items-center gap-2.5 rounded-md border-t border-[#E8EFE7] px-3 pt-3 text-left text-sm font-medium text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Panel */}
        <main className="min-w-0 flex-1">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#123D30]/10 pb-4">
            <div>
              <p className="text-xs text-[#52665C]">
                Client Workspace /{' '}
                <span className="font-medium text-[#0B291F]">
                  {navItems.find((n) => n.id === tab)?.label}
                </span>
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold text-[#0B291F]">
                {navItems.find((n) => n.id === tab)?.label}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBackToSite}
                className="min-h-[40px] rounded-md border border-[#123D30]/20 bg-white px-4 py-2 text-xs font-semibold text-[#123D30] hover:bg-[#E8EFE7] cursor-pointer"
              >
                Back to Studio
              </button>
              <button
                type="button"
                onClick={onStartNewProject}
                className="min-h-[40px] rounded-md bg-[#123D30] px-4 py-2 text-xs font-semibold text-[#F8F9F5] hover:bg-[#0B291F] cursor-pointer"
              >
                Submit New Project
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 rounded-md bg-red-50 p-4 text-sm text-red-800">{error}</div>
          )}

          {loading ? (
            <div className="space-y-4">
              <div className="h-28 animate-pulse rounded-lg bg-[#E8EFE7]" />
              <div className="h-48 animate-pulse rounded-lg bg-[#E8EFE7]" />
            </div>
          ) : (
            <>
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-lg border border-[#123D30]/12 bg-white p-5">
                      <p className="text-xs text-[#52665C]">Total Projects</p>
                      <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-[#0B291F]">
                        {projects.length}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#123D30]/12 bg-white p-5">
                      <p className="text-xs text-[#52665C]">Active Projects</p>
                      <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-[#123D30]">
                        {activeProjects.length}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#123D30]/12 bg-white p-5">
                      <p className="text-xs text-[#52665C]">Completed Projects</p>
                      <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-[#C6A15B]">
                        {completedProjects.length}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#123D30]/12 bg-white p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-lg font-semibold text-[#0B291F]">
                        Recent Submissions
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab('projects')}
                        className="text-xs font-semibold text-[#123D30] hover:underline cursor-pointer"
                      >
                        View All
                      </button>
                    </div>

                    {projects.length === 0 ? (
                      <div className="mt-6 rounded-md bg-[#F8F9F5] p-8 text-center">
                        <p className="text-sm font-medium text-[#0B291F]">
                          You have not submitted any website projects yet.
                        </p>
                        <button
                          type="button"
                          onClick={onStartNewProject}
                          className="mt-4 inline-flex min-h-[42px] items-center rounded-md bg-[#123D30] px-5 py-2 text-xs font-semibold text-[#F8F9F5] cursor-pointer"
                        >
                          Submit Your First Project
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-[#E8EFE7] text-xs text-[#52665C]">
                            <tr>
                              <th className="py-3 pr-4 font-medium">Project ID</th>
                              <th className="py-3 pr-4 font-medium">Project</th>
                              <th className="py-3 pr-4 font-medium">Package</th>
                              <th className="py-3 pr-4 font-medium">Status</th>
                              <th className="py-3 font-medium text-right">Submitted</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E8EFE7]">
                            {projects.slice(0, 5).map((p) => (
                              <tr key={p.projectId} className="hover:bg-[#F8F9F5]">
                                <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#52665C]">
                                  {p.projectId}
                                </td>
                                <td className="py-3 pr-4 font-medium text-[#0B291F]">
                                  {p.projectName}
                                </td>
                                <td className="py-3 pr-4 text-[#52665C]">{p.selectedPackage}</td>
                                <td className="py-3 pr-4">
                                  <StatusText status={p.status} />
                                </td>
                                <td className="py-3 text-right font-mono text-xs tabular-nums text-[#52665C]">
                                  {new Date(p.createdAt).toLocaleDateString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {(tab === 'projects' || tab === 'history') && (
                <div className="space-y-4">
                  {(tab === 'projects' ? projects : historyProjects).length === 0 ? (
                    <div className="rounded-lg border border-[#123D30]/12 bg-white p-10 text-center">
                      <p className="text-sm text-[#52665C]">
                        {tab === 'projects'
                          ? 'No projects submitted yet.'
                          : 'No completed or archived projects yet.'}
                      </p>
                      <button
                        type="button"
                        onClick={onStartNewProject}
                        className="mt-4 min-h-[42px] rounded-md bg-[#123D30] px-5 py-2 text-xs font-semibold text-[#F8F9F5] cursor-pointer"
                      >
                        Start New Project
                      </button>
                    </div>
                  ) : (
                    (tab === 'projects' ? projects : historyProjects).map((p) => (
                      <article
                        key={p.projectId}
                        className="rounded-lg border border-[#123D30]/12 bg-white p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E8EFE7] pb-4">
                          <div>
                            <p className="font-mono text-xs tabular-nums text-[#52665C]">
                              {p.projectId} · {p.projectType} · {p.selectedPackage} ({p.budget})
                            </p>
                            <h2 className="mt-1 font-display text-lg font-semibold text-[#0B291F]">
                              {p.projectName}
                            </h2>
                          </div>
                          <StatusText status={p.status} />
                        </div>
                        <p className="mt-4 text-sm leading-relaxed text-[#52665C]">
                          {p.description}
                        </p>
                        {p.requiredFeatures.length > 0 && (
                          <p className="mt-3 text-xs text-[#123D30]">
                            Features: {p.requiredFeatures.join(' · ')}
                          </p>
                        )}
                        <p className="mt-3 font-mono text-xs tabular-nums text-[#52665C]">
                          Submitted {new Date(p.createdAt).toLocaleString()} · Updated{' '}
                          {new Date(p.updatedAt).toLocaleString()}
                        </p>
                      </article>
                    ))
                  )}
                </div>
              )}

              {tab === 'notifications' && (
                <div className="rounded-lg border border-[#123D30]/12 bg-white divide-y divide-[#E8EFE7]">
                  {notifications.length === 0 ? (
                    <p className="p-8 text-center text-sm text-[#52665C]">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`flex items-start justify-between gap-4 p-5 ${
                          n.read ? 'bg-white' : 'bg-[#E8EFE7]/45'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0B291F]">{n.title}</p>
                          <p className="mt-1 text-sm text-[#52665C]">{n.message}</p>
                          <p className="mt-2 font-mono text-xs tabular-nums text-[#52665C]">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(n.id)}
                            className="shrink-0 rounded-md border border-[#123D30]/20 px-3 py-1.5 text-xs font-medium text-[#123D30] hover:bg-white cursor-pointer"
                          >
                            Mark Read
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'profile' && (
                <div className="rounded-lg border border-[#123D30]/12 bg-white p-6 space-y-4">
                  <h2 className="font-display text-lg font-semibold text-[#0B291F]">
                    Client Profile
                  </h2>
                  <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                    <div>
                      <dt className="text-xs text-[#52665C]">Full Name</dt>
                      <dd className="mt-1 font-medium text-[#0B291F]">{user.displayName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#52665C]">Verified Account Email</dt>
                      <dd className="mt-1 font-medium text-[#0B291F]">{user.email}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#52665C]">Company / Brand</dt>
                      <dd className="mt-1 font-medium text-[#0B291F]">
                        {user.company || 'Not specified'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#52665C]">Client UID</dt>
                      <dd className="mt-1 font-mono text-xs text-[#52665C]">{user.uid}</dd>
                    </div>
                  </dl>
                </div>
              )}

              {tab === 'settings' && (
                <form
                  onSubmit={handleSaveSettings}
                  className="rounded-lg border border-[#123D30]/12 bg-white p-6 space-y-4 max-w-xl"
                >
                  <h2 className="font-display text-lg font-semibold text-[#0B291F]">
                    Account Settings
                  </h2>
                  <div>
                    <label
                      htmlFor="set-name"
                      className="block text-xs font-medium text-[#0B291F]"
                    >
                      Display Name
                    </label>
                    <input
                      id="set-name"
                      type="text"
                      required
                      minLength={2}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm text-[#0B291F]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="set-company"
                      className="block text-xs font-medium text-[#0B291F]"
                    >
                      Brand / Company
                    </label>
                    <input
                      id="set-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm text-[#0B291F]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="set-phone"
                      className="block text-xs font-medium text-[#0B291F]"
                    >
                      Contact Phone (Optional)
                    </label>
                    <input
                      id="set-phone"
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm text-[#0B291F]"
                    />
                  </div>
                  {profileNotice && (
                    <p className="text-xs font-medium text-[#123D30]">{profileNotice}</p>
                  )}
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="min-h-[44px] rounded-md bg-[#123D30] px-5 py-2 text-sm font-semibold text-[#F8F9F5] hover:bg-[#0B291F] cursor-pointer"
                  >
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
