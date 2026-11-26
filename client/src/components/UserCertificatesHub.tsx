'use client';

import React, { useState, useEffect } from 'react';
import {
  Award,
  FileText,
  Plus,
  Printer,
  Download,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Search,
  ExternalLink,
  ShieldCheck,
  Calendar,
  User as UserIcon,
  X,
  FileCheck,
  Loader2,
  Building,
  Sparkles,
  Eye,
  Check,
  Edit3
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { generateQrSvg } from '../utils/qr';

interface CertificateItem {
  _id: string;
  userId: any;
  employeeId: string;
  fullName: string;
  certificateType: string;
  title: string;
  issueDate: string;
  effectiveDate: string;
  content: string;
  issuedByName: string;
  issuedByRole: string;
  status: string;
  verificationCode: string;
  metadata?: {
    designation?: string;
    department?: string;
    joiningDate?: string;
    relievingDate?: string;
    reason?: string;
    notes?: string;
  };
  createdAt: string;
}

interface UserCertificatesHubProps {
  currentUser: any;
  isStaff: boolean;
  allUsersList?: any[];
}

export default function UserCertificatesHub({
  currentUser,
  isStaff,
  allUsersList = [],
}: UserCertificatesHubProps) {
  const [subTab, setSubTab] = useState<'my' | 'admin'>('my');
  const [myCertificates, setMyCertificates] = useState<CertificateItem[]>([]);
  const [allCertificates, setAllCertificates] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  // Preview / Print Modal
  const [previewCert, setPreviewCert] = useState<CertificateItem | null>(null);
  const [qrSvg, setQrSvg] = useState<string>('');

  // Issue Certificate Modal
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issuingLoading, setIssuingLoading] = useState(false);
  const [selectedTargetUserIds, setSelectedTargetUserIds] = useState<string[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [certFormData, setCertFormData] = useState({
    certificateType: 'noc_letter',
    title: 'No Objection Certificate (NoC)',
    issueDate: new Date().toISOString().split('T')[0],
    effectiveDate: new Date().toISOString().split('T')[0],
    content: '',
    designation: '',
    department: 'Engineering & Operations',
    relievingDate: '',
    reason: '',
  });

  // Edit Certificate Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificateItem | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editFormData, setEditFormData] = useState({
    title: '',
    certificateType: 'noc_letter',
    issueDate: '',
    effectiveDate: '',
    content: '',
    designation: '',
    department: 'Engineering & Operations',
    relievingDate: '',
    reason: '',
  });

  useEffect(() => {
    fetchCertificates();
  }, [subTab]);

  const fetchCertificates = async () => {
    setLoading(true);
    setError('');
    try {
      if (subTab === 'my') {
        const data = await apiRequest('/certificates/my');
        setMyCertificates(data || []);
      } else if (isStaff && subTab === 'admin') {
        const data = await apiRequest('/certificates/all');
        setAllCertificates(data || []);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve certificates.');
    } finally {
      setLoading(false);
    }
  };

  // Generate QR & manage body class when previewing
  useEffect(() => {
    if (previewCert) {
      if (typeof document !== 'undefined') {
        document.body.classList.add('certificate-preview-active');
      }
      const verifyUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/verify?id=${encodeURIComponent(previewCert.verificationCode)}&type=certificate`
          : `https://connect.markdot.com/verify?id=${encodeURIComponent(previewCert.verificationCode)}&type=certificate`;
      try {
        const svg = generateQrSvg(verifyUrl, 84, '#0f172a', '#ffffff');
        setQrSvg(svg);
      } catch (e) {
        console.error('Error generating certificate QR:', e);
      }
    } else {
      if (typeof document !== 'undefined') {
        document.body.classList.remove('certificate-preview-active');
      }
      setQrSvg('');
    }

    return () => {
      if (typeof document !== 'undefined') {
        document.body.classList.remove('certificate-preview-active');
      }
    };
  }, [previewCert]);

  // Template generator
  const generateTemplateContent = (type: string, user?: any) => {
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const joining = user?.joiningDate
      ? new Date(user.joiningDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : '{{joiningDate}}';
    const relieving = certFormData.relievingDate
      ? new Date(certFormData.relievingDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : today;

    const empName = user?.fullName || '{{fullName}}';
    const empId = user?.employeeId || '{{employeeId}}';
    const role = user?.jobTitle || certFormData.designation || '{{jobTitle}}';

    switch (type) {
      case 'noc_letter':
        return `TO WHOMSOEVER IT MAY CONCERN\n\nThis is to certify that ${empName} (Employee ID: ${empId}) has been in bona fide employment with Markdot Intellect Inc. as ${role} since ${joining}.\n\nThis Organization confirms that it has NO OBJECTION to their applications, official verifications, external academic endeavors, passport/visa documentation, or career advancement opportunities.\n\nDuring their tenure with our organization, their professional conduct, character, and dedication to responsibilities have been found exemplary. We take pleasure in issuing this certificate and wish them continued success in all their future endeavors.`;

      case 'relieving_letter':
        return `TO WHOMSOEVER IT MAY CONCERN\n\nThis is to formally acknowledge and confirm that ${empName} (Employee ID: ${empId}), who served with Markdot Intellect Inc. in the capacity of ${role}, has been formally relieved from all official employment obligations, operational duties, and company responsibilities effective as of the close of business on ${relieving}.\n\nWe hereby confirm that all official equipment, proprietary credentials, company assets, and internal handover tasks have been verified, settled, and accounted for in complete accordance with company compliance policies. There are no outstanding financial, contractual, or intellectual dues against their name.\n\nWe express our sincere appreciation for their contributions and professional commitment throughout their period of service and extend our best wishes for their prospective career milestones.`;

      case 'experience_letter':
        return `SERVICE & EXPERIENCE CERTIFICATE\n\nThis is to certify that ${empName} (Employee ID: ${empId}) was engaged with Markdot Intellect Inc. from ${joining} to ${relieving}.\n\nDuring their tenure with our firm, they operated as ${role} within the ${certFormData.department || 'Operations'} Division. Their daily responsibilities entailed technical execution, team collaboration, and adherence to high quality standards.\n\nThroughout their period of service, we observed ${empName} to be diligent, conscientious, technically proficient, and highly professional. Their integrity and workplace conduct have consistently met with our full satisfaction.\n\nThis certificate is issued upon their formal request without any liability on the part of the issuing authority. We wish them success and prosperity in all future career undertakings.`;

      case 'bonafide_letter':
        return `BONA FIDE EMPLOYMENT CERTIFICATE\n\nThis is to certify that ${empName} (Employee ID: ${empId}) is currently a bona fide, regular employee of Markdot Intellect Inc., working as ${role} in our ${certFormData.department || 'Operations'} department since ${joining}.\n\nTheir employment with the company is active and in good standing. This certificate is issued at the request of the employee for official identification, banking, residential, or administrative verification purposes only.`;

      default:
        return `CERTIFICATE OF RECORD\n\nThis is to certify that ${empName} (Employee ID: ${empId}) is associated with Markdot Intellect Inc. as ${role}.\n\nThis document serves as an official institutional attestation of their credentials and service records.`;
    }
  };

  const handleToggleUserSelection = (userId: string) => {
    const isSelected = selectedTargetUserIds.includes(userId);
    const next = isSelected
      ? selectedTargetUserIds.filter((id) => id !== userId)
      : [...selectedTargetUserIds, userId];
    setSelectedTargetUserIds(next);

    // If exactly 1 user is selected, customize preview with their data
    if (next.length === 1) {
      const target = allUsersList.find((u) => u._id === next[0]);
      if (target) {
        setCertFormData((prev) => ({
          ...prev,
          designation: target.jobTitle || prev.designation,
          content: generateTemplateContent(prev.certificateType, target),
        }));
      }
    } else if (next.length > 1 && selectedTargetUserIds.length <= 1) {
      // Revert to placeholder template for batch
      setCertFormData((prev) => ({
        ...prev,
        content: generateTemplateContent(prev.certificateType, null),
      }));
    }
  };

  const handleSelectAllUsers = () => {
    const allIds = allUsersList.map((u) => u._id);
    setSelectedTargetUserIds(allIds);
    setCertFormData((prev) => ({
      ...prev,
      content: generateTemplateContent(prev.certificateType, null),
    }));
  };

  const handleClearUserSelection = () => {
    setSelectedTargetUserIds([]);
  };

  const handleTypeChange = (newType: string) => {
    let newTitle = 'No Objection Certificate (NoC)';
    if (newType === 'relieving_letter') newTitle = 'Official Relieving Letter';
    if (newType === 'experience_letter') newTitle = 'Certificate of Experience & Service';
    if (newType === 'bonafide_letter') newTitle = 'Bonafide Employee Certificate';
    if (newType === 'custom_certificate') newTitle = 'Official Institutional Certificate';

    const target = selectedTargetUserIds.length === 1
      ? allUsersList.find((u) => u._id === selectedTargetUserIds[0])
      : null;

    setCertFormData((prev) => ({
      ...prev,
      certificateType: newType,
      title: newTitle,
      content: generateTemplateContent(newType, target),
    }));
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTargetUserIds.length === 0) {
      setError('Please select at least one employee.');
      return;
    }
    if (!certFormData.content.trim()) {
      setError('Please provide document content.');
      return;
    }

    setIssuingLoading(true);
    setError('');
    try {
      const res = await apiRequest('/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userIds: selectedTargetUserIds,
          certificateType: certFormData.certificateType,
          title: certFormData.title,
          content: certFormData.content,
          issueDate: certFormData.issueDate,
          effectiveDate: certFormData.effectiveDate,
          metadata: {
            designation: certFormData.designation,
            department: certFormData.department,
            relievingDate: certFormData.relievingDate || null,
            reason: certFormData.reason,
          },
        }),
      });

      const count = res.count || selectedTargetUserIds.length;
      setSuccess(`Certificate "${certFormData.title}" successfully issued and archived for ${count} employee(s).`);
      setShowIssueModal(false);
      resetIssueForm();
      fetchCertificates();
    } catch (err: any) {
      setError(err.message || 'Error issuing certificate.');
    } finally {
      setIssuingLoading(false);
    }
  };

  const handleDeleteCertificate = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to permanently delete/revoke "${title}"?`)) {
      return;
    }
    setError('');
    try {
      await apiRequest(`/certificates/${id}`, { method: 'DELETE' });
      setSuccess('Certificate removed successfully.');
      fetchCertificates();
    } catch (err: any) {
      setError(err.message || 'Error deleting certificate.');
    }
  };

  const openEditModal = (cert: CertificateItem) => {
    setEditingCert(cert);
    setEditFormData({
      title: cert.title,
      certificateType: cert.certificateType,
      issueDate: cert.issueDate ? new Date(cert.issueDate).toISOString().split('T')[0] : '',
      effectiveDate: cert.effectiveDate ? new Date(cert.effectiveDate).toISOString().split('T')[0] : '',
      content: cert.content,
      designation: cert.metadata?.designation || '',
      department: cert.metadata?.department || 'Engineering & Operations',
      relievingDate: cert.metadata?.relievingDate ? new Date(cert.metadata.relievingDate).toISOString().split('T')[0] : '',
      reason: cert.metadata?.reason || '',
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCert) return;
    if (!editFormData.title.trim() || !editFormData.content.trim()) {
      setError('Title and document content are required.');
      return;
    }

    setEditLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/certificates/${editingCert._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editFormData.title,
          certificateType: editFormData.certificateType,
          issueDate: editFormData.issueDate,
          effectiveDate: editFormData.effectiveDate,
          content: editFormData.content,
          metadata: {
            designation: editFormData.designation,
            department: editFormData.department,
            relievingDate: editFormData.relievingDate || null,
            reason: editFormData.reason,
          },
        }),
      });

      const updatedCert: CertificateItem = res.certificate || {
        ...editingCert,
        title: editFormData.title,
        certificateType: editFormData.certificateType,
        issueDate: editFormData.issueDate,
        effectiveDate: editFormData.effectiveDate,
        content: editFormData.content,
        metadata: {
          ...editingCert.metadata,
          designation: editFormData.designation,
          department: editFormData.department,
          relievingDate: editFormData.relievingDate,
          reason: editFormData.reason,
        },
      };

      if (previewCert && previewCert._id === editingCert._id) {
        setPreviewCert(updatedCert);
      }

      setSuccess(`Certificate "${editFormData.title}" updated successfully.`);
      setShowEditModal(false);
      setEditingCert(null);
      fetchCertificates();
    } catch (err: any) {
      setError(err.message || 'Error updating certificate.');
    } finally {
      setEditLoading(false);
    }
  };

  const resetIssueForm = () => {
    setSelectedTargetUserIds([]);
    setUserSearchQuery('');
    setCertFormData({
      certificateType: 'noc_letter',
      title: 'No Objection Certificate (NoC)',
      issueDate: new Date().toISOString().split('T')[0],
      effectiveDate: new Date().toISOString().split('T')[0],
      content: generateTemplateContent('noc_letter', null),
      designation: '',
      department: 'Engineering & Operations',
      relievingDate: '',
      reason: '',
    });
  };

  const openIssueModal = () => {
    resetIssueForm();
    setShowIssueModal(true);
  };

  // Intercept Ctrl+P / Cmd+P while preview modal is active
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p' && previewCert) {
        e.preventDefault();
        handlePrint();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewCert]);

  // Dedicated Isolated A4 Print Engine (Prints pure selectable text & vector SVG/images)
  const handlePrint = async () => {
    if (typeof window === 'undefined') return;

    const certEl = document.getElementById('printable-certificate');
    if (!certEl) {
      window.print();
      return;
    }

    // Clean up any previous print iframe
    const prevIframe = document.getElementById('certificate-print-iframe');
    if (prevIframe) {
      prevIframe.remove();
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'certificate-print-iframe';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentWindow?.document;
    if (!iframeDoc) return;

    // Clone the printable certificate element
    const clone = certEl.cloneNode(true) as HTMLElement;

    // Reset container styles for a pure A4 page print
    clone.style.boxShadow = 'none';
    clone.style.border = 'none';
    clone.style.borderRadius = '0';
    clone.style.margin = '0';
    clone.style.padding = '0';
    clone.style.width = '100%';
    clone.style.maxWidth = '100%';
    clone.style.height = '100%';
    clone.style.minHeight = 'auto';
    clone.style.display = 'flex';
    clone.style.flexDirection = 'column';
    clone.style.justifyContent = 'space-between';
    clone.style.boxSizing = 'border-box';

    // Collect all stylesheets from current document
    const styleSheets = Array.from(
      document.querySelectorAll('link[rel="stylesheet"], style')
    )
      .map((el) => el.outerHTML)
      .join('\n');

    iframeDoc.open();
    iframeDoc.write(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <title></title>
          ${styleSheets}
          <style>
            @page {
              size: A4 portrait;
              margin: 0;
            }
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
            html {
              margin: 0 !important;
              padding: 0 !important;
              background: #ffffff !important;
            }
            body {
              background: #ffffff !important;
              color: #0f172a !important;
              font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              margin: 0 !important;
              padding: 14mm 18mm !important;
              width: 210mm !important;
              height: 297mm !important;
              max-height: 297mm !important;
              box-sizing: border-box !important;
              overflow: hidden !important;
              display: flex !important;
              flex-direction: column !important;
              justify-content: space-between !important;
              user-select: text !important;
              -webkit-user-select: text !important;
            }
            #printable-certificate {
              box-shadow: none !important;
              border: none !important;
              border-radius: 0 !important;
              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
              height: 100% !important;
              min-height: auto !important;
              background: #ffffff !important;
              color: #0f172a !important;
              display: flex !important;
              flex-direction: column !important;
              justify-content: space-between !important;
              user-select: text !important;
              -webkit-user-select: text !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            img {
              max-width: 100%;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            svg {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
          </style>
        </head>
        <body>
          ${clone.outerHTML}
        </body>
      </html>
    `);
    iframeDoc.close();

    // Ensure all images (e.g. site logo) are fully loaded before printing
    setTimeout(() => {
      const images = Array.from(iframeDoc.images);
      Promise.all(
        images.map(
          (img) =>
            img.complete
              ? Promise.resolve(true)
              : new Promise((resolve) => {
                  img.onload = () => resolve(true);
                  img.onerror = () => resolve(true);
                })
        )
      ).then(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          iframe.remove();
        }, 3000);
      });
    }, 200);
  };

  const activeList = subTab === 'my' ? myCertificates : allCertificates;

  const filteredCertificates = activeList.filter((cert) => {
    const matchesSearch =
      cert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.verificationCode.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === 'all' || cert.certificateType === typeFilter;

    return matchesSearch && matchesType;
  });

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'noc_letter':
        return (
          <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
            NoC Letter
          </span>
        );
      case 'relieving_letter':
        return (
          <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/25">
            Relieving Letter
          </span>
        );
      case 'experience_letter':
        return (
          <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/25">
            Experience Letter
          </span>
        );
      case 'bonafide_letter':
        return (
          <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase bg-purple-500/10 text-purple-400 border border-purple-500/25">
            Bonafide Letter
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/25">
            Certificate
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col gap-6 font-mono select-none">
      {/* Notifications */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-rose-400 hover:text-white cursor-pointer">
            &times;
          </button>
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess('')} className="text-emerald-400 hover:text-white cursor-pointer">
            &times;
          </button>
        </div>
      )}

      {/* Header & Sub-tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-zinc-950/70 border border-white/10 backdrop-blur-xl shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
            <Award className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-white tracking-widest uppercase flex items-center gap-2">
              <span>CERTIFICATES & EXIT CREDENTIALS</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Official institutional certificates, No Objection letters (NoC), Relieving letters, and Service records.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isStaff && (
            <div className="flex rounded-xl border border-white/10 overflow-hidden text-[10px] font-bold p-1 bg-zinc-900/60">
              <button
                type="button"
                onClick={() => setSubTab('my')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  subTab === 'my'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                My Certificates ({myCertificates.length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab('admin')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  subTab === 'admin'
                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Registry Ledger ({allCertificates.length})
              </button>
            </div>
          )}

          {isStaff && (
            <button
              type="button"
              onClick={openIssueModal}
              className="btn btn-primary h-9 px-4 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>ISSUE CERTIFICATE</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-zinc-950/40 border border-white/10">
        <div className="relative flex items-center col-span-1 sm:col-span-2">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by title, employee name, ID, or verification code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input w-full pl-10 text-xs"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="select text-xs"
        >
          <option value="all">ALL DOCUMENT TYPES</option>
          <option value="noc_letter">No Objection Certificate (NoC)</option>
          <option value="relieving_letter">Relieving Letter</option>
          <option value="experience_letter">Experience & Service</option>
          <option value="bonafide_letter">Bonafide Letter</option>
          <option value="custom_certificate">Custom Certificate</option>
        </select>
      </div>

      {/* Certificate Cards Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
          <p className="text-xs uppercase tracking-wider">Synchronizing secure credentials ledger...</p>
        </div>
      ) : filteredCertificates.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-white/10 bg-zinc-950/40 text-slate-500 flex flex-col items-center gap-3">
          <FileCheck className="w-12 h-12 opacity-30 text-cyan-400" />
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">No Certificates Found</h4>
          <p className="text-xs text-slate-400 max-w-md">
            {subTab === 'my'
              ? 'No official certificates or exit documents have been issued to your account yet.'
              : 'No issued certificates match the selected filters.'}
          </p>
          {isStaff && subTab === 'admin' && (
            <button
              onClick={openIssueModal}
              className="mt-2 btn btn-primary h-8 px-4 text-xs font-bold uppercase"
            >
              Issue First Certificate
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCertificates.map((cert) => (
            <div
              key={cert._id}
              className="card p-5 flex flex-col justify-between gap-4 rounded-2xl bg-zinc-950/60 border border-white/10 hover:border-cyan-500/40 transition-all shadow-lg relative overflow-hidden group"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />

              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  {getTypeBadge(cert.certificateType)}
                  <span className="text-[8px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                    {cert.verificationCode}
                  </span>
                </div>

                <h4 className="text-sm font-black text-white uppercase tracking-wider line-clamp-1 mb-1">
                  {cert.title}
                </h4>

                <p className="text-[11px] text-cyan-400 font-bold mb-3 flex items-center gap-1.5">
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>{cert.fullName}</span>
                  <span className="text-slate-500 text-[10px]">({cert.employeeId})</span>
                </p>

                <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-3 bg-zinc-900/60 p-2.5 rounded-lg border border-white/5 font-sans">
                  {cert.content}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-white/5 text-[9px] text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Issued Date:</span>
                  <strong className="text-white font-mono">
                    {new Date(cert.issueDate).toLocaleDateString()}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Signatory:</span>
                  <span className="text-slate-300 font-semibold truncate max-w-[150px]">
                    {cert.issuedByName}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    className="flex-1 h-8 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View & Print</span>
                  </button>

                  {isStaff && subTab === 'admin' && (
                    <button
                      type="button"
                      onClick={() => openEditModal(cert)}
                      className="h-8 px-2.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-400 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      title="Edit certificate details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  )}

                  {isStaff && subTab === 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCertificate(cert._id, cert.title)}
                      className="h-8 w-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 flex items-center justify-center cursor-pointer transition-colors"
                      title="Revoke / Delete Certificate"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── MODAL: PREVIEW & PRINT OFFICIAL CERTIFICATE ── */}
      {previewCert && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-zinc-950 border border-white/15 shadow-2xl p-6 relative flex flex-col gap-6 max-h-[92vh] overflow-y-auto">
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4 no-print">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-extrabold text-white tracking-wider uppercase">
                  OFFICIAL INSTITUTIONAL CERTIFICATE
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => openEditModal(previewCert)}
                    className="h-8 px-3 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-400 text-[10px] font-bold uppercase flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
                    title="Edit certificate details"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handlePrint}
                  className="btn btn-primary h-8 px-4 text-[10px] font-bold uppercase flex items-center gap-1.5 cursor-pointer shadow-md"
                  style={{
                    background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                  }}
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  className="btn-icon h-8 w-8 cursor-pointer"
                >
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Formal Certificate A4 Paper Layout - Clean Selectable Text */}
            <div
              id="printable-certificate"
              className="bg-white text-slate-900 p-8 sm:p-12 rounded-sm border border-slate-200 shadow-2xl relative select-text flex flex-col justify-between"
              style={{
                width: '100%',
                maxWidth: '210mm',
                minHeight: '297mm',
                margin: '0 auto',
                backgroundColor: '#ffffff',
                color: '#0f172a',
                lineHeight: 1.75,
                fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                boxSizing: 'border-box',
              }}
            >
              {/* Header Letterhead with Site Logo (Without shrinking/resizing) */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  borderBottom: '2px solid #0f172a',
                  paddingBottom: '12px',
                  marginBottom: '16px',
                  width: '100%',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <img
                    src="/images/Markdot logo black.png"
                    alt="Markdot Intellect Inc."
                    style={{
                      height: '42px',
                      width: 'auto',
                      display: 'block',
                      objectFit: 'contain',
                      marginBottom: '6px',
                    }}
                  />
                  <p
                    style={{
                      fontSize: '9px',
                      fontWeight: 700,
                      color: '#64748b',
                      textTransform: 'uppercase',
                      letterSpacing: '0.6px',
                      margin: 0,
                      lineHeight: 1.3,
                    }}
                  >
                    Corporate Technology &amp; Human Resource Operations
                  </p>
                  <p
                    style={{
                      fontSize: '8.5px',
                      color: '#94a3b8',
                      margin: '2px 0 0 0',
                      lineHeight: 1.3,
                    }}
                  >
                    Registered Digital Corporate Ledger &bull; Institutional Attestation Protocol
                  </p>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <span
                    style={{
                      fontSize: '8.5px',
                      fontWeight: 700,
                      color: '#64748b',
                      textTransform: 'uppercase',
                      letterSpacing: '0.6px',
                      display: 'block',
                    }}
                  >
                    REF VERIFICATION CODE
                  </span>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '11px',
                      fontWeight: 800,
                      color: '#0f172a',
                      background: '#f8fafc',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      border: '1px solid #cbd5e1',
                      display: 'inline-block',
                      marginTop: '3px',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {previewCert.verificationCode}
                  </span>
                </div>
              </div>

              {/* Title & Metadata (Centered Heading) */}
              <div
                style={{
                  textAlign: 'center',
                  margin: '14px 0 16px 0',
                  width: '100%',
                }}
              >
                <h2
                  style={{
                    fontSize: '20px',
                    fontWeight: 900,
                    textTransform: 'uppercase',
                    letterSpacing: '1.5px',
                    color: '#0f172a',
                    margin: '0 0 10px 0',
                    borderBottom: '2px solid #cbd5e1',
                    display: 'inline-block',
                    paddingBottom: '4px',
                    textAlign: 'center',
                  }}
                >
                  {previewCert.title}
                </h2>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '11px',
                    color: '#475569',
                    borderTop: '1px solid #e2e8f0',
                    paddingTop: '8px',
                    marginTop: '8px',
                    width: '100%',
                  }}
                >
                  <span>
                    <strong style={{ color: '#0f172a' }}>Date of Issue:</strong>{' '}
                    {new Date(previewCert.issueDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                  <span>
                    <strong style={{ color: '#0f172a' }}>Effective Date:</strong>{' '}
                    {new Date(previewCert.effectiveDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              {/* Main Content Body - Justified Selectable Text */}
              <div
                style={{
                  textAlign: 'justify',
                  textJustify: 'inter-word',
                  fontSize: '13px',
                  lineHeight: 1.7,
                  color: '#0f172a',
                  whiteSpace: 'pre-line',
                  margin: '12px 0 20px 0',
                  flex: 1,
                  userSelect: 'text',
                }}
              >
                {previewCert.content}
              </div>

              {/* Signatory & Security Footer with QR Seal */}
              <div
                style={{
                  borderTop: '2px solid #0f172a',
                  paddingTop: '14px',
                  marginTop: 'auto',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  width: '100%',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    {qrSvg && (
                      <div
                        style={{
                          width: '74px',
                          height: '74px',
                          background: '#ffffff',
                          padding: '2px',
                          border: '2px solid #0f172a',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        dangerouslySetInnerHTML={{ __html: qrSvg }}
                      />
                    )}
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '7.5px',
                        fontWeight: 800,
                        color: '#0f172a',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        padding: '1px 4px',
                        borderRadius: '2px',
                        marginTop: '3px',
                        maxWidth: '95px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        display: 'block',
                        textAlign: 'center',
                      }}
                    >
                      {previewCert.verificationCode}
                    </span>
                  </div>

                  <div style={{ maxWidth: '260px', fontSize: '9px', lineHeight: 1.35, color: '#64748b' }}>
                    <strong
                      style={{
                        color: '#0f172a',
                        textTransform: 'uppercase',
                        fontSize: '10px',
                        display: 'block',
                        marginBottom: '2px',
                      }}
                    >
                      Official Verification Seal
                    </strong>
                    <span style={{ display: 'block', color: '#64748b', fontSize: '8.5px' }}>
                      Scan QR code to verify institutional attestation and cryptographic signature.
                    </span>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '8.5px',
                        fontWeight: 700,
                        color: '#334155',
                        background: '#f8fafc',
                        padding: '1px 5px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '2px',
                        display: 'inline-block',
                        marginTop: '3px',
                      }}
                    >
                      REF: {previewCert.verificationCode}
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                    <span
                      style={{
                        fontFamily: 'Georgia, serif',
                        fontStyle: 'italic',
                        fontSize: '15px',
                        fontWeight: 'bold',
                        color: '#1e293b',
                      }}
                    >
                      // {previewCert.issuedByName}
                    </span>
                  </div>
                  <div
                    style={{
                      width: '190px',
                      borderTop: '2px solid #0f172a',
                      paddingTop: '4px',
                      marginTop: '4px',
                      textAlign: 'right',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        color: '#0f172a',
                        display: 'block',
                      }}
                    >
                      {previewCert.issuedByName}
                    </span>
                    <span
                      style={{
                        fontSize: '9.5px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: '#64748b',
                        display: 'block',
                      }}
                    >
                      {previewCert.issuedByRole}
                    </span>
                    <span
                      style={{
                        fontSize: '8.5px',
                        textTransform: 'uppercase',
                        color: '#94a3b8',
                        display: 'block',
                      }}
                    >
                      Markdot Intellect Inc.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: ISSUE NEW CERTIFICATE (ADMIN) ── */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-zinc-950 border border-white/15 shadow-2xl p-6 relative flex flex-col gap-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-extrabold text-white tracking-wider uppercase">
                  ISSUE OFFICIAL EMPLOYEE CERTIFICATE
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIssueModal(false)}
                className="btn-icon h-8 w-8 cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleIssueSubmit} className="flex flex-col gap-4 text-xs font-mono">
              {/* Multi-User Employee Selection */}
              <div className="form-group space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <label className="form-label mb-0">TARGET EMPLOYEES *</label>
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                      {selectedTargetUserIds.length} Selected
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[9px] font-bold">
                    <button
                      type="button"
                      onClick={handleSelectAllUsers}
                      className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      Select All ({allUsersList.length})
                    </button>
                    {selectedTargetUserIds.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearUserSelection}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors cursor-pointer"
                      >
                        Clear Selection
                      </button>
                    )}
                  </div>
                </div>

                {/* Search / Filter Input */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    placeholder="Filter employees by name, ID, role, or title..."
                    className="w-full h-8 pl-8 pr-8 rounded-lg bg-zinc-900 border border-white/10 text-white placeholder-slate-500 text-[10px] outline-none focus:border-cyan-400"
                  />
                  {userSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setUserSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Selected User Chips */}
                {selectedTargetUserIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1.5 rounded-lg bg-zinc-900/40 border border-white/5">
                    {selectedTargetUserIds.map((userId) => {
                      const userObj = allUsersList.find((u) => u._id === userId);
                      if (!userObj) return null;
                      return (
                        <span
                          key={userId}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[9px] font-bold"
                        >
                          <span>{userObj.fullName}</span>
                          <span className="text-[8px] text-cyan-500/80 font-mono">({userObj.employeeId})</span>
                          <button
                            type="button"
                            onClick={() => handleToggleUserSelection(userId)}
                            className="hover:text-rose-400 cursor-pointer ml-0.5"
                            title="Remove employee"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Scrollable Checkbox Employee List */}
                <div className="max-h-44 overflow-y-auto rounded-lg border border-white/10 bg-zinc-900/60 divide-y divide-white/5">
                  {allUsersList
                    .filter((u) => {
                      if (!userSearchQuery) return true;
                      const q = userSearchQuery.toLowerCase();
                      return (
                        (u.fullName || '').toLowerCase().includes(q) ||
                        (u.employeeId || '').toLowerCase().includes(q) ||
                        (u.role || '').toLowerCase().includes(q) ||
                        (u.jobTitle || '').toLowerCase().includes(q)
                      );
                    })
                    .map((u) => {
                      const isSelected = selectedTargetUserIds.includes(u._id);
                      return (
                        <div
                          key={u._id}
                          onClick={() => handleToggleUserSelection(u._id)}
                          className={`p-2 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-cyan-500/15 border-l-2 border-cyan-400 text-white'
                              : 'hover:bg-white/[0.03] text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {/* Custom Styled Checkbox */}
                            <div
                              className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-cyan-500 border-cyan-400 text-zinc-950'
                                  : 'border-white/20 bg-zinc-950'
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>

                            <div className="min-w-0">
                              <p className="text-[11px] font-bold truncate flex items-center gap-1.5">
                                <span>{u.fullName}</span>
                                <span className="text-[9px] text-cyan-400 font-mono font-semibold">
                                  ({u.employeeId})
                                </span>
                              </p>
                              <p className="text-[9px] text-slate-400 truncate">
                                {u.jobTitle || 'Operator'} &bull; {u.role.toUpperCase()}
                              </p>
                            </div>
                          </div>

                          <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 ${
                            u.accountStatus === 'idle'
                              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                              : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          }`}>
                            {u.accountStatus === 'idle' ? 'IDLE' : 'WORKING'}
                          </span>
                        </div>
                      );
                    })}
                </div>

                {selectedTargetUserIds.length > 1 && (
                  <p className="text-[9px] text-cyan-400/80 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span>
                      Batch issuance active ({selectedTargetUserIds.length} recipients): Each employee receives their own personalized certificate with dynamic parameters.
                    </span>
                  </p>
                )}
              </div>

              {/* Certificate Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label mb-1">CERTIFICATE TYPE *</label>
                  <select
                    value={certFormData.certificateType}
                    onChange={(e) => handleTypeChange(e.target.value)}
                    className="select w-full"
                    required
                  >
                    <option value="noc_letter">No Objection Certificate (NoC)</option>
                    <option value="relieving_letter">Relieving Letter</option>
                    <option value="experience_letter">Certificate of Experience & Service</option>
                    <option value="bonafide_letter">Bonafide Employee Certificate</option>
                    <option value="custom_certificate">Custom Letter / Certificate</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label mb-1">DOCUMENT TITLE *</label>
                  <input
                    type="text"
                    value={certFormData.title}
                    onChange={(e) => setCertFormData({ ...certFormData, title: e.target.value })}
                    className="input w-full"
                    required
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="form-group">
                  <label className="form-label mb-1">ISSUE DATE</label>
                  <input
                    type="date"
                    value={certFormData.issueDate}
                    onChange={(e) => setCertFormData({ ...certFormData, issueDate: e.target.value })}
                    className="input w-full"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label mb-1">EFFECTIVE DATE</label>
                  <input
                    type="date"
                    value={certFormData.effectiveDate}
                    onChange={(e) => setCertFormData({ ...certFormData, effectiveDate: e.target.value })}
                    className="input w-full"
                  />
                </div>

                {certFormData.certificateType === 'relieving_letter' && (
                  <div className="form-group">
                    <label className="form-label mb-1">RELIEVING DATE</label>
                    <input
                      type="date"
                      value={certFormData.relievingDate}
                      onChange={(e) => {
                        setCertFormData({ ...certFormData, relievingDate: e.target.value });
                        const target = selectedTargetUserIds.length === 1
                          ? allUsersList.find((u) => u._id === selectedTargetUserIds[0])
                          : null;
                        setCertFormData((prev) => ({
                          ...prev,
                          relievingDate: e.target.value,
                          content: generateTemplateContent(prev.certificateType, target),
                        }));
                      }}
                      className="input w-full"
                    />
                  </div>
                )}
              </div>

              {/* Content / Body */}
              <div className="form-group">
                <div className="flex items-center justify-between mb-1">
                  <label className="form-label">DOCUMENT BODY / CONTENT *</label>
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedTargetUserIds.length === 1
                        ? allUsersList.find((u) => u._id === selectedTargetUserIds[0])
                        : null;
                      setCertFormData((prev) => ({
                        ...prev,
                        content: generateTemplateContent(prev.certificateType, target),
                      }));
                    }}
                    className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Auto-fill Standard Legal Template</span>
                  </button>
                </div>
                <textarea
                  value={certFormData.content}
                  onChange={(e) => setCertFormData({ ...certFormData, content: e.target.value })}
                  rows={8}
                  className="input w-full leading-relaxed font-sans"
                  placeholder="Official certificate body text..."
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowIssueModal(false)}
                  className="btn btn-secondary h-10 px-5 text-xs font-bold uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={issuingLoading}
                  className="btn btn-primary h-10 px-6 text-xs font-bold uppercase flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  style={{
                    background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                  }}
                >
                  {issuingLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{issuingLoading ? 'Issuing...' : selectedTargetUserIds.length > 1 ? `Issue to ${selectedTargetUserIds.length} Employees` : 'Issue & Archive Certificate'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: EDIT CERTIFICATE (ADMIN) ── */}
      {showEditModal && editingCert && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-zinc-950 border border-white/15 shadow-2xl p-6 relative flex flex-col gap-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white tracking-wider uppercase flex items-center gap-2">
                    <span>EDIT OFFICIAL CERTIFICATE</span>
                    <span className="text-[9px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                      {editingCert.verificationCode}
                    </span>
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Recipient: <strong className="text-white">{editingCert.fullName}</strong> ({editingCert.employeeId})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingCert(null);
                }}
                className="btn-icon h-8 w-8 cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="flex flex-col gap-4 text-xs font-mono">
              {/* Type and Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label mb-1">CERTIFICATE TYPE *</label>
                  <select
                    value={editFormData.certificateType}
                    onChange={(e) => setEditFormData({ ...editFormData, certificateType: e.target.value })}
                    className="select w-full"
                    required
                  >
                    <option value="noc_letter">No Objection Certificate (NoC)</option>
                    <option value="relieving_letter">Relieving Letter</option>
                    <option value="experience_letter">Certificate of Experience & Service</option>
                    <option value="bonafide_letter">Bonafide Employee Certificate</option>
                    <option value="custom_certificate">Custom Letter / Certificate</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label mb-1">DOCUMENT TITLE *</label>
                  <input
                    type="text"
                    value={editFormData.title}
                    onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                    className="input w-full"
                    required
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="form-group">
                  <label className="form-label mb-1">ISSUE DATE</label>
                  <input
                    type="date"
                    value={editFormData.issueDate}
                    onChange={(e) => setEditFormData({ ...editFormData, issueDate: e.target.value })}
                    className="input w-full"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label mb-1">EFFECTIVE DATE</label>
                  <input
                    type="date"
                    value={editFormData.effectiveDate}
                    onChange={(e) => setEditFormData({ ...editFormData, effectiveDate: e.target.value })}
                    className="input w-full"
                    required
                  />
                </div>

                {editFormData.certificateType === 'relieving_letter' && (
                  <div className="form-group">
                    <label className="form-label mb-1">RELIEVING DATE</label>
                    <input
                      type="date"
                      value={editFormData.relievingDate}
                      onChange={(e) => setEditFormData({ ...editFormData, relievingDate: e.target.value })}
                      className="input w-full"
                    />
                  </div>
                )}
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label mb-1">DESIGNATION / ROLE</label>
                  <input
                    type="text"
                    value={editFormData.designation}
                    onChange={(e) => setEditFormData({ ...editFormData, designation: e.target.value })}
                    className="input w-full"
                    placeholder="e.g. Production Associate"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label mb-1">DEPARTMENT</label>
                  <input
                    type="text"
                    value={editFormData.department}
                    onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}
                    className="input w-full"
                    placeholder="e.g. Engineering & Operations"
                  />
                </div>
              </div>

              {/* Content / Body */}
              <div className="form-group">
                <label className="form-label mb-1">DOCUMENT BODY / CONTENT *</label>
                <textarea
                  value={editFormData.content}
                  onChange={(e) => setEditFormData({ ...editFormData, content: e.target.value })}
                  rows={9}
                  className="input w-full leading-relaxed font-sans"
                  placeholder="Official certificate body text..."
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingCert(null);
                  }}
                  className="btn btn-secondary h-10 px-5 text-xs font-bold uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="btn btn-primary h-10 px-6 text-xs font-bold uppercase flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  style={{
                    background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
                  }}
                >
                  {editLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editLoading ? 'Saving Changes...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

