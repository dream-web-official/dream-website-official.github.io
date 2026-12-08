import type {
  ContactMessage,
  PortfolioCategory,
  PortfolioItem,
  PricingPackage,
  ProjectRecord,
  ProjectStatus,
  ProjectType,
  PublicSettings,
  StudioNotification,
  UserProfile,
} from '../types/studio';

export interface BootstrapResponse {
  pricingPackages: PricingPackage[];
  portfolio: PortfolioItem[];
  settings: PublicSettings;
}

export interface AdminOverviewResponse {
  projects: ProjectRecord[];
  customers: UserProfile[];
  messages: ContactMessage[];
  portfolio: PortfolioItem[];
  pricingPackages: PricingPackage[];
  settings: Omit<PublicSettings, 'googleAuthConfigured'>;
}

async function request<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Request failed');
  }
  return data as T;
}

export const api = {
  getBootstrap: () => request<BootstrapResponse>('/api/public/bootstrap'),

  register: (payload: {
    displayName: string;
    email: string;
    password: string;
    company?: string;
  }) =>
    request<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: (token: string) =>
    request<{ user: UserProfile; ownerEmail?: string }>('/api/auth/me', {}, token),

  updateProfile: (
    token: string,
    payload: { displayName: string; company: string; phone: string }
  ) =>
    request<{ user: UserProfile }>(
      '/api/auth/profile',
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  getAdminStatus: () =>
    request<{ configured: boolean; viaEnv: boolean; ownerEmailConfigured: boolean }>(
      '/api/admin/status'
    ),

  claimAdmin: (payload: { passcode: string; ownerEmail?: string }) =>
    request<{ token: string; user: UserProfile }>('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginAdmin: (payload: { passcode: string }) =>
    request<{ token: string; user: UserProfile }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getCustomerDashboard: (token: string) =>
    request<{ projects: ProjectRecord[]; notifications: StudioNotification[] }>(
      '/api/customer/dashboard',
      {},
      token
    ),

  markNotificationRead: (token: string, id: string) =>
    request<{ ok: boolean }>(
      `/api/customer/notifications/${encodeURIComponent(id)}/read`,
      { method: 'PATCH' },
      token
    ),

  submitProject: (
    token: string,
    payload: {
      projectName: string;
      projectType: ProjectType;
      selectedPackage: string;
      budget: string;
      description: string;
      requiredFeatures: string[];
      referenceUrl?: string;
      idempotencyKey: string;
    }
  ) =>
    request<{ project: ProjectRecord }>(
      '/api/projects',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  sendContact: (payload: { name: string; email: string; subject: string; message: string }) =>
    request<{ message: ContactMessage }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminOverview: (token: string) =>
    request<AdminOverviewResponse>('/api/admin/overview', {}, token),

  updateAdminProject: (
    token: string,
    projectId: string,
    payload: { status?: ProjectStatus; internalNotes?: string }
  ) =>
    request<{ project: ProjectRecord }>(
      `/api/admin/projects/${encodeURIComponent(projectId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  updateAdminMessage: (token: string, id: string, reviewed: boolean) =>
    request<{ message: ContactMessage }>(
      `/api/admin/messages/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ reviewed }) },
      token
    ),

  addPortfolioItem: (
    token: string,
    payload: {
      name: string;
      category: PortfolioCategory;
      description: string;
      imageUrl?: string;
      livePreviewUrl?: string;
    }
  ) =>
    request<{ item: PortfolioItem }>(
      '/api/admin/portfolio',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updatePortfolioItem: (
    token: string,
    id: string,
    payload: {
      name?: string;
      category?: PortfolioCategory;
      description?: string;
      imageUrl?: string;
      livePreviewUrl?: string;
    }
  ) =>
    request<{ item: PortfolioItem }>(
      `/api/admin/portfolio/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  deletePortfolioItem: (token: string, id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/portfolio/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  updateAdminPricing: (token: string, packages: PricingPackage[]) =>
    request<{ pricingPackages: PricingPackage[] }>(
      '/api/admin/pricing',
      { method: 'PUT', body: JSON.stringify({ packages }) },
      token
    ),

  updateAdminSettings: (
    token: string,
    payload: {
      contactEmail: string;
      whatsappUrl: string;
      instagramUrl: string;
      linkedinUrl: string;
      githubUrl: string;
    }
  ) =>
    request<{ settings: Omit<PublicSettings, 'googleAuthConfigured' | 'emailConfigured'> }>(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    ),
};
