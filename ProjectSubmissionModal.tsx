import { CheckCircle2, Plus, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type { PricingPackage, ProjectRecord, ProjectType, UserProfile } from '../types/studio';

interface ProjectSubmissionModalProps {
  open: boolean;
  token: string | null;
  user: UserProfile | null;
  pricingPackages: PricingPackage[];
  initialPackageName?: string;
  initialProjectType?: ProjectType;
  onClose: () => void;
  onSubmitted: (project: ProjectRecord) => void;
  onGoToDashboard: () => void;
}

const PROJECT_TYPES: ProjectType[] = [
  'Business Website',
  'E-Commerce Website',
  'Portfolio Website',
  'Landing Page',
  'Custom Web Development',
];

const FEATURE_SUGGESTIONS = [
  'Responsive Mobile Layout',
  'Contact & Lead Form',
  'Product Catalog',
  'SEO Metadata Setup',
  'Client Dashboard',
  'Blog / Editorial Section',
];

export function ProjectSubmissionModal({
  open,
  token,
  user,
  pricingPackages,
  initialPackageName,
  initialProjectType,
  onClose,
  onSubmitted,
  onGoToDashboard,
}: ProjectSubmissionModalProps) {
  const [projectName, setProjectName] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>(
    initialProjectType || 'Business Website'
  );
  const [selectedPackage, setSelectedPackage] = useState(
    initialPackageName || pricingPackages[1]?.name || 'Standard Package'
  );
  const [budget, setBudget] = useState('');
  const [description, setDescription] = useState('');
  const [featureInput, setFeatureInput] = useState('');
  const [requiredFeatures, setRequiredFeatures] = useState<string[]>([
    'Responsive Mobile Layout',
  ]);
  const [referenceUrl, setReferenceUrl] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedProject, setSubmittedProject] = useState<ProjectRecord | null>(null);

  useEffect(() => {
    if (!open) return;
    const pkgName = initialPackageName || pricingPackages[1]?.name || 'Standard Package';
    const matched = pricingPackages.find((p) => p.name === pkgName);
    setSelectedPackage(pkgName);
    setBudget(matched ? `$${matched.price}` : '$40');
    setProjectType(initialProjectType || 'Business Website');
    setSubmittedProject(null);
    setError('');
    setIdempotencyKey(`${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  }, [open, initialPackageName, initialProjectType, pricingPackages]);

  if (!open || !user || !token) return null;

  const toggleFeature = (feat: string) => {
    setRequiredFeatures((prev) =>
      prev.includes(feat) ? prev.filter((item) => item !== feat) : [...prev, feat]
    );
  };

  const addCustomFeature = () => {
    const trimmed = featureInput.trim();
    if (!trimmed || requiredFeatures.includes(trimmed)) return;
    setRequiredFeatures((prev) => [...prev, trimmed.slice(0, 80)]);
    setFeatureInput('');
  };

  const handlePackageChange = (pkgName: string) => {
    setSelectedPackage(pkgName);
    const found = pricingPackages.find((p) => p.name === pkgName);
    if (found) {
      setBudget(`$${found.price}`);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await api.submitProject(token, {
        projectName,
        projectType,
        selectedPackage,
        budget,
        description,
        requiredFeatures,
        referenceUrl: referenceUrl.trim() || undefined,
        idempotencyKey,
      });
      setSubmittedProject(res.project);
      onSubmitted(res.project);
      setProjectName('');
      setDescription('');
      setReferenceUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit project.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="my-8 w-full max-w-2xl rounded-lg border border-[#C6A15B]/45 bg-white p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E8EFE7] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A15B]">
              START PROJECT BRIEF
            </p>
            <h2
              id="project-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#0B291F]"
            >
              {submittedProject ? 'Project Request Received' : 'Tell Us About Your Website'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project submission form"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#52665C] hover:bg-[#E8EFE7] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submittedProject ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-lg border border-[#123D30]/15 bg-[#E8EFE7] p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#123D30]" />
                <div>
                  <p className="text-sm font-semibold text-[#0B291F]">
                    Saved under Project ID{' '}
                    <span className="font-mono tabular-nums">{submittedProject.projectId}</span>
                  </p>
                  <p className="mt-1 text-sm text-[#52665C]">
                    Your request for <strong>{submittedProject.projectName}</strong> is now in your
                    Customer Dashboard with status <strong>{submittedProject.status}</strong>.
                  </p>
                  <p className="mt-2 text-xs text-[#52665C]">
                    Studio Email Notification:{' '}
                    {submittedProject.emailNotificationStatus === 'sent'
                      ? 'Delivered to studio owner.'
                      : submittedProject.emailNotificationStatus === 'unconfigured'
                        ? 'Email delivery is not configured yet (RESEND_API_KEY / STUDIO_OWNER_EMAIL), so your submission was recorded directly in the studio database.'
                        : 'Email alert failed, but your project was saved safely in the studio database.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-md border border-[#123D30]/20 px-4 py-2 text-sm font-medium text-[#52665C] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToDashboard();
                }}
                className="min-h-[44px] rounded-md bg-[#123D30] px-5 py-2 text-sm font-semibold text-[#F8F9F5] hover:bg-[#0B291F] cursor-pointer"
              >
                Track in My Projects
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#52665C]">Customer Name</label>
                <input
                  type="text"
                  readOnly
                  value={user.displayName}
                  className="mt-1 w-full min-h-[42px] rounded-md border border-[#E8EFE7] bg-[#F8F9F5] px-3.5 text-sm text-[#52665C]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#52665C]">
                  Account Email
                </label>
                <input
                  type="email"
                  readOnly
                  value={user.email}
                  className="mt-1 w-full min-h-[42px] rounded-md border border-[#E8EFE7] bg-[#F8F9F5] px-3.5 text-sm text-[#52665C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-name"
                  className="block text-xs font-medium text-[#0B291F]"
                >
                  Project Name
                </label>
                <input
                  id="proj-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g., Aurelia Bakery Storefront"
                  className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-type"
                  className="block text-xs font-medium text-[#0B291F]"
                >
                  Project Type
                </label>
                <select
                  id="proj-type"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value as ProjectType)}
                  className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 bg-white px-3 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                >
                  {PROJECT_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-pkg"
                  className="block text-xs font-medium text-[#0B291F]"
                >
                  Selected Package
                </label>
                <select
                  id="proj-pkg"
                  value={selectedPackage}
                  onChange={(e) => handlePackageChange(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 bg-white px-3 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                >
                  {pricingPackages.map((pkg) => (
                    <option key={pkg.id} value={pkg.name}>
                      {pkg.name} (${pkg.price})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="proj-budget"
                  className="block text-xs font-medium text-[#0B291F]"
                >
                  Budget
                </label>
                <input
                  id="proj-budget"
                  type="text"
                  required
                  maxLength={60}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="$40"
                  className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm tabular-nums text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="proj-desc"
                className="block text-xs font-medium text-[#0B291F]"
              >
                Project Description
              </label>
              <textarea
                id="proj-desc"
                required
                rows={4}
                minLength={10}
                maxLength={3000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your business, pages needed, style preferences, and timeline..."
                className="mt-1 w-full rounded-md border border-[#123D30]/20 p-3.5 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#0B291F]">Required Features</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {FEATURE_SUGGESTIONS.map((feat) => {
                  const selected = requiredFeatures.includes(feat);
                  return (
                    <button
                      key={feat}
                      type="button"
                      onClick={() => toggleFeature(feat)}
                      className={`min-h-[36px] rounded-md border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#123D30] bg-[#123D30] text-[#F8F9F5]'
                          : 'border-[#123D30]/20 bg-[#F8F9F5] text-[#52665C] hover:text-[#0B291F]'
                      }`}
                    >
                      {feat}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  placeholder="Add custom feature (e.g., Appointment Booking)"
                  className="flex-1 min-h-[40px] rounded-md border border-[#123D30]/20 px-3 text-xs text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addCustomFeature}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-[#123D30]/20 bg-[#E8EFE7] px-3 text-xs font-semibold text-[#123D30] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
              {requiredFeatures.length > 0 && (
                <p className="mt-2 text-xs text-[#52665C]">
                  Selected: {requiredFeatures.join(' · ')}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="proj-ref" className="block text-xs font-medium text-[#0B291F]">
                Reference Website URL (Optional)
              </label>
              <input
                id="proj-ref"
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                placeholder="https://example.com"
                className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E8EFE7] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-md border border-[#123D30]/20 px-4 py-2 text-sm font-medium text-[#52665C] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] rounded-md bg-[#123D30] px-6 py-2 text-sm font-semibold text-[#F8F9F5] hover:bg-[#0B291F] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting Project...' : 'Submit Project Brief'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
