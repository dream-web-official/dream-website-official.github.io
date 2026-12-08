import {
  Briefcase,
  Check,
  DollarSign,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { api, type AdminOverviewResponse } from '../lib/api';
import type {
  PortfolioCategory,
  PortfolioItem,
  PricingPackage,
  ProjectRecord,
  ProjectStatus,
} from '../types/studio';
import { StatusText } from './StatusText';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'customers'
  | 'messages'
  | 'portfolio'
  | 'pricing'
  | 'settings';

interface AdminDashboardProps {
  token: string;
  onDataChanged: () => void;
  onLogout: () => void;
  onBackToSite: () => void;
}

const ALL_STATUSES: ProjectStatus[] = [
  'New Request',
  'Under Review',
  'Accepted',
  'In Progress',
  'Completed',
  'Rejected',
];

const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'Business Websites',
  'E-Commerce Websites',
  'Portfolio Websites',
  'Creative Websites',
  'Landing Pages',
];

export function AdminDashboard({
  token,
  onDataChanged,
  onLogout,
  onBackToSite,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Project filtering & detail editor
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [editStatus, setEditStatus] = useState<ProjectStatus>('New Request');
  const [editNotes, setEditNotes] = useState('');
  const [savingProject, setSavingProject] = useState(false);

  // Portfolio add/edit
  const [newPortName, setNewPortName] = useState('');
  const [newPortCategory, setNewPortCategory] =
    useState<PortfolioCategory>('Business Websites');
  const [newPortDesc, setNewPortDesc] = useState('');
  const [newPortImage, setNewPortImage] = useState('');
  const [newPortUrl, setNewPortUrl] = useState('');
  const [editingPort, setEditingPort] = useState<PortfolioItem | null>(null);

  // Pricing edit
  const [pricingDraft, setPricingDraft] = useState<PricingPackage[]>([]);

  // Settings edit
  const [contactEmail, setContactEmail] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminOverview(token);
      setData(res);
      setPricingDraft(res.pricingPackages);
      setContactEmail(res.settings.contactEmail || '');
      setWhatsappUrl(res.settings.whatsappUrl || '');
      setInstagramUrl(res.settings.instagramUrl || '');
      setLinkedinUrl(res.settings.linkedinUrl || '');
      setGithubUrl(res.settings.githubUrl || '');
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [token]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleSaveProjectUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProject || savingProject) return;
    setSavingProject(true);
    try {
      const res = await api.updateAdminProject(token, selectedProject.projectId, {
        status: editStatus,
        internalNotes: editNotes,
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              projects: prev.projects.map((p) =>
                p.projectId === res.project.projectId ? res.project : p
              ),
            }
          : prev
      );
      setSelectedProject(res.project);
      showToast(`Updated ${res.project.projectId} to ${res.project.status}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update project.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleToggleMessageReviewed = async (id: string, current: boolean) => {
    try {
      const res = await api.updateAdminMessage(token, id, !current);
      setData((prev) =>
        prev
          ? {
              ...prev,
              messages: prev.messages.map((m) => (m.id === id ? res.message : m)),
            }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update inquiry.');
    }
  };

  const handlePortfolioSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingPort) {
        const res = await api.updatePortfolioItem(token, editingPort.id, {
          name: newPortName,
          category: newPortCategory,
          description: newPortDesc,
          imageUrl: newPortImage || undefined,
          livePreviewUrl: newPortUrl || undefined,
        });
        setData((prev) =>
          prev
            ? {
                ...prev,
                portfolio: prev.portfolio.map((item) =>
                  item.id === editingPort.id ? res.item : item
                ),
              }
            : prev
        );
        setEditingPort(null);
        showToast('Portfolio item updated.');
      } else {
        const res = await api.addPortfolioItem(token, {
          name: newPortName,
          category: newPortCategory,
          description: newPortDesc,
          imageUrl: newPortImage || undefined,
          livePreviewUrl: newPortUrl || undefined,
        });
        setData((prev) =>
          prev ? { ...prev, portfolio: [res.item, ...prev.portfolio] } : prev
        );
        showToast('Portfolio item added.');
      }
      setNewPortName('');
      setNewPortDesc('');
      setNewPortImage('');
      setNewPortUrl('');
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Portfolio save failed.');
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    try {
      await api.deletePortfolioItem(token, id);
      setData((prev) =>
        prev ? { ...prev, portfolio: prev.portfolio.filter((p) => p.id !== id) } : prev
      );
      onDataChanged();
      showToast('Portfolio item removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete portfolio item.');
    }
  };

  const handleSavePricing = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.updateAdminPricing(token, pricingDraft);
      setPricingDraft(res.pricingPackages);
      onDataChanged();
      showToast('Pricing packages updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update pricing.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.updateAdminSettings(token, {
        contactEmail,
        whatsappUrl,
        instagramUrl,
        linkedinUrl,
        githubUrl,
      });
      onDataChanged();
      showToast('Studio settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  const filteredProjects =
    data?.projects.filter((p) => {
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.projectId.toLowerCase().includes(q) ||
        p.projectName.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.customerEmail.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    }) || [];

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'projects', label: 'Project Management', icon: FolderKanban },
    { id: 'customers', label: 'Customer Management', icon: Users },
    { id: 'messages', label: 'Message Management', icon: Mail },
    { id: 'portfolio', label: 'Portfolio Management', icon: Briefcase },
    { id: 'pricing', label: 'Pricing Management', icon: DollarSign },
    { id: 'settings', label: 'Studio Settings', icon: Settings },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F8F9F5]">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-64">
          <div className="rounded-lg border border-[#C6A15B]/35 bg-[#0B291F] p-4 text-[#F8F9F5]">
            <div className="border-b border-[#C6A15B]/25 pb-4">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#D8B56C]">
                PRIVATE ADMIN
              </p>
              <p className="mt-1 font-display text-lg font-semibold">DREAM WEB Studio</p>
            </div>

            <nav className="mt-3 flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex min-h-[42px] items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C6A15B] text-[#0B291F]'
                        : 'text-[#F8F9F5]/80 hover:bg-[#123D30] hover:text-[#F8F9F5]'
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
                className="mt-2 flex min-h-[42px] items-center gap-2.5 rounded-md border-t border-[#C6A15B]/20 px-3 pt-3 text-left text-sm font-medium text-red-300 hover:bg-[#123D30] cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Sign Out Admin</span>
              </button>
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#123D30]/10 pb-4">
            <div>
              <p className="text-xs text-[#52665C]">
                Admin Studio /{' '}
                <span className="font-medium text-[#0B291F]">
                  {navItems.find((n) => n.id === tab)?.label}
                </span>
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold text-[#0B291F]">
                {navItems.find((n) => n.id === tab)?.label}
              </h1>
            </div>
            <button
              type="button"
              onClick={onBackToSite}
              className="min-h-[40px] rounded-md border border-[#123D30]/20 bg-white px-4 py-2 text-xs font-semibold text-[#123D30] hover:bg-[#E8EFE7] cursor-pointer"
            >
              View Public Website
            </button>
          </div>

          {toast && (
            <div
              role="status"
              className="mb-5 flex items-center gap-2 rounded-md border border-[#C6A15B] bg-[#E8EFE7] px-4 py-3 text-sm font-medium text-[#0B291F]"
            >
              <Check className="h-4 w-4 text-[#123D30]" />
              <span>{toast}</span>
            </div>
          )}

          {error && (
            <div role="alert" className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          {loading || !data ? (
            <div className="space-y-4">
              <div className="h-28 animate-pulse rounded-lg bg-[#E8EFE7]" />
              <div className="h-56 animate-pulse rounded-lg bg-[#E8EFE7]" />
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
                    {[
                      { label: 'Total Customers', value: data.customers.length },
                      { label: 'Total Projects', value: data.projects.length },
                      {
                        label: 'New Requests',
                        value: data.projects.filter((p) => p.status === 'New Request').length,
                      },
                      {
                        label: 'Pending Review',
                        value: data.projects.filter((p) => p.status === 'Under Review').length,
                      },
                      {
                        label: 'Active Projects',
                        value: data.projects.filter((p) =>
                          ['Accepted', 'In Progress'].includes(p.status)
                        ).length,
                      },
                      {
                        label: 'Completed',
                        value: data.projects.filter((p) => p.status === 'Completed').length,
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-lg border border-[#123D30]/12 bg-white p-4"
                      >
                        <p className="text-xs text-[#52665C]">{stat.label}</p>
                        <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#0B291F]">
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {!data.settings.contactEmail && (
                    <div className="rounded-lg border border-[#C6A15B] bg-[#F2F0E8] p-5 text-sm text-[#0B291F]">
                      <strong>Owner Notification Email Needed:</strong> Configure your Studio
                      Contact Email inside{' '}
                      <button
                        type="button"
                        onClick={() => setTab('settings')}
                        className="font-semibold underline cursor-pointer"
                      >
                        Studio Settings
                      </button>{' '}
                      (and set <code className="font-mono text-xs">RESEND_API_KEY</code> +{' '}
                      <code className="font-mono text-xs">RESEND_FROM_EMAIL</code> on the server)
                      to send automated HTML alerts on new submissions.
                    </div>
                  )}

                  <div className="rounded-lg border border-[#123D30]/12 bg-white p-6">
                    <h2 className="font-display text-lg font-semibold text-[#0B291F]">
                      Latest Project Requests
                    </h2>
                    {data.projects.length === 0 ? (
                      <p className="mt-4 text-sm text-[#52665C]">No project submissions yet.</p>
                    ) : (
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-[#E8EFE7] text-xs text-[#52665C]">
                            <tr>
                              <th className="py-3 pr-4 font-medium">Project ID</th>
                              <th className="py-3 pr-4 font-medium">Client</th>
                              <th className="py-3 pr-4 font-medium">Project</th>
                              <th className="py-3 pr-4 font-medium">Package</th>
                              <th className="py-3 font-medium">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E8EFE7]">
                            {data.projects.slice(0, 6).map((p) => (
                              <tr key={p.projectId} className="hover:bg-[#F8F9F5]">
                                <td className="py-3 pr-4 font-mono text-xs tabular-nums">
                                  {p.projectId}
                                </td>
                                <td className="py-3 pr-4">{p.customerName}</td>
                                <td className="py-3 pr-4 font-medium">{p.projectName}</td>
                                <td className="py-3 pr-4 text-[#52665C]">{p.selectedPackage}</td>
                                <td className="py-3">
                                  <StatusText status={p.status} />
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

              {/* PROJECT MANAGEMENT */}
              {tab === 'projects' && (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <div className="xl:col-span-7 space-y-4">
                    <div className="flex flex-wrap gap-3 rounded-lg border border-[#123D30]/12 bg-white p-4">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#52665C]" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search by Project ID, project, or client..."
                          className="w-full min-h-[40px] rounded-md border border-[#123D30]/20 pl-9 pr-3 text-sm"
                        />
                      </div>
                      <select
                        value={statusFilter}
                        onChange={(e) =>
                          setStatusFilter(e.target.value as 'All' | ProjectStatus)
                        }
                        className="min-h-[40px] rounded-md border border-[#123D30]/20 bg-white px-3 text-sm"
                      >
                        <option value="All">All Statuses</option>
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-3">
                      {filteredProjects.length === 0 ? (
                        <div className="rounded-lg border border-[#123D30]/12 bg-white p-8 text-center text-sm text-[#52665C]">
                          No matching projects found.
                        </div>
                      ) : (
                        filteredProjects.map((p) => (
                          <button
                            key={p.projectId}
                            type="button"
                            onClick={() => {
                              setSelectedProject(p);
                              setEditStatus(p.status);
                              setEditNotes(p.internalNotes || '');
                            }}
                            className={`w-full rounded-lg border p-5 text-left transition-colors cursor-pointer ${
                              selectedProject?.projectId === p.projectId
                                ? 'border-[#C6A15B] bg-[#F2F0E8]'
                                : 'border-[#123D30]/12 bg-white hover:border-[#C6A15B]/60'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-xs tabular-nums text-[#52665C]">
                                {p.projectId} · {new Date(p.createdAt).toLocaleDateString()}
                              </span>
                              <StatusText status={p.status} />
                            </div>
                            <p className="mt-1.5 font-display text-base font-semibold text-[#0B291F]">
                              {p.projectName}
                            </p>
                            <p className="mt-1 text-xs text-[#52665C]">
                              {p.customerName} ({p.customerEmail}) · {p.selectedPackage} (
                              {p.budget})
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="xl:col-span-5">
                    {selectedProject ? (
                      <form
                        onSubmit={handleSaveProjectUpdate}
                        className="rounded-lg border border-[#123D30]/12 bg-white p-6 space-y-4"
                      >
                        <div className="border-b border-[#E8EFE7] pb-4">
                          <p className="font-mono text-xs tabular-nums text-[#52665C]">
                            {selectedProject.projectId}
                          </p>
                          <h2 className="mt-1 font-display text-xl font-semibold text-[#0B291F]">
                            {selectedProject.projectName}
                          </h2>
                          <p className="mt-1 text-xs text-[#52665C]">
                            Client: {selectedProject.customerName} ({selectedProject.customerEmail})
                          </p>
                        </div>

                        <div className="text-sm space-y-2">
                          <p>
                            <strong>Type:</strong> {selectedProject.projectType}
                          </p>
                          <p>
                            <strong>Package / Budget:</strong> {selectedProject.selectedPackage} (
                            {selectedProject.budget})
                          </p>
                          <p>
                            <strong>Email Alert:</strong> {selectedProject.emailNotificationStatus}
                          </p>
                          {selectedProject.referenceUrl && (
                            <p>
                              <strong>Reference:</strong>{' '}
                              <a
                                href={selectedProject.referenceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#123D30] underline"
                              >
                                {selectedProject.referenceUrl}
                              </a>
                            </p>
                          )}
                          <div className="rounded-md bg-[#F8F9F5] p-3 text-xs leading-relaxed text-[#0B291F]">
                            {selectedProject.description}
                          </div>
                          {selectedProject.requiredFeatures.length > 0 && (
                            <p className="text-xs text-[#52665C]">
                              Features: {selectedProject.requiredFeatures.join(', ')}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="adm-proj-status"
                            className="block text-xs font-medium text-[#0B291F]"
                          >
                            Update Project Status
                          </label>
                          <select
                            id="adm-proj-status"
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as ProjectStatus)}
                            className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 bg-white px-3 text-sm"
                          >
                            {ALL_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="adm-proj-notes"
                            className="block text-xs font-medium text-[#0B291F]"
                          >
                            Internal Studio Notes
                          </label>
                          <textarea
                            id="adm-proj-notes"
                            rows={3}
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Private studio notes (not shown to customer)..."
                            className="mt-1 w-full rounded-md border border-[#123D30]/20 p-3 text-sm"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={savingProject}
                          className="w-full min-h-[44px] rounded-md bg-[#123D30] px-4 py-2 text-sm font-semibold text-[#F8F9F5] hover:bg-[#0B291F] cursor-pointer"
                        >
                          {savingProject ? 'Saving Update...' : 'Save Status & Notes'}
                        </button>
                      </form>
                    ) : (
                      <div className="rounded-lg border border-[#123D30]/12 bg-white p-8 text-center text-sm text-[#52665C]">
                        Select a project from the list to inspect details, update its status, or
                        add internal notes.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* CUSTOMER MANAGEMENT */}
              {tab === 'customers' && (
                <div className="rounded-lg border border-[#123D30]/12 bg-white p-6 overflow-x-auto">
                  {data.customers.length === 0 ? (
                    <p className="text-sm text-[#52665C]">No registered customers yet.</p>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#E8EFE7] text-xs text-[#52665C]">
                        <tr>
                          <th className="py-3 pr-4 font-medium">Customer Name</th>
                          <th className="py-3 pr-4 font-medium">Email</th>
                          <th className="py-3 pr-4 font-medium">UID</th>
                          <th className="py-3 pr-4 font-medium">Projects</th>
                          <th className="py-3 font-medium">Joined</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8EFE7]">
                        {data.customers.map((c) => {
                          const count = data.projects.filter(
                            (p) => p.customerUid === c.uid
                          ).length;
                          return (
                            <tr key={c.uid}>
                              <td className="py-3 pr-4 font-medium text-[#0B291F]">
                                {c.displayName}
                              </td>
                              <td className="py-3 pr-4 text-[#52665C]">{c.email}</td>
                              <td className="py-3 pr-4 font-mono text-xs text-[#52665C]">
                                {c.uid}
                              </td>
                              <td className="py-3 pr-4 font-mono tabular-nums">{count}</td>
                              <td className="py-3 font-mono text-xs tabular-nums text-[#52665C]">
                                {new Date(c.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* MESSAGE MANAGEMENT */}
              {tab === 'messages' && (
                <div className="space-y-4">
                  {data.messages.length === 0 ? (
                    <div className="rounded-lg border border-[#123D30]/12 bg-white p-8 text-center text-sm text-[#52665C]">
                      No contact inquiries received yet.
                    </div>
                  ) : (
                    data.messages.map((m) => (
                      <article
                        key={m.id}
                        className="rounded-lg border border-[#123D30]/12 bg-white p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-xs text-[#52665C]">
                              {m.name} · {m.email} ·{' '}
                              <span className="font-mono tabular-nums">
                                {new Date(m.createdAt).toLocaleString()}
                              </span>
                            </p>
                            <h3 className="mt-1 font-display text-lg font-semibold text-[#0B291F]">
                              {m.subject}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleMessageReviewed(m.id, m.reviewed)}
                            className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                              m.reviewed
                                ? 'bg-[#E8EFE7] text-[#123D30]'
                                : 'bg-[#123D30] text-[#F8F9F5]'
                            }`}
                          >
                            {m.reviewed ? 'Reviewed' : 'Mark as Reviewed'}
                          </button>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-[#52665C] whitespace-pre-wrap">
                          {m.message}
                        </p>
                      </article>
                    ))
                  )}
                </div>
              )}

              {/* PORTFOLIO MANAGEMENT */}
              {tab === 'portfolio' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handlePortfolioSubmit}
                    className="lg:col-span-5 rounded-lg border border-[#123D30]/12 bg-white p-6 space-y-4 h-fit"
                  >
                    <h2 className="font-display text-lg font-semibold text-[#0B291F]">
                      {editingPort ? 'Edit Portfolio Item' : 'Add Portfolio Item'}
                    </h2>
                    <div>
                      <label className="block text-xs font-medium text-[#0B291F]">
                        Project Name
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={newPortName}
                        onChange={(e) => setNewPortName(e.target.value)}
                        className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0B291F]">Category</label>
                      <select
                        value={newPortCategory}
                        onChange={(e) =>
                          setNewPortCategory(e.target.value as PortfolioCategory)
                        }
                        className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 bg-white px-3 text-sm"
                      >
                        {PORTFOLIO_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0B291F]">
                        Short Description
                      </label>
                      <textarea
                        required
                        rows={3}
                        minLength={10}
                        value={newPortDesc}
                        onChange={(e) => setNewPortDesc(e.target.value)}
                        className="mt-1 w-full rounded-md border border-[#123D30]/20 p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0B291F]">
                        Image URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={newPortImage}
                        onChange={(e) => setNewPortImage(e.target.value)}
                        placeholder="https://..."
                        className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0B291F]">
                        Live Preview URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={newPortUrl}
                        onChange={(e) => setNewPortUrl(e.target.value)}
                        placeholder="https://..."
                        className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md bg-[#123D30] px-4 py-2 text-sm font-semibold text-[#F8F9F5] cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>{editingPort ? 'Save Changes' : 'Add Item'}</span>
                      </button>
                      {editingPort && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPort(null);
                            setNewPortName('');
                            setNewPortDesc('');
                            setNewPortImage('');
                            setNewPortUrl('');
                          }}
                          className="min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {data.portfolio.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-4 rounded-lg border border-[#123D30]/12 bg-white p-5"
                      >
                        <div>
                          <p className="text-xs text-[#52665C]">{item.category}</p>
                          <h3 className="mt-1 font-display text-base font-semibold text-[#0B291F]">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-sm text-[#52665C]">{item.description}</p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPort(item);
                              setNewPortName(item.name);
                              setNewPortCategory(item.category);
                              setNewPortDesc(item.description);
                              setNewPortImage(item.imageUrl || '');
                              setNewPortUrl(
                                item.livePreviewUrl && !item.livePreviewUrl.startsWith('#')
                                  ? item.livePreviewUrl
                                  : ''
                              );
                            }}
                            className="min-h-[36px] rounded-md border border-[#123D30]/20 px-3 text-xs font-medium text-[#123D30] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePortfolio(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="inline-flex min-h-[36px] items-center justify-center rounded-md border border-red-200 px-2.5 text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PRICING MANAGEMENT */}
              {tab === 'pricing' && (
                <form onSubmit={handleSavePricing} className="space-y-6">
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {pricingDraft.map((pkg, idx) => (
                      <div
                        key={pkg.id}
                        className="rounded-lg border border-[#123D30]/12 bg-white p-6 space-y-4"
                      >
                        <h3 className="font-display text-lg font-semibold text-[#0B291F]">
                          {pkg.name}
                        </h3>
                        <div>
                          <label className="block text-xs font-medium text-[#0B291F]">
                            Price (USD)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={100000}
                            value={pkg.price}
                            onChange={(e) => {
                              const val = Number(e.target.value) || 0;
                              setPricingDraft((prev) =>
                                prev.map((p, i) => (i === idx ? { ...p, price: val } : p))
                              );
                            }}
                            className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#0B291F]">
                            Delivery Estimate
                          </label>
                          <input
                            type="text"
                            value={pkg.deliveryEstimate}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPricingDraft((prev) =>
                                prev.map((p, i) =>
                                  i === idx ? { ...p, deliveryEstimate: val } : p
                                )
                              );
                            }}
                            className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#0B291F]">
                            Description
                          </label>
                          <textarea
                            rows={2}
                            value={pkg.description}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPricingDraft((prev) =>
                                prev.map((p, i) => (i === idx ? { ...p, description: val } : p))
                              );
                            }}
                            className="mt-1 w-full rounded-md border border-[#123D30]/20 p-3 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#0B291F]">
                            Features (one per line)
                          </label>
                          <textarea
                            rows={4}
                            value={pkg.features.join('\n')}
                            onChange={(e) => {
                              const feats = e.target.value.split('\n');
                              setPricingDraft((prev) =>
                                prev.map((p, i) => (i === idx ? { ...p, features: feats } : p))
                              );
                            }}
                            className="mt-1 w-full rounded-md border border-[#123D30]/20 p-3 text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-md bg-[#123D30] px-6 py-2.5 text-sm font-semibold text-[#F8F9F5] hover:bg-[#0B291F] cursor-pointer"
                  >
                    Save Pricing Configuration
                  </button>
                </form>
              )}

              {/* STUDIO SETTINGS */}
              {tab === 'settings' && (
                <form
                  onSubmit={handleSaveSettings}
                  className="max-w-xl rounded-lg border border-[#123D30]/12 bg-white p-6 space-y-4"
                >
                  <h2 className="font-display text-lg font-semibold text-[#0B291F]">
                    Studio Contact & Links
                  </h2>
                  <p className="text-xs text-[#52665C]">
                    Leave social or WhatsApp links empty to hide them on the public site. Resend
                    API status:{' '}
                    <strong>{data.settings.emailConfigured ? 'Configured' : 'Needs env vars'}</strong>
                  </p>

                  <div>
                    <label className="block text-xs font-medium text-[#0B291F]">
                      Studio Owner & Contact Email
                    </label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="owner@yourdomain.com"
                      className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#0B291F]">
                      WhatsApp Contact Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={whatsappUrl}
                      onChange={(e) => setWhatsappUrl(e.target.value)}
                      placeholder="https://wa.me/..."
                      className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#0B291F]">
                      Instagram URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      placeholder="https://instagram.com/..."
                      className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#0B291F]">
                      LinkedIn URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                      className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#0B291F]">
                      GitHub URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className="mt-1 w-full min-h-[42px] rounded-md border border-[#123D30]/20 px-3 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="min-h-[44px] rounded-md bg-[#123D30] px-6 py-2.5 text-sm font-semibold text-[#F8F9F5] hover:bg-[#0B291F] cursor-pointer"
                  >
                    Save Studio Settings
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
