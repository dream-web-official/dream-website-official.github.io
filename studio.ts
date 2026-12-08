export type ProjectStatus =
  | 'New Request'
  | 'Under Review'
  | 'Accepted'
  | 'In Progress'
  | 'Completed'
  | 'Rejected';

export type ProjectType =
  | 'Business Website'
  | 'E-Commerce Website'
  | 'Portfolio Website'
  | 'Landing Page'
  | 'Custom Web Development';

export type PortfolioCategory =
  | 'Business Websites'
  | 'E-Commerce Websites'
  | 'Portfolio Websites'
  | 'Creative Websites'
  | 'Landing Pages';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'customer' | 'admin';
  company?: string;
  phone?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface PricingPackage {
  id: 'starter' | 'standard' | 'premium';
  name: string;
  price: number;
  deliveryEstimate: string;
  description: string;
  features: string[];
  isPopular?: boolean;
}

export interface PortfolioItem {
  id: string;
  name: string;
  category: PortfolioCategory;
  description: string;
  imageUrl?: string;
  livePreviewUrl?: string;
  isConceptDemo: boolean;
  createdAt: string;
}

export interface ProjectRecord {
  projectId: string;
  customerUid: string;
  customerName: string;
  customerEmail: string;
  projectName: string;
  projectType: ProjectType;
  selectedPackage: string;
  budget: string;
  description: string;
  requiredFeatures: string[];
  referenceUrl?: string;
  status: ProjectStatus;
  internalNotes?: string;
  emailNotificationStatus: 'sent' | 'failed' | 'unconfigured';
  emailNotificationDetail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  reviewed: boolean;
  emailNotificationStatus: 'sent' | 'failed' | 'unconfigured';
  createdAt: string;
}

export interface StudioNotification {
  id: string;
  recipientUid: string;
  projectId?: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface PublicSettings {
  contactEmail: string;
  whatsappUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  googleAuthConfigured: boolean;
  emailConfigured: boolean;
}
