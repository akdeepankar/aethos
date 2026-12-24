"use client";

import React, { useState, useMemo, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "../_context/auth-context";
import {
  useAdminStore,
  StockIdea,
  AdminUser,
  StoredMediaFile,
  PaymentRecord,
} from "../_lib/admin-store";
import { Report, Ipo, Post } from "../_lib/content";
import ReportView from "../_components/ReportView";
import { adaptReportToRichView } from "../_lib/report-adapter";

import DynamicReportFrame from "../_components/dynamic-report-frame";

type TabType = "reports" | "ideas" | "ipos" | "journal" | "users" | "payments" | "media" | "database";
type DrawerType = "report" | "idea" | "ipo" | "journal" | "file" | null;

const SECTORS = [
  "Electrical equipment",
  "Auto components",
  "Building materials",
  "Chemicals",
  "Pharmaceuticals",
  "Industrials",
  "Consumer",
  "Technology & SaaS",
  "Banking & Financials",
  "Infrastructure",
];

const RESEARCH_TYPES = [
  "Stock deep dives",
  "Sector studies",
  "Thematic research",
  "IPO notes",
  "Results analysis",
  "Company updates",
];

const DEFAULT_REPORT_HTML = `<article class="report-content" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; line-height: 1.65; max-width: 900px; margin: 0 auto; padding: 20px 0;">
  <header style="border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 28px;">
    <h2 style="font-size: 24px; font-weight: 700; color: #0f172a; margin: 0 0 10px 0;">Executive Summary &amp; Investment Thesis</h2>
    <p style="font-size: 15px; color: #475569; margin: 0; line-height: 1.6;">Detailed institutional breakdown of operating capabilities, capacity cycles, market dynamics, and competitive moats driving multi-year compounding.</p>
  </header>

  <section style="margin-bottom: 32px;">
    <h3 style="font-size: 18px; font-weight: 600; color: #0f172a; margin-bottom: 12px; border-left: 3px solid #2563eb; padding-left: 10px;">1. Market Opportunity &amp; Industry Tailwinds</h3>
    <p style="font-size: 14.5px; color: #334155; line-height: 1.7; margin-bottom: 14px;">
      Structural expansion across domestic manufacturing, increased localization demands, and high engineering barriers are creating sustainable pricing power.
    </p>
    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0;">
      <h4 style="font-size: 13px; font-weight: 700; text-transform: uppercase; color: #64748b; margin: 0 0 10px 0;">Key Thesis Pillars</h4>
      <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #334155;">
        <li style="margin-bottom: 6px;">Multi-year order book visibility with key tier-1 OEM clients.</li>
        <li style="margin-bottom: 6px;">Operating leverage unfolding with upcoming phase expansion.</li>
        <li>Clean balance sheet with robust free cash conversion.</li>
      </ul>
    </div>
  </section>

  <section style="margin-bottom: 32px;">
    <h3 style="font-size: 18px; font-weight: 600; color: #0f172a; margin-bottom: 12px; border-left: 3px solid #2563eb; padding-left: 10px;">2. Financial Metrics &amp; Operational Moat</h3>
    <p style="font-size: 14.5px; color: #334155; line-height: 1.7; margin-bottom: 14px;">
      Consistent return on capital employed (ROCE &gt; 22%), disciplined working capital management, and resilient gross margin realization across market cycles.
    </p>
    <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13.5px;">
      <thead>
        <tr style="background: #0f172a; color: #ffffff;">
          <th style="padding: 10px 14px; text-align: left; font-size: 12px;">Metric</th>
          <th style="padding: 10px 14px; text-align: right; font-size: 12px;">FY24</th>
          <th style="padding: 10px 14px; text-align: right; font-size: 12px;">FY25E</th>
          <th style="padding: 10px 14px; text-align: right; font-size: 12px;">FY26E</th>
        </tr>
      </thead>
      <tbody>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px 14px; font-weight: 600; color: #1e293b;">Revenue (₹ Cr)</td>
          <td style="padding: 10px 14px; text-align: right; color: #475569;">420</td>
          <td style="padding: 10px 14px; text-align: right; color: #475569;">530</td>
          <td style="padding: 10px 14px; text-align: right; color: #475569;">670</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0; background: #f8fafc;">
          <td style="padding: 10px 14px; font-weight: 600; color: #1e293b;">EBITDA Margin (%)</td>
          <td style="padding: 10px 14px; text-align: right; color: #475569;">21.4%</td>
          <td style="padding: 10px 14px; text-align: right; color: #475569;">22.8%</td>
          <td style="padding: 10px 14px; text-align: right; color: #475569;">24.2%</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px 14px; font-weight: 600; color: #1e293b;">ROCE (%)</td>
          <td style="padding: 10px 14px; text-align: right; color: #475569;">23.5%</td>
          <td style="padding: 10px 14px; text-align: right; color: #475569;">25.0%</td>
          <td style="padding: 10px 14px; text-align: right; color: #475569;">27.2%</td>
        </tr>
      </tbody>
    </table>
  </section>

  <section>
    <h3 style="font-size: 18px; font-weight: 600; color: #0f172a; margin-bottom: 12px; border-left: 3px solid #2563eb; padding-left: 10px;">3. Key Risks &amp; Monitorables</h3>
    <p style="font-size: 14.5px; color: #334155; line-height: 1.7;">
      Primary risk factors include raw material volatility, macroeconomic cyclicality in major export markets, and program ramp-up schedules.
    </p>
  </section>
</article>`;

// Clean minimalist SVG icons (No emojis)
function IconEye() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function IconBook() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconSparkles() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconTrend() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="16 7 22 7 22 13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconFileText() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="14 2 14 8 20 8" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="13" x2="8" y2="13" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="17" x2="8" y2="17" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconFolder() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconUsers() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconDatabase() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}

function IconPlus() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19" strokeLinecap="round" />
      <line x1="5" y1="12" x2="19" y2="12" strokeLinecap="round" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8">
      <polyline points="3 6 5 6 21 6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconEdit() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCopy() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconExternalLink() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="15 3 21 3 21 9" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="10" y1="14" x2="21" y2="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconUpload() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="17 8 12 3 7 8" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12" y1="3" x2="12" y2="15" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCreditCard() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="5" width="20" height="14" rx="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="2" y1="10" x2="22" y2="10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconShare() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AdminPageContent() {
  const { user, loading, signInWithGoogle, signOut } = useAuth();
  const {
    reports,
    ideas,
    ipos,
    journal,
    users,
    media,
    payments,
    syncFromAppwrite,
    updateReports,
    updateIdeas,
    updateIpos,
    updateJournal,
    updateUsers,
    updateMedia,
    addPaymentRecord,
    updatePaymentRecord,
    deletePaymentRecord,
    uploadPdfFile,
  } = useAdminStore();

  const searchParams = useSearchParams();
  const router = useRouter();

  const currentTabFromUrl = searchParams.get("tab") as TabType | null;
  const activeTab: TabType = useMemo(() => {
    if (currentTabFromUrl && ["reports", "ideas", "ipos", "journal", "users", "payments", "media", "database"].includes(currentTabFromUrl)) {
      return currentTabFromUrl;
    }
    return "reports";
  }, [currentTabFromUrl]);

  const ADMIN_EMAILS = ["akdeepaknyc@gmail.com", "sibeshagrawal5@gmail.com"];
  const isAuthorized = Boolean(user && user.email && ADMIN_EMAILS.includes(user.email.toLowerCase()));

  if (loading) {
    return (
      <div style={{ minHeight: "65vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px" }}>
        <div style={{ fontSize: "14px", fontWeight: "600", color: "#64748b" }}>Verifying admin authorization...</div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div style={{ minHeight: "75vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
        <div
          style={{
            width: "100%",
            maxWidth: "480px",
            background: "#ffffff",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
            padding: "40px 32px",
            textAlign: "center",
            boxShadow: "0 12px 36px rgba(0,0,0,0.06)",
          }}
        >
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "50%",
              background: "#fef2f2",
              color: "#dc2626",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "20px",
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h2 style={{ margin: "0 0 8px 0", fontSize: "20px", fontWeight: "800", color: "#0f172a", letterSpacing: "-0.02em" }}>
            Admin Access Restricted
          </h2>
          <p style={{ margin: "0 0 24px 0", fontSize: "13.5px", color: "#64748b", lineHeight: "1.6" }}>
            {user
              ? `You are signed in as (${user.email}), which does not have administrator privileges.`
              : "Access to the Aethos Admin Studio is restricted to authorized administrators only. Please sign in to proceed."}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {user ? (
              <button
                type="button"
                onClick={() => signOut()}
                style={{
                  padding: "11px 20px",
                  background: "#0f172a",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Sign Out & Switch Account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => signInWithGoogle("/admin")}
                style={{
                  padding: "11px 20px",
                  background: "#0f172a",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Sign In with Google
              </button>
            )}
            <Link
              href="/"
              style={{
                fontSize: "13px",
                color: "#64748b",
                textDecoration: "none",
                fontWeight: "500",
                marginTop: "6px",
              }}
            >
              ← Return to Home Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const setActiveTab = (tab: TabType) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.push(`/admin?${params.toString()}`);
  };
  const [ipoSubTab, setIpoSubTab] = useState<"open" | "upcoming" | "recently_listed" | "archive" | "deep_dives">("open");
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState<{ msg: string; type?: "success" | "error" | "info" } | null>(null);

  // Right Side Column Drawer State
  const [activeDrawer, setActiveDrawer] = useState<DrawerType>(null);
  const [selectedFile, setSelectedFile] = useState<StoredMediaFile | null>(null);
  const [hasCopiedUrl, setHasCopiedUrl] = useState(false);
  const [copiedShareKey, setCopiedShareKey] = useState<string | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [reportDrawerMode, setReportDrawerMode] = useState<"edit" | "preview" | "split">("edit");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const htmlFileInputRef = useRef<HTMLInputElement>(null);
  const ipoPdfFileInputRef = useRef<HTMLInputElement>(null);
  const csvFileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingIpoPdf, setIsUploadingIpoPdf] = useState(false);
  const [isSavingIpo, setIsSavingIpo] = useState(false);
  const [isDraggingHtml, setIsDraggingHtml] = useState(false);

  // Report Form State
  const [editingReport, setEditingReport] = useState<Report | null>(null);
  const [reportForm, setReportForm] = useState({
    title: "",
    slug: "",
    deck: "",
    sector: "Electrical equipment",
    researchType: "Stock deep dives",
    company: "",
    readTime: "10 min read",
    date: "Today",
    isFree: false,
    imageUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
    pdfUrl: "",
    isNew: true,
    tabCategory: "company" as "company" | "sectoral" | "thematic",
    htmlContent: "",
  });

  const handleLoadTemplate = () => {
    setReportForm((prev) => ({
      ...prev,
      htmlContent: DEFAULT_REPORT_HTML,
    }));
    showNotification("Loaded standard HTML template for research report", "info");
  };

  const handleClearHtml = () => {
    setReportForm((prev) => ({
      ...prev,
      htmlContent: "",
    }));
    showNotification("Cleared report HTML editor", "info");
  };

  const handleHtmlFileUpload = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        if (!text || !text.trim()) {
          showNotification("Uploaded file is empty", "error");
          return;
        }
        setReportForm((prev) => ({
          ...prev,
          htmlContent: text,
        }));
        showNotification(`Loaded HTML content from "${file.name}"`, "success");
      } catch (err) {
        showNotification("Failed to read HTML file: " + (err as Error).message, "error");
      }
    };
    reader.onerror = () => {
      showNotification("Error reading HTML file", "error");
    };
    reader.readAsText(file);
  };

  // Open Research Report drawer
  const handleOpenReportDrawer = (report?: Report) => {
    setReportDrawerMode("edit");
    if (report) {
      setEditingReport(report);
      setReportForm({
        title: report.title || "",
        slug: report.slug || "",
        deck: report.deck || "",
        sector: report.sector || "Electrical equipment",
        researchType: report.researchType || "Stock deep dives",
        company: report.company || "",
        readTime: report.readTime || "10 min read",
        date: report.date || "Today",
        isFree: report.isFree ?? false,
        imageUrl: report.imageUrl || "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
        pdfUrl: report.pdfUrl || "",
        isNew: report.isNew ?? true,
        tabCategory: report.tabCategory || "company",
        htmlContent: report.htmlContent || "",
      });
    } else {
      setEditingReport(null);
      setReportForm({
        title: "",
        slug: "",
        deck: "",
        sector: "Electrical equipment",
        researchType: "Stock deep dives",
        company: "",
        readTime: "10 min read",
        date: "Today",
        isFree: false,
        imageUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
        pdfUrl: "",
        isNew: true,
        tabCategory: "company",
        htmlContent: "",
      });
    }
    setActiveDrawer("report");
  };

  // Idea Form State
  const [editingIdea, setEditingIdea] = useState<StockIdea | null>(null);
  const [ideaDrawerMode, setIdeaDrawerMode] = useState<"edit" | "preview" | "split">("edit");
  const ideaHtmlFileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingIdeaHtml, setIsDraggingIdeaHtml] = useState(false);
  const [ideaForm, setIdeaForm] = useState({
    company: "",
    ticker: "",
    slug: "",
    sector: "Auto components",
    coverage: "Coverage ongoing",
    published: "",
    mcap: "",
    refPrice: 0,
    latestPrice: 0,
    studying: "",
    challenge: "",
    watchNext: "",
    thesis: "",
    htmlUrl: "",
    htmlContent: "",
    isFree: false,
  });

  const handleIdeaLoadTemplate = () => {
    setIdeaForm((prev) => ({
      ...prev,
      htmlContent: DEFAULT_REPORT_HTML,
    }));
    showNotification("Loaded standard HTML template for Aethos idea", "info");
  };

  const handleIdeaClearHtml = () => {
    setIdeaForm((prev) => ({
      ...prev,
      htmlContent: "",
    }));
    showNotification("Cleared idea HTML editor", "info");
  };

  const handleIdeaHtmlFileUpload = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        if (!text || !text.trim()) {
          showNotification("Uploaded file is empty", "error");
          return;
        }
        setIdeaForm((prev) => ({
          ...prev,
          htmlContent: text,
        }));
        showNotification(`Loaded HTML content from "${file.name}"`, "success");
      } catch (err) {
        showNotification("Failed to read HTML file: " + (err as Error).message, "error");
      }
    };
    reader.onerror = () => {
      showNotification("Error reading HTML file", "error");
    };
    reader.readAsText(file);
  };

  // Open Idea drawer
  const handleOpenIdeaDrawer = (idea?: StockIdea) => {
    setIdeaDrawerMode("edit");
    if (idea) {
      setEditingIdea(idea);
      setIdeaForm({
        company: idea.company || "",
        ticker: idea.ticker || "",
        slug: idea.slug || idea.id || "",
        sector: idea.sector || "Auto components",
        coverage: idea.coverage || "Coverage ongoing",
        published: idea.published || idea.sharedDate || "",
        mcap: idea.mcap || "",
        refPrice: Number(idea.refPrice || idea.sharedPrice || 0),
        latestPrice: Number(idea.latestPrice || idea.currentPrice || 0),
        studying: idea.studying || "",
        challenge: idea.challenge || "",
        watchNext: idea.watchNext || "",
        thesis: idea.thesis || "",
        htmlUrl: idea.htmlUrl || "",
        htmlContent: idea.htmlContent || "",
        isFree: Boolean(idea.isFree),
      });
    } else {
      setEditingIdea(null);
      setIdeaForm({
        company: "",
        ticker: "",
        slug: "",
        sector: "Auto components",
        coverage: "Coverage ongoing",
        published: "",
        mcap: "",
        refPrice: 0,
        latestPrice: 0,
        studying: "",
        challenge: "",
        watchNext: "",
        thesis: "",
        htmlUrl: "",
        htmlContent: "",
        isFree: false,
      });
    }
    setActiveDrawer("idea");
  };

  // IPO Form State
  const [editingIpo, setEditingIpo] = useState<Ipo | null>(null);
  const [ipoDrawerMode, setIpoDrawerMode] = useState<"edit" | "preview" | "split">("edit");
  const ipoHtmlFileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingIpoHtml, setIsDraggingIpoHtml] = useState(false);
  const [ipoForm, setIpoForm] = useState({
    company: "",
    slug: "",
    sector: "Industrial",
    period: "20-22 Sep 2026",
    price: "₹100 - ₹120",
    type: "Mainboard" as "Mainboard" | "SME",
    deepDive: true,
    deck: "",
    issueSize: "₹500 crore",
    lotSize: "100 shares",
    listing: "30 Sep 2026",
    mcap: "",
    gmp: "",
    pdfUrl: "",
    htmlUrl: "",
    htmlContent: "",
  });

  // Manual Pro / Payment Modal State
  const [editingPaymentRecord, setEditingPaymentRecord] = useState<PaymentRecord | null>(null);
  const [isManualPaymentModalOpen, setIsManualPaymentModalOpen] = useState(false);
  const [isUserPickerModalOpen, setIsUserPickerModalOpen] = useState(false);
  const [userPickerSearch, setUserPickerSearch] = useState("");
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [manualPaymentUserMode, setManualPaymentUserMode] = useState<"existing" | "custom">("existing");
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [manualPaymentForm, setManualPaymentForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    userId: "",
    planId: "1_month",
    planName: "1 Month Pass",
    amount: 1999,
    status: "paid",
    paymentMethod: "Bank Transfer / UPI",
    paymentId: "",
    expiryDate: (() => {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      return d.toISOString().split("T")[0];
    })(),
    daysCount: 30,
    notes: "",
  });

  // Helper to generate a unique manual payment reference from user ID / email
  const generateManualPaymentRef = (uId?: string, email?: string) => {
    const rawSeed = uId || (email ? email.split("@")[0] : "") || "USR";
    const cleanSeed = rawSeed.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase();
    const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `MANUAL-${cleanSeed || "PRO"}-${randPart}`;
  };

  // Helper to sync days count and expiry date
  const setExpiryByDays = (days: number, customPlanName?: string) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const dateStr = d.toISOString().split("T")[0];
    setManualPaymentForm((prev) => ({
      ...prev,
      expiryDate: dateStr,
      daysCount: days,
      planName: customPlanName !== undefined ? customPlanName : (prev.planId === "custom" ? `${days} Days Pass` : prev.planName),
    }));
  };

  const handleExpiryDateChange = (dateStr: string) => {
    if (!dateStr) {
      setManualPaymentForm((prev) => ({ ...prev, expiryDate: "", daysCount: 0 }));
      return;
    }
    const target = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    target.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    // When expiry date is selected manually, set plan name dynamically to "{diffDays} Days Pass"
    setManualPaymentForm((prev) => ({
      ...prev,
      expiryDate: dateStr,
      daysCount: diffDays,
      planId: "custom",
      planName: `${diffDays} Days Pass`,
    }));
  };

  const handlePlanPresetSelect = (planKey: "1_month" | "3_months" | "6_months" | "1_year" | "custom") => {
    if (planKey === "1_month") {
      setManualPaymentForm((prev) => ({
        ...prev,
        planId: "1_month",
        planName: "1 Month Pass",
        amount: 1999,
      }));
      setExpiryByDays(30, "1 Month Pass");
    } else if (planKey === "3_months") {
      setManualPaymentForm((prev) => ({
        ...prev,
        planId: "3_months",
        planName: "3 Months Pass",
        amount: 4999,
      }));
      setExpiryByDays(90, "3 Months Pass");
    } else if (planKey === "6_months") {
      setManualPaymentForm((prev) => ({
        ...prev,
        planId: "6_months",
        planName: "6 Months Pass",
        amount: 8999,
      }));
      setExpiryByDays(180, "6 Months Pass");
    } else if (planKey === "1_year") {
      setManualPaymentForm((prev) => ({
        ...prev,
        planId: "1_year",
        planName: "Annual Pass",
        amount: 14999,
      }));
      setExpiryByDays(365, "Annual Pass");
    } else {
      setManualPaymentForm((prev) => ({
        ...prev,
        planId: "custom",
        planName: `${prev.daysCount || 30} Days Pass`,
      }));
    }
  };

  const handleSelectExistingUser = (uId: string) => {
    setSelectedUserId(uId);
    const found = users.find((u) => u.id === uId);
    if (found) {
      setManualPaymentUserMode("existing");
      setManualPaymentForm((prev) => ({
        ...prev,
        userId: found.id,
        customerName: found.name || "",
        customerEmail: found.email || "",
        paymentId: generateManualPaymentRef(found.id, found.email),
      }));
    } else {
      setManualPaymentForm((prev) => ({
        ...prev,
        userId: "",
        customerName: "",
        customerEmail: "",
      }));
    }
  };

  const handleOpenManualPaymentModal = () => {
    setEditingPaymentRecord(null);
    const defaultDays = 30;
    const d = new Date();
    d.setDate(d.getDate() + defaultDays);
    const dateStr = d.toISOString().split("T")[0];

    setSelectedUserId("");
    setManualPaymentUserMode("existing");
    setManualPaymentForm({
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      userId: "",
      planId: "1_month",
      planName: "1 Month Pass",
      amount: 1999,
      status: "paid",
      paymentMethod: "Bank Transfer / UPI",
      paymentId: generateManualPaymentRef(),
      expiryDate: dateStr,
      daysCount: defaultDays,
      notes: "",
    });
    setIsManualPaymentModalOpen(true);
  };

  const handleOpenEditPaymentModal = (record: PaymentRecord) => {
    setEditingPaymentRecord(record);

    // Parse expiry date and calculate days
    let expiryDateStr = "";
    let calculatedDays = 30;
    if (record.expiresAt) {
      const expDate = new Date(record.expiresAt);
      if (!isNaN(expDate.getTime())) {
        expiryDateStr = expDate.toISOString().split("T")[0];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        expDate.setHours(0, 0, 0, 0);
        const diffTime = expDate.getTime() - today.getTime();
        calculatedDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
      }
    }
    if (!expiryDateStr) {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      expiryDateStr = d.toISOString().split("T")[0];
    }

    const matchedUser = record.userId
      ? users.find((u) => u.id === record.userId)
      : users.find((u) => u.email.toLowerCase() === (record.customerEmail || "").toLowerCase());

    if (matchedUser) {
      setSelectedUserId(matchedUser.id);
      setManualPaymentUserMode("existing");
    } else {
      setSelectedUserId(record.userId || "");
      setManualPaymentUserMode("custom");
    }

    setManualPaymentForm({
      customerName: record.customerName || matchedUser?.name || "",
      customerEmail: record.customerEmail || matchedUser?.email || "",
      customerPhone: record.customerPhone || "",
      userId: record.userId || matchedUser?.id || "",
      planId: record.planId || "custom",
      planName: record.planName || "Membership Pass",
      amount: record.amount || 0,
      status: record.status || "paid",
      paymentMethod: (record.paymentId || "").startsWith("MANUAL") ? "Bank Transfer / UPI" : "Razorpay Online",
      paymentId: record.paymentId || record.orderId || "",
      expiryDate: expiryDateStr,
      daysCount: calculatedDays,
      notes: "",
    });

    setIsManualPaymentModalOpen(true);
  };

  const handleSaveManualPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualPaymentForm.customerEmail.trim()) {
      showNotification("Customer email is required", "error");
      return;
    }
    if (!manualPaymentForm.expiryDate) {
      showNotification("Expiry date is required", "error");
      return;
    }

    setIsSubmittingPayment(true);
    showNotification(editingPaymentRecord ? "Updating payment record..." : "Saving manual payment record & granting Pro access...", "info");

    try {
      const expiresAtIso = new Date(manualPaymentForm.expiryDate + "T23:59:59.999Z").toISOString();

      if (editingPaymentRecord) {
        const recordId = editingPaymentRecord.$id || editingPaymentRecord.id;
        const result = await updatePaymentRecord(recordId, {
          paymentId: manualPaymentForm.paymentId.trim() || editingPaymentRecord.paymentId,
          planId: manualPaymentForm.planId,
          planName: manualPaymentForm.planName || `${manualPaymentForm.daysCount} Days Pass`,
          amount: Number(manualPaymentForm.amount) || 0,
          status: manualPaymentForm.status || editingPaymentRecord.status || "paid",
          customerName: manualPaymentForm.customerName.trim() || manualPaymentForm.customerEmail.split("@")[0],
          customerEmail: manualPaymentForm.customerEmail.trim().toLowerCase(),
          customerPhone: manualPaymentForm.customerPhone.trim(),
          userId: manualPaymentForm.userId.trim() || undefined,
          expiresAt: expiresAtIso,
        });

        if (result.success) {
          showNotification(`Payment record for ${manualPaymentForm.customerEmail} updated successfully!`, "success");
          setIsManualPaymentModalOpen(false);
          setEditingPaymentRecord(null);
        } else {
          showNotification(`Failed to update payment: ${result.error || "Unknown error"}`, "error");
        }
      } else {
        const orderId = "MANUAL_ORD_" + Date.now().toString(36).toUpperCase();
        const paymentId = manualPaymentForm.paymentId.trim() || generateManualPaymentRef(manualPaymentForm.userId, manualPaymentForm.customerEmail);

        const result = await addPaymentRecord({
          orderId,
          paymentId,
          planId: manualPaymentForm.planId,
          planName: manualPaymentForm.planName || `${manualPaymentForm.daysCount} Days Pass`,
          amount: Number(manualPaymentForm.amount) || 0,
          status: manualPaymentForm.status || "paid",
          customerName: manualPaymentForm.customerName.trim() || manualPaymentForm.customerEmail.split("@")[0],
          customerEmail: manualPaymentForm.customerEmail.trim().toLowerCase(),
          customerPhone: manualPaymentForm.customerPhone.trim(),
          userId: manualPaymentForm.userId.trim() || undefined,
          paidAt: new Date().toISOString(),
          expiresAt: expiresAtIso,
        });

        if (result.success) {
          showNotification(`Pro access granted to ${manualPaymentForm.customerEmail} (Valid for ${manualPaymentForm.daysCount} days)!`, "success");
          setIsManualPaymentModalOpen(false);
        } else {
          showNotification(`Failed to save payment: ${result.error || "Unknown error"}`, "error");
        }
      }
    } catch (err: any) {
      showNotification(`Error saving payment: ${err?.message || String(err)}`, "error");
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const [isConnecting, setIsConnecting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRunningIpoSync, setIsRunningIpoSync] = useState(false);

  const showNotification = (msg: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleShareReport = (slug: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://aethos.co";
    const url = `${origin}/research/${slug}`;
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedShareKey(`report-${slug}`);
      setTimeout(() => {
        setCopiedShareKey((prev) => (prev === `report-${slug}` ? null : prev));
      }, 2500);
      showNotification("Research report link copied to clipboard", "success");
    } else {
      showNotification(url, "info");
    }
  };

  const handleShareIdea = (idea: StockIdea) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://aethos.co";
    const slug = idea.slug || idea.id;
    const url = `${origin}/ideas/${slug}`;
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedShareKey(`idea-${slug}`);
      setTimeout(() => {
        setCopiedShareKey((prev) => (prev === `idea-${slug}` ? null : prev));
      }, 2500);
      showNotification(`Idea link for "${idea.company}" copied to clipboard`, "success");
    } else {
      showNotification(url, "info");
    }
  };

  const handleRunIpoSync = async () => {
    setIsRunningIpoSync(true);
    showNotification("Executing IPO Sync & Deduplication...", "info");
    try {
      // Execute server-side Market Feed fetch & Appwrite DB deduplication
      const syncRes = await fetch("/api/appwrite/records?table=ipos&action=sync-ipos", {
        cache: "no-store",
      });
      const json = await syncRes.json();

      if (!syncRes.ok || !json.success) {
        showNotification(`IPO sync error: ${json?.error || syncRes.statusText}`, "error");
        setIsRunningIpoSync(false);
        return;
      }

      // Sync updated DB rows back into admin store & trigger Appwrite state refresh
      await syncFromAppwrite();
      showNotification(
        `IPO Sync Complete: ${json.addedCount || 0} new added, ${json.updatedCount || 0} updated (${json.totalFetched || 0} items processed, 0 duplicates).`,
        "success"
      );
    } catch (err) {
      showNotification("Failed executing IPO function: " + (err as Error).message, "error");
    } finally {
      setIsRunningIpoSync(false);
    }
  };

  const handleIpoPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingIpoPdf(true);
    showNotification(`Uploading "${file.name}" to storage...`, "info");
    try {
      const newFile = await uploadPdfFile(file, "IPO");
      if (newFile && newFile.url) {
        setIpoForm((prev) => ({
          ...prev,
          pdfUrl: newFile.url,
          deepDive: true,
        }));
        showNotification(`Uploaded "${file.name}" to storage and filled PDF URL!`, "success");
      }
    } catch (err) {
      showNotification("Failed uploading PDF: " + (err as Error).message, "error");
    } finally {
      setIsUploadingIpoPdf(false);
      if (e.target) e.target.value = "";
    }
  };

  // Open IPO editor drawer
  const handleOpenIpoDrawer = (ipo?: Ipo) => {
    setIpoDrawerMode("edit");
    if (ipo) {
      setEditingIpo(ipo);
      const ipoSlug = (ipo.slug || ipo.company.toLowerCase().replace(/[^a-z0-9]+/g, "-")).toLowerCase().trim();

      setIpoForm({
        company: ipo.company,
        slug: ipoSlug,
        sector: ipo.sector || "Industrial",
        period: ipo.period || "",
        price: ipo.price || "",
        type: (ipo.type as "Mainboard" | "SME") || "Mainboard",
        deepDive: Boolean(ipo.deepDive || ipo.pdfUrl),
        deck: ipo.deck || "",
        issueSize: ipo.issueSize || "",
        lotSize: ipo.lotSize || "",
        listing: ipo.listing || "",
        mcap: ipo.mcap || "",
        gmp: ipo.gmp || "",
        pdfUrl: ipo.pdfUrl || "",
        htmlUrl: "",
        htmlContent: "",
      });
    } else {
      setEditingIpo(null);
      setIpoForm({
        company: "",
        slug: "",
        sector: "Industrial",
        period: "",
        price: "",
        type: "Mainboard",
        deepDive: false,
        deck: "",
        issueSize: "",
        lotSize: "",
        listing: "",
        mcap: "",
        gmp: "",
        pdfUrl: "",
        htmlUrl: "",
        htmlContent: "",
      });
    }
    setActiveDrawer("ipo");
  };

  // Save report
  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportForm.title.trim()) {
      showNotification("Title is required", "error");
      return;
    }

    const slug = (reportForm.slug.trim() || reportForm.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).slice(0, 60);
    if (!slug) {
      showNotification("A valid URL slug is required", "error");
      return;
    }

    // Check if slug already exists (excluding current report if editing)
    const isDuplicate = reports.some(
      (r) => r.slug.toLowerCase() === slug.toLowerCase() && (!editingReport || editingReport.slug.toLowerCase() !== slug.toLowerCase())
    );

    if (isDuplicate) {
      showNotification(`A report with URL slug "${slug}" already exists. Please update the slug.`, "error");
      return;
    }

    const autoDate = editingReport?.date || new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const reportObj: Report = {
      slug,
      title: reportForm.title.trim(),
      tag: reportForm.researchType.toUpperCase(),
      researchType: reportForm.researchType as any,
      sector: reportForm.sector,
      company: reportForm.company.trim(),
      tabCategory: reportForm.tabCategory,
      deck: reportForm.deck.trim(),
      readTime: "10 min read",
      date: autoDate,
      meta: autoDate,
      isFree: reportForm.isFree,
      imageUrl: reportForm.imageUrl.trim(),
      pdfUrl: reportForm.pdfUrl.trim() || undefined,
      htmlUrl: `/${slug}.html`,
      isNew: reportForm.isNew,
      htmlContent: reportForm.htmlContent,
      sections: editingReport?.sections && editingReport.sections.length > 0 ? editingReport.sections : [{ heading: "Thesis", body: reportForm.deck.trim() }],
    };

    if (editingReport) {
      const updated = reports.map((r) => (r.slug === editingReport.slug ? reportObj : r));
      const res = await updateReports(updated, { action: "save", report: reportObj });
      if (!res.success) {
        showNotification(`Failed saving report to cloud: ${res.error}`, "error");
      } else {
        showNotification(`Report "${reportForm.title}" saved successfully`, "success");
      }
    } else {
      const res = await updateReports([reportObj, ...reports], { action: "save", report: reportObj });
      if (!res.success) {
        showNotification(`Failed creating report in cloud: ${res.error}`, "error");
      } else {
        showNotification(`Report "${reportForm.title}" created & synced to Appwrite`, "success");
      }
    }

    setActiveDrawer(null);
  };

  // Check duplicate idea slug
  const isIdeaSlugDuplicate = (slugToCheck: string) => {
    const clean = slugToCheck.trim().toLowerCase();
    if (!clean) return false;
    return ideas.some((i) => {
      const itemSlug = (i.slug || i.id || "").toLowerCase();
      if (editingIdea) {
        const editingSlug = (editingIdea.slug || editingIdea.id || "").toLowerCase();
        if (itemSlug === editingSlug || i.id.toLowerCase() === editingIdea.id.toLowerCase()) {
          return false;
        }
      }
      return itemSlug === clean || i.id.toLowerCase() === clean;
    });
  };

  // Save idea
  const handleSaveIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaForm.company.trim() || !ideaForm.ticker.trim()) {
      showNotification("Company and ticker are required", "error");
      return;
    }

    const slug = (
      ideaForm.slug.trim() ||
      ideaForm.ticker.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    ).slice(0, 60);

    if (!slug) {
      showNotification("A valid URL slug is required", "error");
      return;
    }

    if (isIdeaSlugDuplicate(slug)) {
      showNotification(`An Aethos idea with URL slug "${slug}" already exists. Please choose a different slug.`, "error");
      return;
    }

    const returnCalc = Number(ideaForm.refPrice) > 0 
      ? (((Number(ideaForm.latestPrice) - Number(ideaForm.refPrice)) / Number(ideaForm.refPrice)) * 100).toFixed(1)
      : "0.0";
    const formattedReturn = `${Number(returnCalc) >= 0 ? "+" : ""}${returnCalc}%`;

    const autoPublished = editingIdea?.published || editingIdea?.sharedDate || new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

    const finalHtmlUrl = ideaForm.htmlUrl.trim() || `/${slug}.html`;

    const existingIndex = ideas.findIndex(
      (i) => i.id.toLowerCase() === slug.toLowerCase() || (i.slug && i.slug.toLowerCase() === slug.toLowerCase())
    );

    const id = (editingIdea?.id || (existingIndex >= 0 ? ideas[existingIndex].id : slug)).trim();

    const ideaObj: StockIdea = {
      id,
      slug,
      company: ideaForm.company.trim(),
      ticker: ideaForm.ticker.trim().toUpperCase(),
      sector: ideaForm.sector,
      coverage: ideaForm.coverage,
      published: autoPublished,
      mcap: ideaForm.mcap.trim(),
      refPrice: Number(ideaForm.refPrice),
      sharedPrice: Number(ideaForm.refPrice),
      latestPrice: Number(ideaForm.latestPrice),
      currentPrice: Number(ideaForm.latestPrice),
      sharedDate: autoPublished,
      returnPct: formattedReturn,
      studying: ideaForm.studying.trim(),
      challenge: ideaForm.challenge.trim(),
      watchNext: ideaForm.watchNext.trim(),
      thesis: ideaForm.thesis.trim(),
      htmlUrl: finalHtmlUrl,
      htmlContent: ideaForm.htmlContent.trim() || undefined,
      isFree: ideaForm.isFree,
    };

    setActiveDrawer(null);

    if (editingIdea || existingIndex >= 0) {
      const targetId = editingIdea ? editingIdea.id : ideas[existingIndex].id;
      const updatedIdeaObj = { ...ideaObj, id: targetId };
      const updated = ideas.map((i) => (i.id === targetId ? updatedIdeaObj : i));
      const res = await updateIdeas(updated, { action: "save", idea: updatedIdeaObj });
      if (!res.success) {
        showNotification(`Failed saving Aethos idea: ${res.error}`, "error");
      } else {
        showNotification(`Aethos idea "${ideaForm.company}" saved & synced to Appwrite`, "success");
      }
    } else {
      const res = await updateIdeas([ideaObj, ...ideas], { action: "save", idea: ideaObj });
      if (!res.success) {
        showNotification(`Failed creating Aethos idea: ${res.error}`, "error");
      } else {
        showNotification(`Aethos idea "${ideaForm.company}" created & synced to Appwrite`, "success");
      }
    }
  };

  // Save IPO
  const handleSaveIpo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipoForm.company.trim()) {
      showNotification("Company is required", "error");
      return;
    }

    const slug = (ipoForm.slug.trim() || ipoForm.company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).slice(0, 60);

    if (!slug) {
      showNotification("A valid URL slug is required", "error");
      return;
    }

    // Check if IPO slug already exists
    const isDuplicate = ipos.some(
      (i) => i.slug.toLowerCase() === slug.toLowerCase() && (!editingIpo || editingIpo.slug.toLowerCase() !== slug.toLowerCase())
    );

    if (isDuplicate) {
      showNotification(`An IPO note with URL slug "${slug}" already exists. Please update the slug.`, "error");
      return;
    }

    const finalHtmlUrl = ipoForm.htmlUrl.trim() || `/${slug}.html`;
    const pdfPresent = Boolean(ipoForm.pdfUrl?.trim());
    const hasReport = pdfPresent || Boolean(ipoForm.htmlContent?.trim() || (ipoForm.htmlUrl?.trim() && !ipoForm.htmlUrl.startsWith("/")));
    const hasDeepDive = pdfPresent || Boolean(ipoForm.htmlContent?.trim() || ipoForm.deepDive);

    const ipoObj: Ipo = {
      slug,
      company: ipoForm.company.trim(),
      sector: ipoForm.sector,
      period: ipoForm.period,
      price: ipoForm.price,
      type: ipoForm.type,
      deepDive: hasDeepDive,
      hasReport: hasReport,
      deck: ipoForm.deck.trim(),
      issueSize: ipoForm.issueSize,
      lotSize: ipoForm.lotSize,
      listing: ipoForm.listing,
      mcap: ipoForm.mcap.trim(),
      gmp: ipoForm.gmp.trim(),
      pdfUrl: ipoForm.pdfUrl.trim() || "",
      htmlUrl: finalHtmlUrl,
      htmlContent: ipoForm.htmlContent.trim() || undefined,
      sections: editingIpo?.sections || [],
    };

    setIsSavingIpo(true);
    showNotification("Saving IPO note to Appwrite database...", "info");
    try {
      if (editingIpo) {
        const updated = ipos.map((i) => (i.slug === editingIpo.slug ? ipoObj : i));
        const res = await updateIpos(updated, { action: "save", ipo: ipoObj });
        if (!res.success) {
          showNotification(`Failed saving IPO: ${res.error}`, "error");
        } else {
          showNotification(`IPO "${ipoForm.company}" saved successfully`, "success");
          setActiveDrawer(null);
        }
      } else {
        const res = await updateIpos([ipoObj, ...ipos], { action: "save", ipo: ipoObj });
        if (!res.success) {
          showNotification(`Failed creating IPO: ${res.error}`, "error");
        } else {
          showNotification(`IPO "${ipoForm.company}" created successfully`, "success");
          setActiveDrawer(null);
        }
      }
    } catch (err) {
      showNotification("Error saving IPO note: " + (err as Error).message, "error");
    } finally {
      setIsSavingIpo(false);
    }
  };

  // Delete report
  const handleDeleteReport = (slug: string) => {
    const target = reports.find((r) => r.slug === slug);
    if (confirm("Delete this report from database?")) {
      updateReports(reports.filter((r) => r.slug !== slug), target ? { action: "delete", report: target } : undefined);
      showNotification("Report deleted", "info");
    }
  };

  // Delete user
  const handleDeleteUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (confirm("Are you sure you want to delete this user from Appwrite Auth and Database?")) {
      updateUsers(
        users.filter((u) => u.id !== userId),
        target ? { action: "delete", user: target } : undefined
      );
      showNotification("User account deleted", "info");
    }
  };

  // Open file inspector drawer
  const handleOpenFileDrawer = (file: StoredMediaFile) => {
    setSelectedFile(file);
    setActiveDrawer("file");
  };

  // Delete stored file
  const handleDeleteFile = async (fileId: string) => {
    const target = media.find((m) => m.id === fileId);
    if (!target) return;
    if (confirm(`Are you sure you want to permanently delete "${target.name}"?`)) {
      const remaining = media.filter((m) => m.id !== fileId);
      updateMedia(remaining);
      try {
        await fetch(`/api/appwrite/records?table=media&id=${encodeURIComponent(fileId)}`, {
          method: "DELETE",
        });
      } catch (err) {
        console.warn("Error deleting file from Appwrite storage:", err);
      }
      if (selectedFile?.id === fileId) {
        setSelectedFile(null);
        setActiveDrawer(null);
      }
      showNotification(`File "${target.name}" deleted`, "info");
    }
  };

  // Export Ideas to CSV directly from Appwrite table
  const handleExportIdeasCsv = async () => {
    try {
      showNotification("Fetching records from Appwrite collection...", "info");
      const res = await fetch("/api/appwrite/records?table=ideas");
      const data = await res.json();

      let recordsToExport: any[] = [];
      if (data.success && Array.isArray(data.rows) && data.rows.length > 0) {
        recordsToExport = data.rows;
      } else {
        recordsToExport = ideas;
      }

      const headers = [
        "id",
        "ticker",
        "company",
        "sector",
        "mcap",
        "sharedPrice",
        "currentPrice",
        "sharedDate",
        "pdfUrl",
        "htmlUrl",
        "thesis",
        "studying",
        "challenge",
        "watchNext",
        "slug"
      ];

      const escapeCsvCell = (cell: any) => {
        if (cell === null || cell === undefined) return '""';
        const str = String(cell);
        return `"${str.replace(/"/g, '""')}"`;
      };

      const csvLines = [
        headers.join(","),
        ...recordsToExport.map((row) =>
          headers.map((h) => escapeCsvCell(row[h])).join(",")
        ),
      ];

      const csvContent = csvLines.join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `aethos_ideas_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showNotification(`Exported ${recordsToExport.length} idea records to CSV`, "success");
    } catch (err) {
      console.error("Export CSV failed:", err);
      showNotification("Failed to export ideas CSV", "error");
    }
  };

  // Import Ideas from CSV directly to Appwrite collection without deleting existing data
  const handleImportIdeasCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      showNotification("Parsing CSV file...", "info");
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        showNotification("CSV file is empty or missing data rows", "error");
        return;
      }

      // Simple CSV line parser respecting double quotes
      const parseCsvLine = (line: string): string[] => {
        const result: string[] = [];
        let current = "";
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
              current += '"';
              i++;
            } else {
              inQuotes = !inQuotes;
            }
          } else if (char === "," && !inQuotes) {
            result.push(current.trim());
            current = "";
          } else {
            current += char;
          }
        }
        result.push(current.trim());
        return result;
      };

      const rawHeaders = parseCsvLine(lines[0]).map((h) => h.replace(/^"|"$/g, "").trim());
      const rowsData = lines.slice(1).map(parseCsvLine);

      let importedCount = 0;
      for (const rowVals of rowsData) {
        if (rowVals.length < 2) continue;
        const rowObj: Record<string, any> = {};
        rawHeaders.forEach((h, idx) => {
          if (h && rowVals[idx] !== undefined) {
            rowObj[h] = rowVals[idx].replace(/^"|"$/g, "").replace(/""/g, '"');
          }
        });

        const ticker = rowObj.ticker || rowObj.company || "";
        if (!ticker) continue;

        const rowId = rowObj.id || rowObj.slug || ticker.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        
        await fetch("/api/appwrite/records", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            table: "ideas",
            id: rowId,
            data: rowObj,
          }),
        }).catch((wErr) => console.warn(`CSV row import warning for ${rowId}:`, wErr));

        importedCount++;
      }

      syncFromAppwrite();
      showNotification(`Successfully imported ${importedCount} records to Appwrite collection`, "success");
    } catch (err) {
      console.error("Import CSV failed:", err);
      showNotification("Failed to import CSV file", "error");
    } finally {
      e.target.value = "";
    }
  };

  // Upload file handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingFile(true);
    try {
      const newFile = await uploadPdfFile(file, "Report");
      showNotification(`Uploaded "${file.name}" successfully`, "success");
      setSelectedFile(newFile);
      setActiveDrawer("file");
    } catch {
      showNotification("Failed to upload file", "error");
    } finally {
      setIsUploadingFile(false);
      e.target.value = "";
    }
  };

  // Copy file direct link
  const handleCopyUrl = (url: string) => {
    if (!url) return;
    navigator.clipboard.writeText(url);
    setHasCopiedUrl(true);
    showNotification("File URL copied to clipboard", "success");
    setTimeout(() => setHasCopiedUrl(false), 2000);
  };

  // Filtered reports list
  const filteredReports = useMemo(() => {
    if (!searchQuery.trim()) return reports;
    const q = searchQuery.toLowerCase();
    return reports.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        (r.company || "").toLowerCase().includes(q) ||
        (r.sector || "").toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

  return (
    <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "28px 32px 64px" }}>
      {/* Toast Notification */}
      {notification && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            padding: "10px 18px",
            background: "#0f172a",
            color: "#ffffff",
            borderRadius: "8px",
            fontSize: "13px",
            fontWeight: "500",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
            zIndex: 2000,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span>{notification.msg}</span>
        </div>
      )}

      {/* Top Admin Navigation Tab Strip (Directly Below Navbar) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          overflowX: "auto",
          whiteSpace: "nowrap",
          paddingBottom: "16px",
          marginBottom: "24px",
          borderBottom: "1px solid #e2e8f0",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {[
          { key: "reports" as TabType, label: "Research", icon: IconBook, count: reports.length },
          { key: "ideas" as TabType, label: "Ideas", icon: IconSparkles, count: ideas.length },
          { key: "ipos" as TabType, label: "IPOs", icon: IconTrend, count: ipos.length },
          { key: "journal" as TabType, label: "Journal", icon: IconFileText, count: journal.length },
          { key: "users" as TabType, label: "Users", icon: IconUsers, count: users.length },
          { key: "payments" as TabType, label: "Payments", icon: IconCreditCard, count: payments.length },
          { key: "media" as TabType, label: "Files & Media", icon: IconFolder, count: media.length },
          { key: "database" as TabType, label: "Database", icon: IconDatabase },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 16px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: isActive ? "600" : "500",
                color: isActive ? "#0f172a" : "#64748b",
                background: isActive ? "#ffffff" : "#f8fafc",
                border: isActive ? "1.5px solid #0f172a" : "1px solid #e2e8f0",
                boxShadow: isActive ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
                cursor: "pointer",
                transition: "all 0.15s ease",
                flexShrink: 0,
              }}
            >
              <Icon />
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: "600",
                    padding: "1px 6px",
                    borderRadius: "10px",
                    background: isActive ? "#0f172a" : "#e2e8f0",
                    color: isActive ? "#ffffff" : "#475569",
                  }}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Header Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", borderBottom: "1px solid #e2e8f0", paddingBottom: "16px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "22px", fontWeight: "700", color: "#0f172a" }}>
            {
              activeTab === "reports" ? "Research Library" :
              activeTab === "ideas" ? "Aethos Ideas" :
              activeTab === "ipos" ? "IPO Tracker" :
              activeTab === "journal" ? "Market Journal" :
              activeTab === "users" ? "User Management" :
              activeTab === "payments" ? "Payment Transactions" :
              activeTab === "media" ? "Files & Media" : "Database Console"
            }
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
            {
              activeTab === "ideas" ? "Manage high-conviction investment ideas, thesis pillars, and formatted HTML research reports." :
              activeTab === "reports" ? "Manage research notes, publications, and formatted HTML research reports." :
              activeTab === "ipos" ? "Track live bidding IPOs, upload PDF deep dives, and manage listing notes." :
              activeTab === "journal" ? "Manage market journal entries and commentaries." :
              activeTab === "users" ? "View and manage registered Appwrite users, roles, email verification, and authentication status." :
              activeTab === "payments" ? "View payment transaction records, customer subscriptions, revenue details, and manage payment entries." :
              activeTab === "media" ? "Manage files uploaded to Appwrite storage bucket." : "Database console and sync tools."
            }
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button
            type="button"
            disabled={isRefreshing}
            onClick={async () => {
              setIsRefreshing(true);
              try {
                await syncFromAppwrite();
                showNotification("Database refreshed", "info");
              } finally {
                setIsRefreshing(false);
              }
            }}
            style={{
              padding: "7px 14px",
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
              fontSize: "12px",
              fontWeight: "600",
              color: "#334155",
              cursor: isRefreshing ? "wait" : "pointer",
              opacity: isRefreshing ? 0.7 : 1,
            }}
          >
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </button>

          {activeTab === "reports" && (
            <button
              type="button"
              onClick={() => handleOpenReportDrawer()}
              style={{
                padding: "7px 16px",
                background: "#0f172a",
                border: "1px solid #0f172a",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: "600",
                color: "#ffffff",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <IconPlus /> Add Research
            </button>
          )}

          {activeTab === "ideas" && (
            <>
              <input
                type="file"
                ref={csvFileInputRef}
                accept=".csv"
                style={{ display: "none" }}
                onChange={handleImportIdeasCsv}
              />
              <button
                type="button"
                onClick={handleExportIdeasCsv}
                style={{
                  padding: "7px 14px",
                  background: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "#334155",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => csvFileInputRef.current?.click()}
                style={{
                  padding: "7px 14px",
                  background: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "#334155",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                Import CSV
              </button>
              <button
                type="button"
                onClick={() => handleOpenIdeaDrawer()}
                style={{
                  padding: "7px 16px",
                  background: "#0f172a",
                  border: "1px solid #0f172a",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "#ffffff",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <IconPlus /> Add Aethos Idea
              </button>
            </>
          )}

          {activeTab === "ipos" && (
            <button
              type="button"
              onClick={() => handleOpenIpoDrawer()}
              style={{
                padding: "7px 16px",
                background: "#0f172a",
                border: "1px solid #0f172a",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: "600",
                color: "#ffffff",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <IconPlus /> Add IPO
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === "reports" && (
        <div>
          {/* Search bar */}
          <div style={{ marginBottom: "16px" }}>
            <input
              type="text"
              placeholder="Search reports by title, company, or sector..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                maxWidth: "420px",
                padding: "8px 14px",
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "6px",
                fontSize: "13px",
                outline: "none",
              }}
            />
          </div>

          {/* Reports Table */}
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Cover & Title</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Type</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Sector</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Access</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Date</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report, idx) => (
                  <tr key={`${report.slug}-${idx}`} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "44px", height: "34px", borderRadius: "4px", overflow: "hidden", background: "#f1f5f9", flexShrink: 0 }}>
                          {report.imageUrl ? (
                            <img src={report.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <div style={{ width: "100%", height: "100%", background: "#e2e8f0" }} />
                          )}
                        </div>
                        <div>
                          <Link
                            href={`/research/${report.slug}`}
                            style={{
                              fontSize: "13px",
                              fontWeight: "600",
                              color: "#0f172a",
                              textDecoration: "none",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "#2563eb")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "#0f172a")}
                          >
                            <span>{report.title}</span>
                            <span style={{ opacity: 0.5 }}>
                              <IconExternalLink />
                            </span>
                          </Link>
                          <div style={{ fontSize: "11px", color: "#64748b" }}>
                            {report.company || report.deck.slice(0, 60)}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: "12px", color: "#475569" }}>
                      {report.researchType || report.tag}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ fontSize: "11px", background: "#f1f5f9", color: "#475569", padding: "2px 8px", borderRadius: "12px" }}>
                        {report.sector || "General"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: "700",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          background: report.isFree ? "#ecfdf5" : "#fef3c7",
                          color: report.isFree ? "#047857" : "#b45309",
                        }}
                      >
                        {report.isFree ? "FREE" : "PRO"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b" }}>
                      {report.date}
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "6px" }}>
                        <button
                          type="button"
                          onClick={() => handleShareReport(report.slug)}
                          style={{
                            padding: "5px 10px",
                            background: copiedShareKey === `report-${report.slug}` ? "#f0fdf4" : "#ffffff",
                            border: copiedShareKey === `report-${report.slug}` ? "1px solid #86efac" : "1px solid #cbd5e1",
                            borderRadius: "4px",
                            fontSize: "11.5px",
                            fontWeight: copiedShareKey === `report-${report.slug}` ? "600" : "500",
                            color: copiedShareKey === `report-${report.slug}` ? "#16a34a" : "#334155",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            transition: "all 0.15s ease",
                          }}
                          title="Copy research report share link"
                        >
                          {copiedShareKey === `report-${report.slug}` ? (
                            <>
                              <IconCheck /> Copied
                            </>
                          ) : (
                            <>
                              <IconShare /> Share
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenReportDrawer(report)}
                          style={{
                            padding: "5px 10px",
                            background: "#f8fafc",
                            border: "1px solid #e2e8f0",
                            borderRadius: "4px",
                            fontSize: "11.5px",
                            fontWeight: "500",
                            color: "#334155",
                            cursor: "pointer",
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReport(report.slug)}
                          style={{
                            padding: "5px 8px",
                            background: "#ffffff",
                            border: "1px solid #fecaca",
                            borderRadius: "4px",
                            fontSize: "11.5px",
                            color: "#dc2626",
                            cursor: "pointer",
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Ideas Tab */}
      {activeTab === "ideas" && (
        <div>
          {/* Ideas Table */}
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Company / Ticker</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Sector</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Published</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>M-Cap</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Ref Price</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Coverage</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Content</th>
                  <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {ideas.map((idea, idx) => {
                  const refP = Number(idea.refPrice || idea.sharedPrice || 0);
                  const hasHtml = Boolean(idea.htmlContent || idea.htmlUrl);

                  return (
                    <tr key={`${idea.id}-${idx}`} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px" }}>
                        <div>
                          <Link
                            href={`/ideas/${idea.slug || idea.id}`}
                            style={{
                              fontSize: "13.5px",
                              fontWeight: "600",
                              color: "#0f172a",
                              textDecoration: "none",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "#2563eb")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "#0f172a")}
                          >
                            <span>{idea.company}</span>
                            <span style={{ opacity: 0.5 }}>
                              <IconExternalLink />
                            </span>
                          </Link>
                          <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "500" }}>
                            {idea.ticker}
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ fontSize: "11.5px", background: "#f1f5f9", color: "#475569", padding: "2px 8px", borderRadius: "12px", fontWeight: "500" }}>
                          {idea.sector}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b" }}>
                        {idea.published || idea.sharedDate || "—"}
                      </td>
                      <td style={{ padding: "12px 16px", fontSize: "12px", fontWeight: "600", color: "#0f172a" }}>
                        ₹{idea.mcap} Cr
                      </td>
                      <td style={{ padding: "12px 16px", fontSize: "12px", fontWeight: "600", color: "#0f172a" }}>
                        ₹{refP.toLocaleString()}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <span
                          style={{
                            fontSize: "10.5px",
                            fontWeight: "600",
                            padding: "2px 8px",
                            borderRadius: "10px",
                            background: idea.coverage === "Archived" ? "#f1f5f9" : "#fef3c7",
                            color: idea.coverage === "Archived" ? "#64748b" : "#92400e",
                          }}
                        >
                          {idea.coverage || "Coverage ongoing"}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", alignItems: "center" }}>
                          {idea.isFree ? (
                            <span style={{ fontSize: "9px", fontWeight: "700", background: "#dcfce7", color: "#166534", padding: "2px 6px", borderRadius: "4px" }}>
                              FREE
                            </span>
                          ) : (
                            <span style={{ fontSize: "9px", fontWeight: "700", background: "#fefce8", color: "#854d0e", border: "1px solid #fef08a", padding: "2px 6px", borderRadius: "4px" }}>
                              PAID
                            </span>
                          )}
                          {hasHtml && (
                            <span style={{ fontSize: "9px", fontWeight: "700", background: "#eff6ff", color: "#2563eb", padding: "2px 5px", borderRadius: "4px" }}>
                              HTML
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "6px" }}>
                          <button
                            type="button"
                            onClick={() => handleShareIdea(idea)}
                            style={{
                              padding: "4px 8px",
                              background: copiedShareKey === `idea-${idea.slug || idea.id}` ? "#f0fdf4" : "#ffffff",
                              border: copiedShareKey === `idea-${idea.slug || idea.id}` ? "1px solid #86efac" : "1px solid #cbd5e1",
                              borderRadius: "4px",
                              fontSize: "11.5px",
                              fontWeight: copiedShareKey === `idea-${idea.slug || idea.id}` ? "600" : "500",
                              color: copiedShareKey === `idea-${idea.slug || idea.id}` ? "#16a34a" : "#334155",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              transition: "all 0.15s ease",
                            }}
                            title="Copy idea share link"
                          >
                            {copiedShareKey === `idea-${idea.slug || idea.id}` ? (
                              <>
                                <IconCheck /> Copied
                              </>
                            ) : (
                              <>
                                <IconShare /> Share
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handleOpenIdeaDrawer(idea);
                              setIdeaDrawerMode("preview");
                            }}
                            style={{
                              padding: "4px 8px",
                              background: "#ffffff",
                              border: "1px solid #cbd5e1",
                              borderRadius: "4px",
                              fontSize: "11.5px",
                              color: "#334155",
                              cursor: "pointer",
                            }}
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenIdeaDrawer(idea)}
                            style={{
                              padding: "4px 8px",
                              background: "#f8fafc",
                              border: "1px solid #e2e8f0",
                              borderRadius: "4px",
                              fontSize: "11.5px",
                              fontWeight: "500",
                              color: "#334155",
                              cursor: "pointer",
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (confirm(`Delete Aethos idea "${idea.company}"?`)) {
                                const remaining = ideas.filter((i) => i.id !== idea.id);
                                await updateIdeas(remaining, { action: "delete", idea });
                                showNotification(`Deleted "${idea.company}"`, "info");
                              }
                            }}
                            style={{
                              padding: "4px 8px",
                              background: "#ffffff",
                              border: "1px solid #fecaca",
                              borderRadius: "4px",
                              fontSize: "11.5px",
                              color: "#dc2626",
                              cursor: "pointer",
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* IPOs Tab */}
      {activeTab === "ipos" && (
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fafafa" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#0f172a" }}>Active & Tracked IPOs</h3>
              <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
                Manage live bidding IPOs, upload HTML deep dive research reports, and track listing notes.
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "12px", fontWeight: "500", color: "#64748b" }}>{ipos.length} IPOs</span>
              <button
                type="button"
                disabled={isRunningIpoSync}
                onClick={handleRunIpoSync}
                style={{
                  padding: "6px 14px",
                  background: "#2563eb",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "#ffffff",
                  cursor: isRunningIpoSync ? "not-allowed" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  opacity: isRunningIpoSync ? 0.7 : 1,
                }}
              >
                <IconDatabase />
                {isRunningIpoSync ? "Running Sync..." : "Run IPO Function Sync"}
              </button>
            </div>
          </div>

          {/* IPO Status Sub-Tabs */}
          <div style={{ display: "flex", gap: "8px", padding: "12px 20px", borderBottom: "1px solid #e2e8f0", background: "#f8fafc" }}>
            {[
              { id: "open", label: "Open Bidding", count: ipos.filter(i => {
                const s = (i.status || "").toLowerCase().trim();
                return s === "active" || s === "open";
              }).length },
              { id: "upcoming", label: "Upcoming", count: ipos.filter(i => {
                const s = (i.status || "").toLowerCase().trim();
                return s === "upcoming" || s === "pre_apply";
              }).length },
              { id: "recently_listed", label: "Recently Listed", count: ipos.filter(i => {
                const s = (i.status || "").toLowerCase().trim();
                return s === "listed" || s === "recently_listed";
              }).length },
              { id: "archive", label: "Archive", count: ipos.filter(i => {
                const s = (i.status || "").toLowerCase().trim();
                return s === "closed" || s === "archive";
              }).length },
              { id: "deep_dives", label: "Deep Dives Available", count: ipos.filter(i => Boolean(i.pdfUrl || i.hasReport || i.deepDive)).length },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setIpoSubTab(tab.id as any)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: ipoSubTab === tab.id ? "600" : "500",
                  border: ipoSubTab === tab.id ? "1px solid #cbd5e1" : "1px solid transparent",
                  backgroundColor: ipoSubTab === tab.id ? "#ffffff" : "transparent",
                  color: ipoSubTab === tab.id ? "#0f172a" : "#64748b",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: ipoSubTab === tab.id ? "0 1px 2px rgba(0,0,0,0.04)" : "none"
                }}
              >
                <span>{tab.label}</span>
                <span style={{ fontSize: "10px", padding: "1px 5px", borderRadius: "8px", background: ipoSubTab === tab.id ? "#f1f5f9" : "#e2e8f0", color: "#475569" }}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  <th style={{ padding: "12px 16px" }}>Company & Sector</th>
                  <th style={{ padding: "12px 16px" }}>Type</th>
                  <th style={{ padding: "12px 16px" }}>Price Band</th>
                  <th style={{ padding: "12px 16px" }}>Issue Size</th>
                  <th style={{ padding: "12px 16px" }}>MCAP</th>
                  <th style={{ padding: "12px 16px" }}>GMP</th>
                  <th style={{ padding: "12px 16px" }}>Bidding Period</th>
                  <th style={{ padding: "12px 16px" }}>Official RHP</th>
                  <th style={{ padding: "12px 16px" }}>Deep Dive Report</th>
                  <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const filtered = ipos.filter(ipo => {
                    const s = (ipo.status || "").toLowerCase().trim();
                    const hasDd = Boolean(ipo.pdfUrl || ipo.hasReport || ipo.deepDive);
                    if (ipoSubTab === "deep_dives") return hasDd;
                    if (ipoSubTab === "open") return s === "active" || s === "open";
                    if (ipoSubTab === "upcoming") return s === "upcoming" || s === "pre_apply";
                    if (ipoSubTab === "recently_listed") return s === "listed" || s === "recently_listed";
                    if (ipoSubTab === "archive") return s === "closed" || s === "archive";
                    return true;
                  });

                  if (filtered.length === 0) {
                    return (
                      <tr>
                        <td colSpan={10} style={{ padding: "36px 16px", textAlign: "center", color: "#64748b" }}>
                          No IPOs found in this category.
                        </td>
                      </tr>
                    );
                  }

                  return filtered.map((ipo, idx) => {
                  const hasDeepDive = Boolean(ipo.pdfUrl || ipo.deepDive || ipo.hasReport);
                  const hasPdf = Boolean(ipo.pdfUrl);
                  const rhpLink = ipo.documentUrl;

                  return (
                    <tr key={`${ipo.slug}-${idx}`} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <Link
                            href={`/ipos/${ipo.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              fontSize: "13.5px",
                              fontWeight: "600",
                              color: "#0f172a",
                              textDecoration: "none",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "#2563eb")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "#0f172a")}
                          >
                            <span>{ipo.company}</span>
                            <span style={{ opacity: 0.5 }}>
                              <IconExternalLink />
                            </span>
                          </Link>
                          <span style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                            {ipo.sector || "General"} · /{ipo.slug}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: "600",
                            padding: "2px 8px",
                            borderRadius: "4px",
                            background: ipo.type === "SME" ? "#fef3c7" : "#e0f2fe",
                            color: ipo.type === "SME" ? "#92400e" : "#075985",
                          }}
                        >
                          {ipo.type || "Mainboard"}
                        </span>
                      </td>
                      <td style={{ padding: "14px 16px", fontWeight: "500", color: "#334155" }}>
                        {ipo.price || "—"}
                      </td>
                      <td style={{ padding: "14px 16px", color: "#64748b" }}>
                        {ipo.issueSize || "—"}
                      </td>
                      <td style={{ padding: "14px 16px", fontWeight: "600", color: "#0f172a" }}>
                        {ipo.mcap || "—"}
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        {ipo.gmp ? (
                          <span
                            style={{
                              fontSize: "12px",
                              fontWeight: "600",
                              color: ipo.gmp.startsWith("-") ? "#dc2626" : "#16a34a",
                              background: ipo.gmp.startsWith("-") ? "#fef2f2" : "#f0fdf4",
                              padding: "2px 8px",
                              borderRadius: "4px",
                              display: "inline-block",
                            }}
                          >
                            {ipo.gmp}
                          </span>
                        ) : (
                          <span style={{ color: "#94a3b8" }}>—</span>
                        )}
                      </td>
                      <td style={{ padding: "14px 16px", color: "#64748b" }}>
                        {ipo.period || "—"}
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        {rhpLink ? (
                          <a
                            href={rhpLink}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              fontSize: "11.5px",
                              fontWeight: "600",
                              color: "#2563eb",
                              textDecoration: "none",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              background: "#eff6ff",
                              border: "1px solid #bfdbfe",
                              padding: "3px 8px",
                              borderRadius: "4px",
                            }}
                          >
                            <span>View RHP ↗</span>
                          </a>
                        ) : (
                          <span style={{ fontSize: "11.5px", color: "#94a3b8" }}>—</span>
                        )}
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          {hasDeepDive ? (
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: "600",
                                padding: "3px 8px",
                                borderRadius: "4px",
                                background: "#dcfce7",
                                color: "#166534",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                              }}
                            >
                              ✓ Report Available
                            </span>
                          ) : (
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: "500",
                                padding: "3px 8px",
                                borderRadius: "4px",
                                background: "#f4f4f5",
                                color: "#71717a",
                              }}
                            >
                              No Deep Dive
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: "14px 16px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "6px" }}>
                          <button
                            type="button"
                            onClick={() => {
                              handleOpenIpoDrawer(ipo);
                              if (hasDeepDive) {
                                setIpoDrawerMode("preview");
                              } else {
                                setIpoDrawerMode("edit");
                              }
                            }}
                            style={{
                              padding: "4px 10px",
                              background: hasDeepDive ? "#ffffff" : "#f0fdf4",
                              border: hasDeepDive ? "1px solid #cbd5e1" : "1px solid #bbf7d0",
                              borderRadius: "4px",
                              fontSize: "11.5px",
                              fontWeight: "500",
                              color: hasDeepDive ? "#334155" : "#166534",
                              cursor: "pointer",
                            }}
                          >
                            {hasDeepDive ? "Preview" : "+ Add Report"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenIpoDrawer(ipo)}
                            style={{
                              padding: "4px 10px",
                              background: "#f8fafc",
                              border: "1px solid #e2e8f0",
                              borderRadius: "4px",
                              fontSize: "11.5px",
                              fontWeight: "500",
                              color: "#334155",
                              cursor: "pointer",
                            }}
                          >
                            Edit Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                });
              })()}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Journal Tab */}
      {activeTab === "journal" && (
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#0f172a" }}>Journal & Memos</h3>
            <span style={{ fontSize: "12px", color: "#64748b" }}>{journal.length} articles</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {journal.map((post, idx) => (
              <div key={`${post.slug}-${idx}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", border: "1px solid #f1f5f9", borderRadius: "6px" }}>
                <div>
                  <Link
                    href={`/market-pulse/${post.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      fontSize: "13.5px",
                      fontWeight: "600",
                      color: "#0f172a",
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#2563eb")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "#0f172a")}
                  >
                    <span>{post.title}</span>
                    <span style={{ opacity: 0.5 }}>
                      <IconExternalLink />
                    </span>
                  </Link>
                  <span style={{ fontSize: "11px", color: "#64748b", marginLeft: "8px" }}>{post.category} · {post.date}</span>
                </div>
                <span style={{ fontSize: "11px", color: "#64748b" }}>
                  {post.slug}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Users Management Tab */}
      {activeTab === "users" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Summary Stat Badges */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "16px 20px" }}>
              <div style={{ fontSize: "11.5px", fontWeight: "600", textTransform: "uppercase", color: "#64748b", letterSpacing: "0.04em" }}>Total Registered Users</div>
              <div style={{ fontSize: "24px", fontWeight: "700", color: "#0f172a", marginTop: "4px" }}>{users.length}</div>
            </div>
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "16px 20px" }}>
              <div style={{ fontSize: "11.5px", fontWeight: "600", textTransform: "uppercase", color: "#047857", letterSpacing: "0.04em" }}>Monthly Active Users</div>
              <div style={{ fontSize: "24px", fontWeight: "700", color: "#047857", marginTop: "4px" }}>
                {users.filter((u) => {
                  if (!u.accessedAt) return false;
                  const ts = Date.parse(u.accessedAt);
                  return !Number.isNaN(ts) && ts >= Date.now() - 30 * 24 * 60 * 60 * 1000;
                }).length}
              </div>
              <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>Active in the last 30 days</div>
            </div>
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "16px 20px" }}>
              <div style={{ fontSize: "11.5px", fontWeight: "600", textTransform: "uppercase", color: "#b45309", letterSpacing: "0.04em" }}>All Members</div>
              <div style={{ fontSize: "24px", fontWeight: "700", color: "#b45309", marginTop: "4px" }}>
                {users.filter((u) => u.role === "Institutional" || u.role === "Pro" || u.role === "Admin").length}
              </div>
            </div>
          </div>

          {/* Users Table Card */}
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#0f172a" }}>Registered User Directory</h3>
                <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>Synced directly with Appwrite Authentication and database user metadata.</p>
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <input
                  type="text"
                  placeholder="Search by name, email, or role..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    padding: "7px 14px",
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontSize: "12.5px",
                    width: "260px",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            {users.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      <th style={{ padding: "12px 16px" }}>User Info</th>
                      <th style={{ padding: "12px 16px" }}>Appwrite User ID</th>
                      <th style={{ padding: "12px 16px" }}>Auth Provider</th>
                      <th style={{ padding: "12px 16px" }}>Email Status</th>
                      <th style={{ padding: "12px 16px" }}>Account Status</th>
                      <th style={{ padding: "12px 16px" }}>Last Active</th>
                      <th style={{ padding: "12px 16px" }}>Joined Date</th>
                      <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users
                      .filter((u) => {
                        if (!searchQuery.trim()) return true;
                        const q = searchQuery.toLowerCase();
                        return (
                          u.name.toLowerCase().includes(q) ||
                          u.email.toLowerCase().includes(q) ||
                          u.id.toLowerCase().includes(q)
                        );
                      })
                      .map((u, idx) => (
                        <tr key={`${u.id}-${idx}`} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "14px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                              <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#f1f5f9", color: "#0f172a", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", border: "1px solid #cbd5e1", flexShrink: 0, overflow: "hidden" }}>
                                {u.avatarUrl ? (
                                  <img src={u.avatarUrl} alt={u.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                ) : (
                                  u.name.charAt(0).toUpperCase()
                                )}
                              </div>
                              <div>
                                <div style={{ fontSize: "13.5px", fontWeight: "600", color: "#0f172a" }}>{u.name}</div>
                                <div style={{ fontSize: "11.5px", color: "#64748b" }}>{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "14px 16px", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "11.5px", color: "#475569" }}>
                            {u.id}
                          </td>
                          <td style={{ padding: "14px 16px", color: "#64748b", fontSize: "12px" }}>
                            {u.provider || "Google OAuth2"}
                          </td>
                          <td style={{ padding: "14px 16px" }}>
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: "600",
                                padding: "2px 7px",
                                borderRadius: "4px",
                                background: u.emailVerified ? "#ecfdf5" : "#fff7ed",
                                color: u.emailVerified ? "#047857" : "#c2410c",
                              }}
                            >
                              {u.emailVerified ? "✓ Verified" : "Unverified"}
                            </span>
                          </td>
                          <td style={{ padding: "14px 16px" }}>
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: "600",
                                padding: "2px 7px",
                                borderRadius: "4px",
                                background: u.status === "Active" ? "#ecfdf5" : "#fef2f2",
                                color: u.status === "Active" ? "#047857" : "#dc2626",
                              }}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td style={{ padding: "14px 16px", color: "#0f172a", fontSize: "12px", fontWeight: "500" }}>
                            {u.lastActive || "Recently"}
                          </td>
                          <td style={{ padding: "14px 16px", color: "#64748b", fontSize: "12px" }}>
                            {u.joinedDate || "—"}
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right" }}>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id)}
                              title="Delete user"
                              style={{
                                padding: "6px 8px",
                                background: "#fff1f2",
                                border: "1px solid #fecdd3",
                                borderRadius: "6px",
                                color: "#e11d48",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <IconTrash />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: "36px 20px", textAlign: "center", color: "#64748b" }}>
                No users found. Click Refresh above to fetch registered accounts.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Payments Tab */}
      {activeTab === "payments" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Payments Table Card */}
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#0f172a" }}>Payment History &amp; Subscriptions</h3>
                <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>Track Razorpay orders and offline/manual payments synced with Appwrite `payments` collection.</p>
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                <input
                  type="text"
                  placeholder="Search customer, email, plan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    padding: "7px 14px",
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontSize: "12.5px",
                    width: "240px",
                    outline: "none",
                  }}
                />
                <button
                  type="button"
                  onClick={handleOpenManualPaymentModal}
                  style={{
                    padding: "7px 14px",
                    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
                    color: "#ffffff",
                    border: "1px solid #0f172a",
                    borderRadius: "6px",
                    fontSize: "12.5px",
                    fontWeight: "600",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                  }}
                >
                  <IconPlus />
                  <span>+ Grant Access</span>
                </button>
              </div>
            </div>

            {payments.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      <th style={{ padding: "12px 16px" }}>Customer Info</th>
                      <th style={{ padding: "12px 16px" }}>Plan Name</th>
                      <th style={{ padding: "12px 16px" }}>Amount</th>
                      <th style={{ padding: "12px 16px" }}>Order / Payment ID</th>
                      <th style={{ padding: "12px 16px" }}>Status</th>
                      <th style={{ padding: "12px 16px" }}>Paid At</th>
                      <th style={{ padding: "12px 16px" }}>Expires At / Access</th>
                      <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments
                      .filter((p) => {
                        if (!searchQuery.trim()) return true;
                        const q = searchQuery.toLowerCase();
                        return (
                          (p.customerName || "").toLowerCase().includes(q) ||
                          (p.customerEmail || "").toLowerCase().includes(q) ||
                          (p.orderId || "").toLowerCase().includes(q) ||
                          (p.paymentId || "").toLowerCase().includes(q) ||
                          (p.planName || "").toLowerCase().includes(q) ||
                          (p.status || "").toLowerCase().includes(q)
                        );
                      })
                      .map((p, idx) => {
                        const rowId = p.$id || p.id;
                        const statusLower = (p.status || "").toLowerCase();
                        const isSuccess = statusLower === "captured" || statusLower === "active" || statusLower === "paid" || statusLower === "success";

                        let expiryBadge = null;
                        if (p.expiresAt) {
                          const expDate = new Date(p.expiresAt);
                          const isExpired = expDate.getTime() < Date.now();
                          const formattedExp = expDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
                          
                          // Days remaining
                          const diffDays = Math.ceil((expDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

                          expiryBadge = (
                            <div>
                              <div style={{ fontSize: "12px", fontWeight: "600", color: isExpired ? "#ef4444" : "#0f172a" }}>
                                {formattedExp}
                              </div>
                              <div style={{ fontSize: "10.5px", color: isExpired ? "#dc2626" : "#16a34a", fontWeight: "500" }}>
                                {isExpired ? "Expired" : `${diffDays} days left`}
                              </div>
                            </div>
                          );
                        } else {
                          expiryBadge = <span style={{ fontSize: "11px", color: "#94a3b8" }}>—</span>;
                        }

                        return (
                          <tr key={`${rowId}-${idx}`} style={{ borderBottom: "1px solid #f1f5f9" }}>
                            <td style={{ padding: "14px 16px" }}>
                              <div>
                                <div style={{ fontSize: "13.5px", fontWeight: "600", color: "#0f172a" }}>
                                  {p.customerName || "Customer"}
                                </div>
                                <div style={{ fontSize: "11.5px", color: "#64748b" }}>
                                  {p.customerEmail || p.customerPhone || "No contact info"}
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: "14px 16px" }}>
                              <span style={{ fontSize: "12px", fontWeight: "600", color: "#1e293b", background: "#f1f5f9", padding: "3px 8px", borderRadius: "4px" }}>
                                {p.planName || p.planId || "Wealth Pass"}
                              </span>
                            </td>
                            <td style={{ padding: "14px 16px", fontSize: "13.5px", fontWeight: "700", color: "#0f172a" }}>
                              ₹{(p.amount || 0).toLocaleString()}
                            </td>
                            <td style={{ padding: "14px 16px", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "11.5px", color: "#475569" }}>
                              <div><span style={{ color: "#94a3b8" }}>Order:</span> {p.orderId || "—"}</div>
                              {p.paymentId && <div style={{ fontSize: "10.5px", color: "#64748b" }}><span style={{ color: "#94a3b8" }}>Pay ID:</span> {p.paymentId}</div>}
                            </td>
                            <td style={{ padding: "14px 16px" }}>
                              <span
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "600",
                                  padding: "2px 7px",
                                  borderRadius: "4px",
                                  background: isSuccess ? "#ecfdf5" : "#fef2f2",
                                  color: isSuccess ? "#047857" : "#dc2626",
                                  textTransform: "capitalize",
                                }}
                              >
                                {p.status || "Completed"}
                              </span>
                            </td>
                            <td style={{ padding: "14px 16px", color: "#64748b", fontSize: "12px" }}>
                              {p.paidAt ? new Date(p.paidAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : (p.createdAt || p.$createdAt || "—")}
                            </td>
                            <td style={{ padding: "14px 16px" }}>
                              {expiryBadge}
                            </td>
                            <td style={{ padding: "14px 16px", textAlign: "right" }}>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditPaymentModal(p)}
                                  title="Edit payment & access details"
                                  style={{
                                    padding: "6px 10px",
                                    background: "#f1f5f9",
                                    border: "1px solid #cbd5e1",
                                    borderRadius: "6px",
                                    color: "#334155",
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "5px",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    transition: "all 0.15s ease",
                                  }}
                                >
                                  <IconEdit />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (confirm(`Are you sure you want to delete payment record (${p.orderId || rowId})?`)) {
                                      const res = await deletePaymentRecord(rowId);
                                      if (res.success) {
                                        showNotification("Payment record deleted from database", "info");
                                      } else {
                                        showNotification(`Failed deleting payment: ${res.error}`, "error");
                                      }
                                    }
                                  }}
                                  title="Delete payment record"
                                  style={{
                                    padding: "6px 8px",
                                    background: "#fff1f2",
                                    border: "1px solid #fecdd3",
                                    borderRadius: "6px",
                                    color: "#e11d48",
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    transition: "all 0.15s ease",
                                  }}
                                >
                                  <IconTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: "36px 20px", textAlign: "center", color: "#64748b" }}>
                No payment records found. Click Refresh above or create a manual payment.
              </div>
            )}
          </div>

          {/* Manual Payment / Edit Payment Modal */}
          {isManualPaymentModalOpen && (
            <div
              style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(15, 23, 42, 0.7)",
                backdropFilter: "blur(6px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 9999,
                padding: "20px",
              }}
              onClick={() => !isSubmittingPayment && setIsManualPaymentModalOpen(false)}
            >
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "16px",
                  boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(15, 23, 42, 0.08)",
                  width: "100%",
                  maxWidth: "560px",
                  maxHeight: "92vh",
                  overflowY: "auto",
                  padding: "26px",
                  border: "1px solid #e2e8f0",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px", borderBottom: "1px solid #f1f5f9", paddingBottom: "16px" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                      <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "#0f172a", letterSpacing: "-0.01em" }}>
                        {editingPaymentRecord ? "Edit Payment Record" : "Grant Access / Manual Payment"}
                      </h3>
                      {editingPaymentRecord && (
                        <span
                          style={{
                            fontSize: "11px",
                            padding: "2px 7px",
                            borderRadius: "999px",
                            background: "#fef3c7",
                            color: "#92400e",
                            fontWeight: "700",
                            border: "1px solid #fde68a",
                          }}
                        >
                          Editing
                        </span>
                      )}
                    </div>
                    <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b" }}>
                      {editingPaymentRecord
                        ? `Update details and membership validity for record ${editingPaymentRecord.orderId || editingPaymentRecord.id}`
                        : "Add an offline payment record and set premium access expiry for a user."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => !isSubmittingPayment && setIsManualPaymentModalOpen(false)}
                    style={{
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      color: "#64748b",
                      cursor: "pointer",
                      fontSize: "15px",
                      width: "32px",
                      height: "32px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.15s ease",
                    }}
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSaveManualPayment} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {/* Select User Mode */}
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#334155", display: "block", marginBottom: "6px" }}>
                      Target User Account
                    </label>
                    <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setManualPaymentUserMode("existing");
                        }}
                        style={{
                          flex: 1,
                          padding: "8px 12px",
                          borderRadius: "8px",
                          border: manualPaymentUserMode === "existing" ? "2px solid #0f172a" : "1px solid #cbd5e1",
                          background: manualPaymentUserMode === "existing" ? "#0f172a" : "#f8fafc",
                          color: manualPaymentUserMode === "existing" ? "#ffffff" : "#475569",
                          fontSize: "12px",
                          fontWeight: "600",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        Select Existing User ({users.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setManualPaymentUserMode("custom");
                          setSelectedUserId("");
                          setManualPaymentForm((prev) => ({
                            ...prev,
                            userId: "",
                            customerName: "",
                            customerEmail: "",
                            paymentId: generateManualPaymentRef(),
                          }));
                        }}
                        style={{
                          flex: 1,
                          padding: "8px 12px",
                          borderRadius: "8px",
                          border: manualPaymentUserMode === "custom" ? "2px solid #0f172a" : "1px solid #cbd5e1",
                          background: manualPaymentUserMode === "custom" ? "#0f172a" : "#f8fafc",
                          color: manualPaymentUserMode === "custom" ? "#ffffff" : "#475569",
                          fontSize: "12px",
                          fontWeight: "600",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        Enter User Manually
                      </button>
                    </div>

                    {manualPaymentUserMode === "existing" && (
                      <div>
                        {selectedUserId ? (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              padding: "12px 14px",
                              background: "#f8fafc",
                              border: "1.5px solid #e2e8f0",
                              borderRadius: "10px",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <div
                                style={{
                                  width: "38px",
                                  height: "38px",
                                  borderRadius: "50%",
                                  background: "linear-gradient(135deg, #b45309 0%, #d97706 100%)",
                                  color: "#ffffff",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontWeight: "700",
                                  fontSize: "14px",
                                  boxShadow: "0 2px 4px rgba(180, 83, 9, 0.2)",
                                }}
                              >
                                {(manualPaymentForm.customerName || manualPaymentForm.customerEmail || "U")[0].toUpperCase()}
                              </div>
                              <div>
                                <div style={{ fontSize: "13.5px", fontWeight: "700", color: "#0f172a" }}>
                                  {manualPaymentForm.customerName || "Unnamed User"}
                                </div>
                                <div style={{ fontSize: "11.5px", color: "#64748b" }}>
                                  {manualPaymentForm.customerEmail} • <span style={{ fontFamily: "monospace", fontSize: "10.5px", color: "#94a3b8" }}>ID: {manualPaymentForm.userId}</span>
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setUserPickerSearch("");
                                setIsUserPickerModalOpen(true);
                              }}
                              style={{
                                padding: "6px 12px",
                                background: "#ffffff",
                                border: "1px solid #cbd5e1",
                                borderRadius: "6px",
                                fontSize: "12px",
                                fontWeight: "600",
                                color: "#0f172a",
                                cursor: "pointer",
                                boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                              }}
                            >
                              Change User
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setUserPickerSearch("");
                              setIsUserPickerModalOpen(true);
                            }}
                            style={{
                              width: "100%",
                              padding: "14px",
                              border: "2px dashed #cbd5e1",
                              borderRadius: "10px",
                              background: "#f8fafc",
                              color: "#b45309",
                              fontSize: "13px",
                              fontWeight: "600",
                              cursor: "pointer",
                              textAlign: "center",
                              transition: "all 0.15s ease",
                            }}
                          >
                            + Choose User from List ({users.length} registered)
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Customer Details */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                        <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#334155" }}>
                          Customer Name
                        </label>
                        {manualPaymentUserMode === "existing" && (
                          <span style={{ fontSize: "10px", color: "#94a3b8", fontWeight: "600" }}>Locked</span>
                        )}
                      </div>
                      <input
                        type="text"
                        readOnly={manualPaymentUserMode === "existing"}
                        value={manualPaymentForm.customerName}
                        onChange={(e) => setManualPaymentForm((prev) => ({ ...prev, customerName: e.target.value }))}
                        placeholder="e.g. John Doe"
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "12.5px",
                          background: manualPaymentUserMode === "existing" ? "#f1f5f9" : "#ffffff",
                          color: manualPaymentUserMode === "existing" ? "#475569" : "#0f172a",
                          cursor: manualPaymentUserMode === "existing" ? "not-allowed" : "text",
                          outline: "none",
                        }}
                      />
                    </div>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                        <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#334155" }}>
                          Email <span style={{ color: "#ef4444" }}>*</span>
                        </label>
                        {manualPaymentUserMode === "existing" && (
                          <span style={{ fontSize: "10px", color: "#94a3b8", fontWeight: "600" }}>Locked</span>
                        )}
                      </div>
                      <input
                        type="email"
                        required
                        readOnly={manualPaymentUserMode === "existing"}
                        value={manualPaymentForm.customerEmail}
                        onChange={(e) => setManualPaymentForm((prev) => ({ ...prev, customerEmail: e.target.value }))}
                        placeholder="john@example.com"
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "12.5px",
                          background: manualPaymentUserMode === "existing" ? "#f1f5f9" : "#ffffff",
                          color: manualPaymentUserMode === "existing" ? "#475569" : "#0f172a",
                          cursor: manualPaymentUserMode === "existing" ? "not-allowed" : "text",
                          outline: "none",
                        }}
                      />
                    </div>
                  </div>

                  {/* Plan Preset Selector (1 Month, 3 Months, 6 Months, 1 Year) */}
                  <div>
                    <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#334155", display: "block", marginBottom: "6px" }}>
                      Quick Duration Presets
                    </label>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                      {[
                        { key: "1_month", label: "1 Month", sub: "30 Days" },
                        { key: "3_months", label: "3 Months", sub: "90 Days" },
                        { key: "6_months", label: "6 Months", sub: "180 Days" },
                        { key: "1_year", label: "1 Year", sub: "365 Days" },
                      ].map((item) => {
                        const isSelected = manualPaymentForm.planId === item.key;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => handlePlanPresetSelect(item.key as any)}
                            style={{
                              padding: "10px 6px",
                              borderRadius: "8px",
                              border: isSelected ? "2px solid #b45309" : "1px solid #e2e8f0",
                              background: isSelected ? "#fffbeb" : "#f8fafc",
                              color: isSelected ? "#92400e" : "#334155",
                              cursor: "pointer",
                              textAlign: "center",
                              transition: "all 0.15s ease",
                            }}
                          >
                            <div style={{ fontSize: "12.5px", fontWeight: "700" }}>{item.label}</div>
                            <div style={{ fontSize: "10.5px", color: isSelected ? "#b45309" : "#64748b" }}>{item.sub}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Expiry Date & Dynamic Days Counter */}
                  <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "12px", alignItems: "center" }}>
                      <div>
                        <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#1e293b", display: "block", marginBottom: "4px" }}>
                          Access Expiry Date <span style={{ color: "#ef4444" }}>*</span>
                        </label>
                        <input
                          type="date"
                          required
                          value={manualPaymentForm.expiryDate}
                          onChange={(e) => handleExpiryDateChange(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "8px 10px",
                            border: "1px solid #cbd5e1",
                            borderRadius: "8px",
                            fontSize: "13px",
                            background: "#ffffff",
                            fontWeight: "600",
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#1e293b", display: "block", marginBottom: "4px" }}>
                          Calculated Days
                        </label>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <input
                            type="number"
                            min={1}
                            value={manualPaymentForm.daysCount || ""}
                            onChange={(e) => {
                              const days = parseInt(e.target.value, 10);
                              if (!isNaN(days)) {
                                setExpiryByDays(days, `${days} Days Pass`);
                              }
                            }}
                            style={{
                              width: "100%",
                              padding: "8px 10px",
                              border: "1px solid #cbd5e1",
                              borderRadius: "8px",
                              fontSize: "13px",
                              fontWeight: "700",
                              color: "#0f172a",
                            }}
                          />
                          <span style={{ fontSize: "12px", color: "#64748b", whiteSpace: "nowrap", fontWeight: "600" }}>days</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ marginTop: "8px", fontSize: "11.5px", color: "#64748b", lineHeight: "1.4" }}>
                      Plan label set to <strong style={{ color: "#0f172a" }}>&ldquo;{manualPaymentForm.planName}&rdquo;</strong>. Premium membership and Pro badge will be active for <strong style={{ color: "#b45309" }}>{manualPaymentForm.daysCount} days</strong> until <strong style={{ color: "#0f172a" }}>{manualPaymentForm.expiryDate || "—"}</strong>.
                    </div>
                  </div>

                  {/* Plan Name & Amount */}
                  <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "12px" }}>
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Plan Display Name
                      </label>
                      <input
                        type="text"
                        value={manualPaymentForm.planName}
                        onChange={(e) => setManualPaymentForm((prev) => ({ ...prev, planName: e.target.value }))}
                        placeholder="e.g. 1 Month Pass"
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "12.5px",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Amount (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={manualPaymentForm.amount}
                        onChange={(e) => setManualPaymentForm((prev) => ({ ...prev, amount: Number(e.target.value) }))}
                        placeholder="1999"
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "12.5px",
                          fontWeight: "700",
                          color: "#0f172a",
                        }}
                      />
                    </div>
                  </div>

                  {/* Payment Reference, Method & Status */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                        <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#334155" }}>
                          Payment Ref / Txn ID
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setManualPaymentForm((prev) => ({
                              ...prev,
                              paymentId: generateManualPaymentRef(prev.userId, prev.customerEmail),
                            }));
                          }}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#b45309",
                            fontSize: "11px",
                            cursor: "pointer",
                            padding: 0,
                            fontWeight: "600",
                            textDecoration: "underline",
                          }}
                        >
                          Regenerate
                        </button>
                      </div>
                      <input
                        type="text"
                        value={manualPaymentForm.paymentId}
                        onChange={(e) => setManualPaymentForm((prev) => ({ ...prev, paymentId: e.target.value }))}
                        placeholder="MANUAL-USR-XXXX"
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "12px",
                          fontFamily: "monospace",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Payment Method
                      </label>
                      <select
                        value={manualPaymentForm.paymentMethod}
                        onChange={(e) => setManualPaymentForm((prev) => ({ ...prev, paymentMethod: e.target.value }))}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          fontSize: "12.5px",
                          background: "#ffffff",
                        }}
                      >
                        <option value="Bank Transfer / UPI">Bank Transfer / UPI</option>
                        <option value="Cash / Cheque">Cash / Cheque</option>
                        <option value="Razorpay Manual">Razorpay Manual</option>
                        <option value="Complimentary / Trial">Complimentary / Trial</option>
                      </select>
                    </div>
                  </div>

                  {/* Payment Status */}
                  <div>
                    <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#334155", display: "block", marginBottom: "4px" }}>
                      Payment Status
                    </label>
                    <select
                      value={manualPaymentForm.status}
                      onChange={(e) => setManualPaymentForm((prev) => ({ ...prev, status: e.target.value as any }))}
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "8px",
                        fontSize: "12.5px",
                        background: "#ffffff",
                        fontWeight: "600",
                      }}
                    >
                      <option value="paid">Paid / Completed (Active Access)</option>
                      <option value="pending">Pending</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px", borderTop: "1px solid #f1f5f9", paddingTop: "16px" }}>
                    <button
                      type="button"
                      disabled={isSubmittingPayment}
                      onClick={() => setIsManualPaymentModalOpen(false)}
                      style={{
                        padding: "9px 18px",
                        background: "#ffffff",
                        border: "1px solid #cbd5e1",
                        borderRadius: "8px",
                        fontSize: "12.5px",
                        fontWeight: "600",
                        color: "#475569",
                        cursor: "pointer",
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingPayment}
                      style={{
                        padding: "9px 22px",
                        background: "linear-gradient(135deg, #b45309 0%, #d97706 100%)",
                        border: "none",
                        borderRadius: "8px",
                        fontSize: "12.5px",
                        fontWeight: "700",
                        color: "#ffffff",
                        cursor: isSubmittingPayment ? "not-allowed" : "pointer",
                        opacity: isSubmittingPayment ? 0.7 : 1,
                        boxShadow: "0 4px 12px rgba(180, 83, 9, 0.25)",
                        transition: "all 0.15s ease",
                      }}
                    >
                      {isSubmittingPayment
                        ? "Saving..."
                        : editingPaymentRecord
                        ? "Save Changes"
                        : "Grant Access & Save"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Custom User Picker Modal */}
          {isUserPickerModalOpen && (
            <div
              style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(15, 23, 42, 0.75)",
                backdropFilter: "blur(4px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 10000,
                padding: "20px",
              }}
              onClick={() => setIsUserPickerModalOpen(false)}
            >
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "14px",
                  boxShadow: "0 25px 30px -5px rgba(0, 0, 0, 0.25)",
                  width: "100%",
                  maxWidth: "500px",
                  maxHeight: "85vh",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  border: "1px solid #e2e8f0",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div style={{ padding: "18px 20px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700", color: "#0f172a" }}>
                      Select Registered User
                    </h3>
                    <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
                      Choose a user to grant manual Pro access
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsUserPickerModalOpen(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#94a3b8",
                      cursor: "pointer",
                      fontSize: "18px",
                      lineHeight: "1",
                    }}
                  >
                    ✕
                  </button>
                </div>

                {/* Search Bar */}
                <div style={{ padding: "12px 20px", background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search by name, email, or user ID..."
                    value={userPickerSearch}
                    onChange={(e) => setUserPickerSearch(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      background: "#ffffff",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "13px",
                      outline: "none",
                    }}
                  />
                </div>

                {/* User List */}
                <div style={{ overflowY: "auto", flex: 1, padding: "8px" }}>
                  {users
                    .filter((u) => {
                      if (!userPickerSearch.trim()) return true;
                      const q = userPickerSearch.toLowerCase();
                      return (
                        (u.name || "").toLowerCase().includes(q) ||
                        (u.email || "").toLowerCase().includes(q) ||
                        (u.id || "").toLowerCase().includes(q)
                      );
                    })
                    .map((u) => {
                      const isSelected = selectedUserId === u.id;
                      const initials = (u.name || u.email || "U")
                        .split(" ")
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase();

                      return (
                        <div
                          key={u.id}
                          onClick={() => {
                            handleSelectExistingUser(u.id);
                            setIsUserPickerModalOpen(false);
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "10px 12px",
                            borderRadius: "8px",
                            marginBottom: "4px",
                            cursor: "pointer",
                            background: isSelected ? "#eff6ff" : "transparent",
                            border: isSelected ? "1.5px solid #3b82f6" : "1px solid transparent",
                            transition: "all 0.1s ease",
                          }}
                          onMouseEnter={(e) => {
                            if (!isSelected) e.currentTarget.style.background = "#f8fafc";
                          }}
                          onMouseLeave={(e) => {
                            if (!isSelected) e.currentTarget.style.background = "transparent";
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <div
                              style={{
                                width: "36px",
                                height: "36px",
                                borderRadius: "50%",
                                background: isSelected
                                  ? "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)"
                                  : "linear-gradient(135deg, #64748b 0%, #475569 100%)",
                                color: "#ffffff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: "700",
                                fontSize: "13px",
                              }}
                            >
                              {initials}
                            </div>
                            <div>
                              <div style={{ fontSize: "13.5px", fontWeight: "600", color: "#0f172a" }}>
                                {u.name || "Unnamed User"}
                              </div>
                              <div style={{ fontSize: "11.5px", color: "#64748b" }}>
                                {u.email}
                              </div>
                            </div>
                          </div>

                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontFamily: "monospace", fontSize: "11px", color: "#94a3b8" }}>
                              ID: {u.id.slice(0, 10)}...
                            </div>
                          </div>
                        </div>
                      );
                    })}

                  {users.length === 0 && (
                    <div style={{ padding: "24px", textAlign: "center", color: "#94a3b8", fontSize: "13px" }}>
                      No registered users available.
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div style={{ padding: "12px 18px", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "flex-end", background: "#f8fafc" }}>
                  <button
                    type="button"
                    onClick={() => setIsUserPickerModalOpen(false)}
                    style={{
                      padding: "6px 14px",
                      background: "#ffffff",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "12.5px",
                      color: "#475569",
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Files & Media Tab */}
      {activeTab === "media" && (
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#0f172a" }}>Stored Files (Appwrite Bucket)</h3>
              <span style={{ fontSize: "12px", color: "#64748b" }}>{media.length} files available in storage bucket</span>
            </div>
            <div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                style={{ display: "none" }}
              />
              <button
                type="button"
                disabled={isUploadingFile}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 16px",
                  background: "#0f172a",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: isUploadingFile ? "wait" : "pointer",
                }}
              >
                <IconUpload />
                <span>{isUploadingFile ? "Uploading..." : "Upload File"}</span>
              </button>
            </div>
          </div>

          {media.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {media.map((file, idx) => {
                const isPdf = file.type.includes("pdf") || file.url.endsWith(".pdf");
                const isImg = file.type.startsWith("image/") || file.url.match(/\.(jpeg|jpg|png|webp|gif|svg)(\?.*)?$/i);
                return (
                  <div
                    key={`${file.id}-${idx}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "14px 18px",
                      border: "1px solid #f1f5f9",
                      borderRadius: "6px",
                      background: "#ffffff",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div
                      onClick={() => handleOpenFileDrawer(file)}
                      style={{ display: "flex", alignItems: "center", gap: "14px", cursor: "pointer", flex: 1 }}
                    >
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "6px",
                          background: isPdf ? "#fef2f2" : isImg ? "#eff6ff" : "#f8fafc",
                          color: isPdf ? "#dc2626" : isImg ? "#2563eb" : "#64748b",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {isImg ? <IconSparkles /> : <IconFileText />}
                      </div>
                      <div>
                        <div style={{ fontSize: "13.5px", fontWeight: "600", color: "#0f172a" }}>
                          {file.name}
                        </div>
                        <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "2px", display: "flex", gap: "10px" }}>
                          <span>
                            {file.size > 1048576
                              ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                              : `${(file.size / 1024).toFixed(0)} KB`}
                          </span>
                          <span>•</span>
                          <span>{file.uploadedAt || "Stored"}</span>
                          {file.category && (
                            <>
                              <span>•</span>
                              <span style={{ fontWeight: "600", color: "#475569" }}>{file.category}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <button
                        type="button"
                        onClick={() => handleOpenFileDrawer(file)}
                        style={{
                          padding: "6px 12px",
                          background: "#f8fafc",
                          border: "1px solid #e2e8f0",
                          borderRadius: "5px",
                          fontSize: "12px",
                          fontWeight: "500",
                          color: "#0f172a",
                          cursor: "pointer",
                        }}
                      >
                        View & Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFile(file.id)}
                        title="Delete file"
                        style={{
                          padding: "6px 10px",
                          background: "#fff",
                          border: "1px solid #fee2e2",
                          borderRadius: "5px",
                          fontSize: "12px",
                          color: "#dc2626",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <IconTrash />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "48px 20px", color: "#64748b", background: "#f8fafc", borderRadius: "8px", border: "1px dashed #e2e8f0" }}>
              <div style={{ fontSize: "28px", marginBottom: "8px" }}>📁</div>
              <h4 style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a", margin: "0 0 6px 0" }}>No stored files found in Appwrite bucket</h4>
              <p style={{ fontSize: "12px", margin: "0 0 16px 0", color: "#64748b" }}>
                Files uploaded to the storage bucket or attached to reports will be synchronized here in real time.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  padding: "7px 16px",
                  background: "#0f172a",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Upload First File
              </button>
            </div>
          )}
        </div>
      )}

      {/* Database Connection Tab */}
      {activeTab === "database" && (
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "24px", maxWidth: "600px" }}>
          <h3 style={{ margin: "0 0 8px 0", fontSize: "16px", fontWeight: "600", color: "#0f172a" }}>
            Database Setup
          </h3>
          <p style={{ margin: "0 0 20px 0", fontSize: "13px", color: "#64748b", lineHeight: "1.5" }}>
            Connect and synchronize all research publications, cover images, and Aethos ideas to your Appwrite backend.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <button
              type="button"
              disabled={isConnecting}
              onClick={async () => {
                setIsConnecting(true);
                try {
                  const res = await fetch("/api/appwrite/provision", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
                  const data = await res.json();
                  if (data.success) {
                    showNotification("Database initialized and synchronized", "success");
                    syncFromAppwrite();
                  } else {
                    showNotification(data.error || "Connection failed", "error");
                  }
                } catch {
                  showNotification("Could not reach backend", "error");
                } finally {
                  setIsConnecting(false);
                }
              }}
              style={{
                padding: "10px 16px",
                background: "#0f172a",
                color: "#ffffff",
                border: "none",
                borderRadius: "6px",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              {isConnecting ? "Synchronizing..." : "Initialize / Sync Database Tables"}
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* RIGHT SIDE COLUMN DRAWER FOR ALL ADDITIONS / EDITS                        */}
      {/* ========================================================================= */}
      {activeDrawer && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setActiveDrawer(null)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(15, 23, 42, 0.35)",
              backdropFilter: "blur(2px)",
              zIndex: 1000,
              transition: "opacity 0.2s ease",
            }}
          />

          {/* Slide-over Right Column Drawer (expands when in preview or split mode) */}
          <div
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width:
                (activeDrawer === "report" && reportDrawerMode === "split") || (activeDrawer === "idea" && ideaDrawerMode === "split")
                  ? "min(1420px, 98vw)"
                  : (activeDrawer === "report" && reportDrawerMode === "preview") || (activeDrawer === "idea" && ideaDrawerMode === "preview")
                  ? "min(1240px, 96vw)"
                  : "min(580px, 95vw)",
              transition: "width 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
              background: "#ffffff",
              borderLeft: "1px solid #e2e8f0",
              boxShadow: "-12px 0 40px rgba(0,0,0,0.16)",
              zIndex: 1001,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              animation: "slideInRight 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {/* Drawer Header */}
            <div
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #e2e8f0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "#f8fafc",
                flexShrink: 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700", color: "#0f172a" }}>
                    {activeDrawer === "report"
                      ? editingReport
                        ? "Edit Research Report"
                        : "Add New Research Report"
                      : activeDrawer === "idea"
                      ? editingIdea
                        ? "Edit Aethos Idea"
                        : "Add New Aethos Idea"
                      : activeDrawer === "ipo"
                      ? editingIpo
                        ? "Edit IPO Intelligence"
                        : "Add New IPO Note"
                      : activeDrawer === "file"
                      ? selectedFile
                        ? selectedFile.name
                        : "File Details"
                      : "Add Item"}
                  </h3>
                  <span style={{ fontSize: "12px", color: "#64748b" }}>
                    {activeDrawer === "report"
                      ? reportDrawerMode === "preview"
                        ? "Live preview of formatted HTML report"
                        : reportDrawerMode === "split"
                        ? "Side-by-side HTML editor and live preview"
                        : "Directly saved to database & displayed across platform"
                      : activeDrawer === "idea"
                      ? ideaDrawerMode === "preview"
                        ? "Live preview of formatted HTML Aethos idea note"
                        : ideaDrawerMode === "split"
                        ? "Side-by-side Aethos idea details, HTML editor & live preview"
                        : "Directly saved to database & displayed across platform"
                      : activeDrawer === "file"
                      ? "Stored File Inspection & Asset Management"
                      : "Directly saved to database & displayed across platform"}
                  </span>
                </div>

                {/* View Mode Switcher Tabs for Reports, Ideas & IPOs */}
                {(activeDrawer === "report" || activeDrawer === "idea" || activeDrawer === "ipo") && (
                  <div
                    style={{
                      display: "inline-flex",
                      background: "#e2e8f0",
                      padding: "3px",
                      borderRadius: "7px",
                      gap: "2px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => (activeDrawer === "report" ? setReportDrawerMode("edit") : activeDrawer === "idea" ? setIdeaDrawerMode("edit") : setIpoDrawerMode("edit"))}
                      style={{
                        padding: "4px 10px",
                        fontSize: "12px",
                        fontWeight: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "edit" ? "600" : "500",
                        background: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "edit" ? "#ffffff" : "transparent",
                        color: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "edit" ? "#0f172a" : "#64748b",
                        border: "none",
                        borderRadius: "5px",
                        boxShadow: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "edit" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                        cursor: "pointer",
                      }}
                    >
                      Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => (activeDrawer === "report" ? setReportDrawerMode("preview") : activeDrawer === "idea" ? setIdeaDrawerMode("preview") : setIpoDrawerMode("preview"))}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: "4px 10px",
                        fontSize: "12px",
                        fontWeight: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "preview" ? "600" : "500",
                        background: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "preview" ? "#ffffff" : "transparent",
                        color: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "preview" ? "#0f172a" : "#64748b",
                        border: "none",
                        borderRadius: "5px",
                        boxShadow: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "preview" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                        cursor: "pointer",
                      }}
                    >
                      <IconEye />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => (activeDrawer === "report" ? setReportDrawerMode("split") : activeDrawer === "idea" ? setIdeaDrawerMode("split") : setIpoDrawerMode("split"))}
                      style={{
                        padding: "4px 10px",
                        fontSize: "12px",
                        fontWeight: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "split" ? "600" : "500",
                        background: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "split" ? "#ffffff" : "transparent",
                        color: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "split" ? "#0f172a" : "#64748b",
                        border: "none",
                        borderRadius: "5px",
                        boxShadow: (activeDrawer === "report" ? reportDrawerMode : activeDrawer === "idea" ? ideaDrawerMode : ipoDrawerMode) === "split" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                        cursor: "pointer",
                      }}
                    >
                      Split View
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveDrawer(null)}
                style={{
                  background: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  width: "28px",
                  height: "28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "14px",
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {/* Drawer Body - Research Report Form / Preview / Split */}
            {activeDrawer === "report" && (
              <>
                {/* 1. Standard Form Mode */}
                {reportDrawerMode === "edit" && (
                  <form onSubmit={handleSaveReport} style={{ padding: "20px 24px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
                    {/* Title */}
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Publication Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={reportForm.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          const slug = val.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
                          setReportForm((prev) => ({
                            ...prev,
                            title: val,
                            slug: editingReport ? prev.slug : slug,
                          }));
                        }}
                        placeholder="e.g. Power equipment: following the capacity cycle"
                        style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                      />
                    </div>

                    {/* Slug & Company */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                          URL Slug
                        </label>
                        <input
                          type="text"
                          required
                          value={reportForm.slug}
                          onChange={(e) => setReportForm((prev) => ({ ...prev, slug: e.target.value }))}
                          placeholder="power-equipment-capacity-cycle"
                          style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", outline: "none" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                          Company / Target Focus
                        </label>
                        <input
                          type="text"
                          value={reportForm.company}
                          onChange={(e) => setReportForm((prev) => ({ ...prev, company: e.target.value }))}
                          placeholder="e.g. Power Grid Corp"
                          style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", outline: "none" }}
                        />
                      </div>
                    </div>

                    {/* Research Type & Sector */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                          Research Type
                        </label>
                        <select
                          value={reportForm.researchType}
                          onChange={(e) => setReportForm((prev) => ({ ...prev, researchType: e.target.value }))}
                          style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", background: "#ffffff", outline: "none" }}
                        >
                          {RESEARCH_TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                          Sector
                        </label>
                        <select
                          value={reportForm.sector}
                          onChange={(e) => setReportForm((prev) => ({ ...prev, sector: e.target.value }))}
                          style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", background: "#ffffff", outline: "none" }}
                        >
                          {SECTORS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Summary Deck */}
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Summary Deck
                      </label>
                      <textarea
                        rows={2}
                        value={reportForm.deck}
                        onChange={(e) => setReportForm((prev) => ({ ...prev, deck: e.target.value }))}
                        placeholder="Demand visibility meets execution reality."
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                      />
                    </div>


                    {/* Cover Picture */}
                    <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "6px" }}>
                        Cover Picture
                      </label>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 90px", gap: "10px", alignItems: "center", marginBottom: "8px" }}>
                        <input
                          type="text"
                          value={reportForm.imageUrl}
                          onChange={(e) => setReportForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                          placeholder="https://images.unsplash.com/..."
                          style={{ width: "100%", padding: "7px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", outline: "none" }}
                        />
                        <div style={{ height: "54px", borderRadius: "6px", overflow: "hidden", background: "#e2e8f0", border: "1px solid #cbd5e1" }}>
                          {reportForm.imageUrl ? (
                            <img src={reportForm.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "#94a3b8" }}>No image</div>
                          )}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                        {[
                          { label: "Power", url: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80" },
                          { label: "Industrial", url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80" },
                          { label: "Materials", url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80" },
                          { label: "Chemicals", url: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=800&q=80" },
                          { label: "Pharma", url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80" },
                        ].map((p) => (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => setReportForm((prev) => ({ ...prev, imageUrl: p.url }))}
                            style={{
                              padding: "3px 8px",
                              fontSize: "11px",
                              fontWeight: "500",
                              background: reportForm.imageUrl === p.url ? "#0f172a" : "#ffffff",
                              color: reportForm.imageUrl === p.url ? "#ffffff" : "#475569",
                              border: "1px solid #e2e8f0",
                              borderRadius: "4px",
                              cursor: "pointer",
                            }}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Access Permission (Free vs Paid) */}
                    <div style={{ background: "#f8fafc", padding: "12px 14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                      <label style={{ fontSize: "12px", fontWeight: "700", color: "#1e293b", display: "block", marginBottom: "6px" }}>
                        Report Access Permission
                      </label>
                      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                        <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12.5px", cursor: "pointer", fontWeight: !reportForm.isFree ? "700" : "400", color: !reportForm.isFree ? "#0f172a" : "#64748b" }}>
                          <input
                            type="radio"
                            name="reportAccessLevelEdit"
                            checked={!reportForm.isFree}
                            onChange={() => setReportForm((prev) => ({ ...prev, isFree: false }))}
                          />
                          🔒 Paid Access (Default - Subscribers Only)
                        </label>
                        <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12.5px", cursor: "pointer", fontWeight: reportForm.isFree ? "700" : "400", color: reportForm.isFree ? "#15803d" : "#64748b" }}>
                          <input
                            type="radio"
                            name="reportAccessLevelEdit"
                            checked={reportForm.isFree}
                            onChange={() => setReportForm((prev) => ({ ...prev, isFree: true }))}
                          />
                          🔓 Free Access (Public to All)
                        </label>
                      </div>
                      <span style={{ fontSize: "11px", color: "#64748b", display: "block", marginTop: "6px" }}>
                        {reportForm.isFree
                          ? "This report will be accessible to every user regardless of subscription status."
                          : "By default, this report is locked for Paid / Pro Members only."}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "18px", alignItems: "center", paddingTop: "2px", flexWrap: "wrap" }}>
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12.5px", color: "#334155", cursor: "pointer" }}>
                        <input
                          type="checkbox"
                          checked={reportForm.isNew}
                          onChange={(e) => setReportForm((prev) => ({ ...prev, isNew: e.target.checked }))}
                        />
                        <span>Show &quot;NEW&quot; Tag</span>
                      </label>
                    </div>

                    {/* HTML Content Editor */}
                    <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "14px" }}>
                      <input
                        type="file"
                        ref={htmlFileInputRef}
                        accept=".html,.htm,text/html,text/plain"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleHtmlFileUpload(f);
                          e.target.value = "";
                        }}
                      />

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "6px" }}>
                        <div>
                          <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block" }}>
                            Report Content (HTML Code)
                          </label>
                          <span style={{ fontSize: "11px", color: "#64748b" }}>
                            Paste HTML code, drag &amp; drop .html file, or load template
                          </span>
                        </div>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            type="button"
                            onClick={() => htmlFileInputRef.current?.click()}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              fontSize: "11px",
                              fontWeight: "500",
                              color: "#0f172a",
                              background: "#f1f5f9",
                              border: "1px solid #cbd5e1",
                              borderRadius: "4px",
                              padding: "3px 8px",
                              cursor: "pointer",
                            }}
                          >
                            <IconUpload />
                            Upload HTML
                          </button>
                          <button
                            type="button"
                            onClick={handleLoadTemplate}
                            style={{
                              fontSize: "11px",
                              fontWeight: "500",
                              color: "#475569",
                              background: "#f1f5f9",
                              border: "1px solid #cbd5e1",
                              borderRadius: "4px",
                              padding: "3px 8px",
                              cursor: "pointer",
                            }}
                          >
                            Template
                          </button>
                          <button
                            type="button"
                            onClick={handleClearHtml}
                            style={{
                              fontSize: "11px",
                              fontWeight: "500",
                              color: "#ef4444",
                              background: "#fef2f2",
                              border: "1px solid #fecaca",
                              borderRadius: "4px",
                              padding: "3px 8px",
                              cursor: "pointer",
                            }}
                          >
                            Clear
                          </button>
                          <button
                            type="button"
                            onClick={() => setReportDrawerMode("preview")}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              fontSize: "11px",
                              fontWeight: "600",
                              color: "#2563eb",
                              background: "#eff6ff",
                              border: "1px solid #bfdbfe",
                              borderRadius: "4px",
                              padding: "3px 8px",
                              cursor: "pointer",
                            }}
                          >
                            <IconEye />
                            Preview
                          </button>
                        </div>
                      </div>

                      {/* Dropzone & Textarea */}
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingHtml(true);
                        }}
                        onDragLeave={() => setIsDraggingHtml(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingHtml(false);
                          const file = e.dataTransfer.files?.[0];
                          if (file) handleHtmlFileUpload(file);
                        }}
                        style={{
                          position: "relative",
                          border: isDraggingHtml ? "2px dashed #3b82f6" : "1px solid #cbd5e1",
                          borderRadius: "6px",
                          background: isDraggingHtml ? "rgba(59, 130, 246, 0.08)" : "#0f172a",
                          overflow: "hidden",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {isDraggingHtml && (
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              zIndex: 10,
                              background: "rgba(15, 23, 42, 0.88)",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "8px",
                              color: "#60a5fa",
                              fontSize: "13px",
                              fontWeight: "600",
                              pointerEvents: "none",
                            }}
                          >
                            <IconUpload />
                            <span>Drop .html file here to load content</span>
                          </div>
                        )}

                        <textarea
                          rows={14}
                          value={reportForm.htmlContent}
                          onChange={(e) => setReportForm((prev) => ({ ...prev, htmlContent: e.target.value }))}
                          placeholder="Paste HTML code here, or drag & drop a .html file..."
                          spellCheck={false}
                          style={{
                            width: "100%",
                            padding: "12px 14px",
                            border: "none",
                            fontSize: "12px",
                            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                            lineHeight: "1.5",
                            background: "transparent",
                            color: "#f8fafc",
                            outline: "none",
                            resize: "vertical",
                            display: "block",
                          }}
                        />

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "6px 12px",
                            background: "#080c14",
                            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                            fontSize: "11px",
                            color: "#94a3b8",
                          }}
                        >
                          <span>Drag &amp; drop .html file or click Upload HTML</span>
                          <button
                            type="button"
                            onClick={() => htmlFileInputRef.current?.click()}
                            style={{
                              background: "transparent",
                              border: "none",
                              color: "#60a5fa",
                              cursor: "pointer",
                              padding: 0,
                              fontSize: "11px",
                              fontWeight: "500",
                              textDecoration: "underline",
                            }}
                          >
                            Browse file
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* PDF URL / File Picker */}
                    <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "14px" }}>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        PDF Document URL / File Reference (Optional)
                      </label>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 160px", gap: "8px", alignItems: "center" }}>
                        <input
                          type="text"
                          value={reportForm.pdfUrl}
                          onChange={(e) => setReportForm((prev) => ({ ...prev, pdfUrl: e.target.value }))}
                          placeholder="https://... or Appwrite Storage URL"
                          style={{ width: "100%", padding: "7px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", outline: "none" }}
                        />
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              setReportForm((prev) => ({ ...prev, pdfUrl: e.target.value }));
                              showNotification("Selected PDF file from Storage bucket", "info");
                            }
                          }}
                          style={{ width: "100%", padding: "7px 8px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", background: "#ffffff", color: "#334155", cursor: "pointer" }}
                        >
                          <option value="">📁 Select from Files...</option>
                          {media.map((file) => (
                            <option key={file.id} value={file.url}>
                              {file.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Drawer Sticky Footer Actions */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #e2e8f0", paddingTop: "14px", marginTop: "auto" }}>
                      <button
                        type="button"
                        onClick={() => setReportDrawerMode("preview")}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "8px 14px",
                          background: "#f8fafc",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "12.5px",
                          fontWeight: "600",
                          color: "#334155",
                          cursor: "pointer",
                        }}
                      >
                        <IconEye />
                        Expand Preview
                      </button>

                      <div style={{ display: "flex", gap: "10px" }}>
                        <button
                          type="button"
                          onClick={() => setActiveDrawer(null)}
                          style={{ padding: "8px 16px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", fontWeight: "500", color: "#475569", cursor: "pointer" }}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          style={{ padding: "8px 18px", background: "#0f172a", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: "600", color: "#ffffff", cursor: "pointer" }}
                        >
                          {editingReport ? "Save Changes" : "Create Report"}
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {/* 2. Full Live Preview Mode inside Expanded Drawer */}
                {reportDrawerMode === "preview" && (
                  <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", background: "#f8fafc" }}>
                    <div style={{ flex: 1, padding: "20px 24px", display: "flex", flexDirection: "column", overflow: "hidden" }}>
                      <div style={{ maxWidth: "1000px", width: "100%", height: "100%", margin: "0 auto", background: "#ffffff", borderRadius: "10px", border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column" }}>
                        <DynamicReportFrame
                          htmlContent={reportForm.htmlContent || "<p style='color:#64748b; padding: 24px;'>No HTML content provided.</p>"}
                          height="100%"
                          minHeight="100%"
                        />
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "14px 24px",
                        background: "#ffffff",
                        borderTop: "1px solid #e2e8f0",
                        flexShrink: 0,
                      }}
                    >
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          onClick={() => setReportDrawerMode("edit")}
                          style={{
                            padding: "7px 14px",
                            background: "#ffffff",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            fontSize: "12.5px",
                            fontWeight: "600",
                            color: "#334155",
                            cursor: "pointer",
                          }}
                        >
                          ← Back to Editor
                        </button>
                        <button
                          type="button"
                          onClick={() => setReportDrawerMode("split")}
                          style={{
                            padding: "7px 14px",
                            background: "#ffffff",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            fontSize: "12.5px",
                            fontWeight: "600",
                            color: "#334155",
                            cursor: "pointer",
                          }}
                        >
                          Split View
                        </button>
                      </div>

                      <div style={{ display: "flex", gap: "10px" }}>
                        <button
                          type="button"
                          onClick={() => setActiveDrawer(null)}
                          style={{
                            padding: "7px 16px",
                            background: "#ffffff",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            fontSize: "12.5px",
                            fontWeight: "500",
                            color: "#64748b",
                            cursor: "pointer",
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleSaveReport(e as any)}
                          style={{
                            padding: "7px 18px",
                            background: "#0f172a",
                            border: "none",
                            borderRadius: "6px",
                            fontSize: "12.5px",
                            fontWeight: "600",
                            color: "#ffffff",
                            cursor: "pointer",
                          }}
                        >
                          {editingReport ? "Save Changes" : "Create Report"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Split View: Form on Left, Live Preview on Right */}
                {reportDrawerMode === "split" && (
                  <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
                    {/* Left Form Column */}
                    <div style={{ width: "480px", minWidth: "440px", borderRight: "1px solid #e2e8f0", display: "flex", flexDirection: "column", background: "#ffffff" }}>
                      <form onSubmit={handleSaveReport} style={{ padding: "20px 24px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
                        {/* Title */}
                        <div>
                          <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                            Publication Title *
                          </label>
                          <input
                            type="text"
                            required
                            value={reportForm.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              const slug = val.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
                              setReportForm((prev) => ({
                                ...prev,
                                title: val,
                                slug: editingReport ? prev.slug : slug,
                              }));
                            }}
                            placeholder="e.g. Power equipment: following the capacity cycle"
                            style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                          />
                        </div>

                        {/* Slug & Company */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                          <div>
                            <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                              URL Slug
                            </label>
                            <input
                              type="text"
                              required
                              value={reportForm.slug}
                              onChange={(e) => setReportForm((prev) => ({ ...prev, slug: e.target.value }))}
                              placeholder="power-equipment-capacity-cycle"
                              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", outline: "none" }}
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                              Company / Target Focus
                            </label>
                            <input
                              type="text"
                              value={reportForm.company}
                              onChange={(e) => setReportForm((prev) => ({ ...prev, company: e.target.value }))}
                              placeholder="e.g. Power Grid Corp"
                              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", outline: "none" }}
                            />
                          </div>
                        </div>

                        {/* Research Type & Sector */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                          <div>
                            <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                              Research Type
                            </label>
                            <select
                              value={reportForm.researchType}
                              onChange={(e) => setReportForm((prev) => ({ ...prev, researchType: e.target.value }))}
                              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", background: "#ffffff", outline: "none" }}
                            >
                              {RESEARCH_TYPES.map((t) => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                              Sector
                            </label>
                            <select
                              value={reportForm.sector}
                              onChange={(e) => setReportForm((prev) => ({ ...prev, sector: e.target.value }))}
                              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", background: "#ffffff", outline: "none" }}
                            >
                              {SECTORS.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Summary Deck */}
                        <div>
                          <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                            Summary Deck
                          </label>
                          <textarea
                            rows={2}
                            value={reportForm.deck}
                            onChange={(e) => setReportForm((prev) => ({ ...prev, deck: e.target.value }))}
                            placeholder="Demand visibility meets execution reality."
                            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                          />
                        </div>

                        {/* Cover Picture */}
                        <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                          <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "6px" }}>
                            Cover Picture
                          </label>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 90px", gap: "10px", alignItems: "center", marginBottom: "8px" }}>
                            <input
                              type="text"
                              value={reportForm.imageUrl}
                              onChange={(e) => setReportForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                              placeholder="https://images.unsplash.com/..."
                              style={{ width: "100%", padding: "7px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", outline: "none" }}
                            />
                            <div style={{ height: "54px", borderRadius: "6px", overflow: "hidden", background: "#e2e8f0", border: "1px solid #cbd5e1" }}>
                              {reportForm.imageUrl ? (
                                <img src={reportForm.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                              ) : (
                                <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "#94a3b8" }}>No image</div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Access Permission (Free vs Paid) */}
                        <div style={{ background: "#f8fafc", padding: "10px 12px", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
                          <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#1e293b", display: "block", marginBottom: "4px" }}>
                            Report Access Permission
                          </label>
                          <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                            <label style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "12px", cursor: "pointer", fontWeight: !reportForm.isFree ? "700" : "400", color: !reportForm.isFree ? "#0f172a" : "#64748b" }}>
                              <input
                                type="radio"
                                name="reportAccessLevelSplit"
                                checked={!reportForm.isFree}
                                onChange={() => setReportForm((prev) => ({ ...prev, isFree: false }))}
                              />
                              🔒 Paid Access (Default)
                            </label>
                            <label style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "12px", cursor: "pointer", fontWeight: reportForm.isFree ? "700" : "400", color: reportForm.isFree ? "#15803d" : "#64748b" }}>
                              <input
                                type="radio"
                                name="reportAccessLevelSplit"
                                checked={reportForm.isFree}
                                onChange={() => setReportForm((prev) => ({ ...prev, isFree: true }))}
                              />
                              🔓 Free Access (Public)
                            </label>
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: "14px", alignItems: "center", paddingTop: "2px", flexWrap: "wrap" }}>
                          <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#334155", cursor: "pointer" }}>
                            <input
                              type="checkbox"
                              checked={reportForm.isNew}
                              onChange={(e) => setReportForm((prev) => ({ ...prev, isNew: e.target.checked }))}
                            />
                            <span>New</span>
                          </label>
                        </div>

                        {/* HTML Content Editor */}
                        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "14px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "4px" }}>
                            <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155" }}>
                              HTML Content
                            </label>
                            <div style={{ display: "flex", gap: "4px" }}>
                              <button
                                type="button"
                                onClick={() => htmlFileInputRef.current?.click()}
                                style={{ display: "inline-flex", alignItems: "center", gap: "3px", fontSize: "11px", color: "#0f172a", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "4px", padding: "2px 6px", cursor: "pointer" }}
                              >
                                <IconUpload />
                                Upload
                              </button>
                              <button
                                type="button"
                                onClick={handleLoadTemplate}
                                style={{ fontSize: "11px", color: "#475569", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "4px", padding: "2px 6px", cursor: "pointer" }}
                              >
                                Template
                              </button>
                              <button
                                type="button"
                                onClick={handleClearHtml}
                                style={{ fontSize: "11px", color: "#ef4444", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "4px", padding: "2px 6px", cursor: "pointer" }}
                              >
                                Clear
                              </button>
                            </div>
                          </div>

                          <div
                            onDragOver={(e) => {
                              e.preventDefault();
                              setIsDraggingHtml(true);
                            }}
                            onDragLeave={() => setIsDraggingHtml(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingHtml(false);
                              const file = e.dataTransfer.files?.[0];
                              if (file) handleHtmlFileUpload(file);
                            }}
                            style={{
                              position: "relative",
                              border: isDraggingHtml ? "2px dashed #3b82f6" : "1px solid #cbd5e1",
                              borderRadius: "6px",
                              background: isDraggingHtml ? "rgba(59, 130, 246, 0.08)" : "#0f172a",
                              overflow: "hidden",
                              transition: "all 0.15s ease",
                            }}
                          >
                            {isDraggingHtml && (
                              <div
                                style={{
                                  position: "absolute",
                                  inset: 0,
                                  zIndex: 10,
                                  background: "rgba(15, 23, 42, 0.88)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: "6px",
                                  color: "#60a5fa",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  pointerEvents: "none",
                                }}
                              >
                                <IconUpload />
                                <span>Drop .html file here</span>
                              </div>
                            )}

                            <textarea
                              rows={12}
                              value={reportForm.htmlContent}
                              onChange={(e) => setReportForm((prev) => ({ ...prev, htmlContent: e.target.value }))}
                              placeholder="Paste HTML code here, or drag & drop .html file..."
                              spellCheck={false}
                              style={{
                                width: "100%",
                                padding: "10px 12px",
                                border: "none",
                                fontSize: "11.5px",
                                fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                                lineHeight: "1.45",
                                background: "transparent",
                                color: "#f8fafc",
                                outline: "none",
                                resize: "vertical",
                                display: "block",
                              }}
                            />

                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "4px 8px",
                                background: "#080c14",
                                borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                                fontSize: "10.5px",
                                color: "#94a3b8",
                              }}
                            >
                              <span>Drag &amp; drop .html</span>
                              <button
                                type="button"
                                onClick={() => htmlFileInputRef.current?.click()}
                                style={{ background: "transparent", border: "none", color: "#60a5fa", cursor: "pointer", padding: 0, fontSize: "10.5px", textDecoration: "underline" }}
                              >
                                Browse
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Sticky Footer */}
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", borderTop: "1px solid #e2e8f0", paddingTop: "12px", marginTop: "auto" }}>
                          <button
                            type="button"
                            onClick={() => setActiveDrawer(null)}
                            style={{ padding: "7px 14px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", color: "#475569", cursor: "pointer" }}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            style={{ padding: "7px 16px", background: "#0f172a", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: "600", color: "#ffffff", cursor: "pointer" }}
                          >
                            {editingReport ? "Save" : "Create"}
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Right Preview Column */}
                    <div style={{ flex: 1, background: "#f8fafc", padding: "16px 20px", display: "flex", flexDirection: "column", overflow: "hidden" }}>
                      <div style={{ background: "#ffffff", borderRadius: "8px", border: "1px solid #e2e8f0", overflow: "hidden", height: "100%", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column" }}>
                        <div style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b", padding: "10px 16px", borderBottom: "1px solid #f1f5f9", background: "#ffffff", flexShrink: 0 }}>
                          Live HTML Preview
                        </div>
                        <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
                          <DynamicReportFrame
                            htmlContent={reportForm.htmlContent || "<p style='color:#64748b; padding: 16px;'>No HTML content provided.</p>"}
                            height="100%"
                            minHeight="100%"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Drawer Body - Aethos Idea Full 3-Mode Editor, Preview & Split View */}
            {activeDrawer === "idea" && (
              <>
                {/* Hidden HTML File Input for Ideas */}
                <input
                  type="file"
                  ref={ideaHtmlFileInputRef}
                  accept=".html,.htm,.json"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleIdeaHtmlFileUpload(file);
                  }}
                />

                {/* 1. Preview Mode */}
                {ideaDrawerMode === "preview" && (
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
                    {/* Top Action Bar in Preview */}
                    <div
                      style={{
                        padding: "10px 24px",
                        background: "#f1f5f9",
                        borderBottom: "1px solid #e2e8f0",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: "12px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontWeight: "700", color: "#0f172a" }}>{ideaForm.company || "Untitled Idea"}</span>
                        {ideaForm.ticker && (
                          <span style={{ fontSize: "11px", color: "#64748b", background: "#e2e8f0", padding: "1px 6px", borderRadius: "3px", fontWeight: "600" }}>
                            {ideaForm.ticker}
                          </span>
                        )}
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: "600",
                            padding: "1px 7px",
                            borderRadius: "4px",
                            background: ideaForm.coverage === "Coverage ongoing" ? "#ecfdf5" : ideaForm.coverage === "Under review" ? "#fffbeb" : "#f1f5f9",
                            color: ideaForm.coverage === "Coverage ongoing" ? "#065f46" : ideaForm.coverage === "Under review" ? "#b45309" : "#64748b",
                          }}
                        >
                          {ideaForm.coverage}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          onClick={() => setIdeaDrawerMode("edit")}
                          style={{ padding: "4px 10px", fontSize: "12px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "5px", color: "#334155", cursor: "pointer", fontWeight: "500" }}
                        >
                          Edit Aethos Idea Form
                        </button>
                        <button
                          type="button"
                          onClick={() => setIdeaDrawerMode("split")}
                          style={{ padding: "4px 10px", fontSize: "12px", background: "#0f172a", border: "none", borderRadius: "5px", color: "#ffffff", cursor: "pointer", fontWeight: "500" }}
                        >
                          Split View
                        </button>
                      </div>
                    </div>

                    {/* Live HTML Frame */}
                    <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
                      <DynamicReportFrame
                        htmlContent={
                          ideaForm.htmlContent ||
                          `<div style="font-family: system-ui, -apple-system, sans-serif; padding: 40px; text-align: center; color: #64748b;">
                            <h3 style="color: #0f172a; margin-bottom: 8px;">No HTML Content Added Yet</h3>
                            <p style="font-size: 14px; max-width: 480px; margin: 0 auto 20px;">You can upload an .html report file, load our standard clean template, or paste HTML code in the Editor or Split View.</p>
                          </div>`
                        }
                        height="100%"
                        minHeight="100%"
                      />
                    </div>
                  </div>
                )}

                {/* 2. Full Edit Mode */}
                {ideaDrawerMode === "edit" && (
                  <form onSubmit={handleSaveIdea} style={{ padding: "20px 24px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "12px" }}>
                      <div>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                          Company Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={ideaForm.company}
                          onChange={(e) => {
                            const val = e.target.value;
                            const autoSlug = val.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
                            setIdeaForm((prev) => ({
                              ...prev,
                              company: val,
                              slug: editingIdea ? prev.slug : autoSlug,
                            }));
                          }}
                          placeholder="e.g. RACL Geartech Limited"
                          style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                          Ticker Symbol *
                        </label>
                        <input
                          type="text"
                          required
                          value={ideaForm.ticker}
                          onChange={(e) => {
                            const val = e.target.value;
                            setIdeaForm((prev) => ({
                              ...prev,
                              ticker: val,
                              slug: !editingIdea && !prev.company ? val.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-") : prev.slug,
                            }));
                          }}
                          placeholder="RACLGEAR"
                          style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                        />
                      </div>
                    </div>

                    {/* URL Slug & Sector */}
                    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "12px" }}>
                      <div>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                          URL Slug *
                        </label>
                        <input
                          type="text"
                          required
                          value={ideaForm.slug}
                          onChange={(e) => setIdeaForm((prev) => ({ ...prev, slug: e.target.value }))}
                          placeholder="racl-geartech or raclgear"
                          style={{
                            width: "100%",
                            padding: "8px 12px",
                            border: isIdeaSlugDuplicate(ideaForm.slug)
                              ? "1px solid #dc2626"
                              : "1px solid #cbd5e1",
                            borderRadius: "6px",
                            fontSize: "13px",
                            background: "#ffffff",
                          }}
                        />
                        {isIdeaSlugDuplicate(ideaForm.slug) && (
                          <span style={{ fontSize: "11px", color: "#dc2626", marginTop: "3px", display: "block", fontWeight: "500" }}>
                            ⚠️ An idea with URL slug &quot;{ideaForm.slug.trim()}&quot; already exists.
                          </span>
                        )}
                      </div>
                      <div>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                          Sector
                        </label>
                        <input
                          type="text"
                          value={ideaForm.sector}
                          onChange={(e) => setIdeaForm((prev) => ({ ...prev, sector: e.target.value }))}
                          placeholder="Auto components"
                          style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                        />
                      </div>
                    </div>

                    {/* Access Permission (Free vs Paid) */}
                    <div style={{ background: "#f8fafc", padding: "12px 14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                      <label style={{ fontSize: "12px", fontWeight: "700", color: "#1e293b", display: "block", marginBottom: "6px" }}>
                        Idea Access Permission
                      </label>
                      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                        <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12.5px", cursor: "pointer", fontWeight: !ideaForm.isFree ? "700" : "400", color: !ideaForm.isFree ? "#0f172a" : "#64748b" }}>
                          <input
                            type="radio"
                            name="ideaAccessLevelEdit"
                            checked={!ideaForm.isFree}
                            onChange={() => setIdeaForm((prev) => ({ ...prev, isFree: false }))}
                          />
                          🔒 Paid Access (Default - Subscribers Only)
                        </label>
                        <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12.5px", cursor: "pointer", fontWeight: ideaForm.isFree ? "700" : "400", color: ideaForm.isFree ? "#15803d" : "#64748b" }}>
                          <input
                            type="radio"
                            name="ideaAccessLevelEdit"
                            checked={ideaForm.isFree}
                            onChange={() => setIdeaForm((prev) => ({ ...prev, isFree: true }))}
                          />
                          🔓 Free Access (Public to All)
                        </label>
                      </div>
                      <span style={{ fontSize: "11px", color: "#64748b", display: "block", marginTop: "6px" }}>
                        {ideaForm.isFree
                          ? "This idea will be accessible to every user regardless of subscription status."
                          : "By default, this idea is locked for Paid / Pro Members only."}
                      </span>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                          Coverage Status
                        </label>
                        <select
                          value={ideaForm.coverage}
                          onChange={(e) => setIdeaForm((prev) => ({ ...prev, coverage: e.target.value }))}
                          style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#ffffff" }}
                        >
                          <option value="Coverage ongoing">Coverage ongoing</option>
                          <option value="Under review">Under review</option>
                          <option value="Archived">Archived</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                          M-Cap (₹ Cr)
                        </label>
                        <input
                          type="text"
                          value={ideaForm.mcap}
                          onChange={(e) => setIdeaForm((prev) => ({ ...prev, mcap: e.target.value }))}
                          placeholder="2,030"
                          style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Ref Price (₹)
                      </label>
                      <input
                        type="number"
                        value={ideaForm.refPrice}
                        onChange={(e) => setIdeaForm((prev) => ({ ...prev, refPrice: Number(e.target.value) }))}
                        placeholder="1250"
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                      />
                    </div>

                    {/* HTML Content Editor Section */}
                    <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "14px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "6px" }}>
                        <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155" }}>
                          HTML Report Content (Full Deep Dive)
                        </label>
                        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                          <button
                            type="button"
                            onClick={() => ideaHtmlFileInputRef.current?.click()}
                            style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "11.5px", color: "#0f172a", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "5px", padding: "3px 8px", cursor: "pointer", fontWeight: "500" }}
                          >
                            <IconUpload />
                            Upload .html
                          </button>
                          <button
                            type="button"
                            onClick={handleIdeaLoadTemplate}
                            style={{ fontSize: "11.5px", color: "#475569", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "5px", padding: "3px 8px", cursor: "pointer", fontWeight: "500" }}
                          >
                            Load Template
                          </button>
                          <button
                            type="button"
                            onClick={handleIdeaClearHtml}
                            style={{ fontSize: "11.5px", color: "#ef4444", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "5px", padding: "3px 8px", cursor: "pointer", fontWeight: "500" }}
                          >
                            Clear
                          </button>
                        </div>
                      </div>

                      {/* Drag & Drop HTML Editor */}
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingIdeaHtml(true);
                        }}
                        onDragLeave={() => setIsDraggingIdeaHtml(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingIdeaHtml(false);
                          const file = e.dataTransfer.files?.[0];
                          if (file) handleIdeaHtmlFileUpload(file);
                        }}
                        style={{
                          position: "relative",
                          border: isDraggingIdeaHtml ? "2px dashed #3b82f6" : "1px solid #cbd5e1",
                          borderRadius: "6px",
                          background: isDraggingIdeaHtml ? "rgba(59, 130, 246, 0.08)" : "#0f172a",
                          overflow: "hidden",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {isDraggingIdeaHtml && (
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              zIndex: 10,
                              background: "rgba(15, 23, 42, 0.88)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "8px",
                              color: "#60a5fa",
                              fontSize: "13px",
                              fontWeight: "600",
                              pointerEvents: "none",
                            }}
                          >
                            <IconUpload />
                            <span>Drop .html file here</span>
                          </div>
                        )}

                        <textarea
                          rows={12}
                          value={ideaForm.htmlContent}
                          onChange={(e) => setIdeaForm((prev) => ({ ...prev, htmlContent: e.target.value }))}
                          placeholder="Paste full HTML report code here, or drag & drop .html file..."
                          spellCheck={false}
                          style={{
                            width: "100%",
                            padding: "10px 12px",
                            border: "none",
                            fontSize: "12px",
                            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                            lineHeight: "1.45",
                            background: "transparent",
                            color: "#f8fafc",
                            outline: "none",
                            resize: "vertical",
                            display: "block",
                          }}
                        />

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "6px 10px",
                            background: "#080c14",
                            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                            fontSize: "11px",
                            color: "#94a3b8",
                          }}
                        >
                          <span>Drag &amp; drop .html / .json file</span>
                          <button
                            type="button"
                            onClick={() => ideaHtmlFileInputRef.current?.click()}
                            style={{ background: "transparent", border: "none", color: "#60a5fa", cursor: "pointer", padding: 0, fontSize: "11px", textDecoration: "underline" }}
                          >
                            Browse file
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        HTML Report URL / File Reference (Optional)
                      </label>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 160px", gap: "8px", alignItems: "center" }}>
                        <input
                          type="text"
                          value={ideaForm.htmlUrl}
                          onChange={(e) => setIdeaForm((prev) => ({ ...prev, htmlUrl: e.target.value }))}
                          placeholder="/racl-geartech.html or Appwrite Storage URL"
                          style={{ width: "100%", padding: "7px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px" }}
                        />
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              setIdeaForm((prev) => ({ ...prev, htmlUrl: e.target.value }));
                              showNotification("Selected file from Storage bucket", "info");
                            }
                          }}
                          style={{ width: "100%", padding: "7px 8px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", background: "#ffffff", color: "#334155", cursor: "pointer" }}
                        >
                          <option value="">📁 Select from Files...</option>
                          {media.map((file) => (
                            <option key={file.id} value={file.url}>
                              {file.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Sticky Footer Actions */}
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", borderTop: "1px solid #e2e8f0", paddingTop: "14px", marginTop: "auto" }}>
                      <button
                        type="button"
                        onClick={() => setActiveDrawer(null)}
                        style={{ padding: "8px 16px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", color: "#475569", cursor: "pointer" }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isIdeaSlugDuplicate(ideaForm.slug)}
                        style={{
                          padding: "8px 18px",
                          background: isIdeaSlugDuplicate(ideaForm.slug) ? "#94a3b8" : "#0f172a",
                          border: "none",
                          borderRadius: "6px",
                          fontSize: "13px",
                          fontWeight: "600",
                          color: "#ffffff",
                          cursor: isIdeaSlugDuplicate(ideaForm.slug) ? "not-allowed" : "pointer",
                          opacity: isIdeaSlugDuplicate(ideaForm.slug) ? 0.7 : 1,
                        }}
                      >
                        {editingIdea ? "Save Aethos Idea" : "Create Aethos Idea"}
                      </button>
                    </div>
                  </form>
                )}

                {/* 3. Split View Mode */}
                {ideaDrawerMode === "split" && (
                  <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
                    {/* Left Form Column */}
                    <div style={{ width: "500px", flexShrink: 0, borderRight: "1px solid #e2e8f0", overflowY: "auto", display: "flex", flexDirection: "column" }}>
                      <form onSubmit={handleSaveIdea} style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: "14px", flex: 1 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "10px" }}>
                          <div>
                            <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "3px" }}>
                              Company Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={ideaForm.company}
                              onChange={(e) => {
                                const val = e.target.value;
                                const autoSlug = val.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
                                setIdeaForm((prev) => ({
                                  ...prev,
                                  company: val,
                                  slug: editingIdea ? prev.slug : autoSlug,
                                }));
                              }}
                              placeholder="e.g. RACL Geartech Limited"
                              style={{ width: "100%", padding: "6px 10px", border: "1px solid #cbd5e1", borderRadius: "5px", fontSize: "12.5px" }}
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "3px" }}>
                              Ticker *
                            </label>
                            <input
                              type="text"
                              required
                              value={ideaForm.ticker}
                              onChange={(e) => {
                                const val = e.target.value;
                                setIdeaForm((prev) => ({
                                  ...prev,
                                  ticker: val,
                                  slug: !editingIdea && !prev.company ? val.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-") : prev.slug,
                                }));
                              }}
                              placeholder="RACLGEAR"
                              style={{ width: "100%", padding: "6px 10px", border: "1px solid #cbd5e1", borderRadius: "5px", fontSize: "12.5px" }}
                            />
                          </div>
                        </div>

                        {/* URL Slug & Sector */}
                        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "10px" }}>
                          <div>
                            <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "3px" }}>
                              URL Slug *
                            </label>
                            <input
                              type="text"
                              required
                              value={ideaForm.slug}
                              onChange={(e) => setIdeaForm((prev) => ({ ...prev, slug: e.target.value }))}
                              placeholder="racl-geartech or raclgear"
                              style={{
                                width: "100%",
                                padding: "6px 10px",
                                border: isIdeaSlugDuplicate(ideaForm.slug)
                                  ? "1px solid #dc2626"
                                  : "1px solid #cbd5e1",
                                borderRadius: "5px",
                                fontSize: "12.5px",
                                background: "#ffffff",
                              }}
                            />
                            {isIdeaSlugDuplicate(ideaForm.slug) && (
                              <span style={{ fontSize: "10.5px", color: "#dc2626", marginTop: "2px", display: "block", fontWeight: "500" }}>
                                ⚠️ URL slug already in use
                              </span>
                            )}
                          </div>
                          <div>
                            <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "3px" }}>
                              Sector
                            </label>
                            <input
                              type="text"
                              value={ideaForm.sector}
                              onChange={(e) => setIdeaForm((prev) => ({ ...prev, sector: e.target.value }))}
                              placeholder="Auto components"
                              style={{ width: "100%", padding: "6px 10px", border: "1px solid #cbd5e1", borderRadius: "5px", fontSize: "12.5px" }}
                            />
                          </div>
                        </div>

                        {/* Access Permission (Free vs Paid) */}
                        <div style={{ background: "#f8fafc", padding: "10px 12px", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
                          <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#1e293b", display: "block", marginBottom: "4px" }}>
                            Idea Access Permission
                          </label>
                          <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                            <label style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "12px", cursor: "pointer", fontWeight: !ideaForm.isFree ? "700" : "400", color: !ideaForm.isFree ? "#0f172a" : "#64748b" }}>
                              <input
                                type="radio"
                                name="ideaAccessLevelSplit"
                                checked={!ideaForm.isFree}
                                onChange={() => setIdeaForm((prev) => ({ ...prev, isFree: false }))}
                              />
                              🔒 Paid Access (Default)
                            </label>
                            <label style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "12px", cursor: "pointer", fontWeight: ideaForm.isFree ? "700" : "400", color: ideaForm.isFree ? "#15803d" : "#64748b" }}>
                              <input
                                type="radio"
                                name="ideaAccessLevelSplit"
                                checked={ideaForm.isFree}
                                onChange={() => setIdeaForm((prev) => ({ ...prev, isFree: true }))}
                              />
                              🔓 Free Access (Public)
                            </label>
                          </div>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                          <div>
                            <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "3px" }}>
                              Coverage Status
                            </label>
                            <select
                              value={ideaForm.coverage}
                              onChange={(e) => setIdeaForm((prev) => ({ ...prev, coverage: e.target.value }))}
                              style={{ width: "100%", padding: "6px 10px", border: "1px solid #cbd5e1", borderRadius: "5px", fontSize: "12.5px", background: "#ffffff" }}
                            >
                              <option value="Coverage ongoing">Coverage ongoing</option>
                              <option value="Under review">Under review</option>
                              <option value="Archived">Archived</option>
                            </select>
                          </div>
                          <div>
                            <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "3px" }}>
                              M-Cap (₹ Cr)
                            </label>
                            <input
                              type="text"
                              value={ideaForm.mcap}
                              onChange={(e) => setIdeaForm((prev) => ({ ...prev, mcap: e.target.value }))}
                              placeholder="2,030"
                              style={{ width: "100%", padding: "6px 10px", border: "1px solid #cbd5e1", borderRadius: "5px", fontSize: "12.5px" }}
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ fontSize: "11px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "2px" }}>
                            Ref Price (₹)
                          </label>
                          <input
                            type="number"
                            value={ideaForm.refPrice}
                            onChange={(e) => setIdeaForm((prev) => ({ ...prev, refPrice: Number(e.target.value) }))}
                            placeholder="1250"
                            style={{ width: "100%", padding: "5px 8px", border: "1px solid #cbd5e1", borderRadius: "4px", fontSize: "11.5px" }}
                          />
                        </div>

                        {/* HTML Content Editor in Split View */}
                        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "12px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px", flexWrap: "wrap", gap: "4px" }}>
                            <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#334155" }}>
                              HTML Content
                            </label>
                            <div style={{ display: "flex", gap: "4px" }}>
                              <button
                                type="button"
                                onClick={() => ideaHtmlFileInputRef.current?.click()}
                                style={{ display: "inline-flex", alignItems: "center", gap: "3px", fontSize: "11px", color: "#0f172a", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "4px", padding: "2px 6px", cursor: "pointer" }}
                              >
                                <IconUpload />
                                Upload
                              </button>
                              <button
                                type="button"
                                onClick={handleIdeaLoadTemplate}
                                style={{ fontSize: "11px", color: "#475569", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "4px", padding: "2px 6px", cursor: "pointer" }}
                              >
                                Template
                              </button>
                              <button
                                type="button"
                                onClick={handleIdeaClearHtml}
                                style={{ fontSize: "11px", color: "#ef4444", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "4px", padding: "2px 6px", cursor: "pointer" }}
                              >
                                Clear
                              </button>
                            </div>
                          </div>

                          <div
                            onDragOver={(e) => {
                              e.preventDefault();
                              setIsDraggingIdeaHtml(true);
                            }}
                            onDragLeave={() => setIsDraggingIdeaHtml(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingIdeaHtml(false);
                              const file = e.dataTransfer.files?.[0];
                              if (file) handleIdeaHtmlFileUpload(file);
                            }}
                            style={{
                              position: "relative",
                              border: isDraggingIdeaHtml ? "2px dashed #3b82f6" : "1px solid #cbd5e1",
                              borderRadius: "6px",
                              background: isDraggingIdeaHtml ? "rgba(59, 130, 246, 0.08)" : "#0f172a",
                              overflow: "hidden",
                              transition: "all 0.15s ease",
                            }}
                          >
                            {isDraggingIdeaHtml && (
                              <div
                                style={{
                                  position: "absolute",
                                  inset: 0,
                                  zIndex: 10,
                                  background: "rgba(15, 23, 42, 0.88)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: "6px",
                                  color: "#60a5fa",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  pointerEvents: "none",
                                }}
                              >
                                <IconUpload />
                                <span>Drop .html file here</span>
                              </div>
                            )}

                            <textarea
                              rows={11}
                              value={ideaForm.htmlContent}
                              onChange={(e) => setIdeaForm((prev) => ({ ...prev, htmlContent: e.target.value }))}
                              placeholder="Paste HTML code here, or drag & drop .html file..."
                              spellCheck={false}
                              style={{
                                width: "100%",
                                padding: "8px 10px",
                                border: "none",
                                fontSize: "11px",
                                fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                                lineHeight: "1.45",
                                background: "transparent",
                                color: "#f8fafc",
                                outline: "none",
                                resize: "vertical",
                                display: "block",
                              }}
                            />

                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "4px 8px",
                                background: "#080c14",
                                borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                                fontSize: "10.5px",
                                color: "#94a3b8",
                              }}
                            >
                              <span>Drag &amp; drop .html</span>
                              <button
                                type="button"
                                onClick={() => ideaHtmlFileInputRef.current?.click()}
                                style={{ background: "transparent", border: "none", color: "#60a5fa", cursor: "pointer", padding: 0, fontSize: "10.5px", textDecoration: "underline" }}
                              >
                                Browse
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Sticky Footer */}
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", borderTop: "1px solid #e2e8f0", paddingTop: "12px", marginTop: "auto" }}>
                          <button
                            type="button"
                            onClick={() => setActiveDrawer(null)}
                            style={{ padding: "7px 14px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", color: "#475569", cursor: "pointer" }}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={isIdeaSlugDuplicate(ideaForm.slug)}
                            style={{
                              padding: "7px 16px",
                              background: isIdeaSlugDuplicate(ideaForm.slug) ? "#94a3b8" : "#0f172a",
                              border: "none",
                              borderRadius: "6px",
                              fontSize: "12.5px",
                              fontWeight: "600",
                              color: "#ffffff",
                              cursor: isIdeaSlugDuplicate(ideaForm.slug) ? "not-allowed" : "pointer",
                              opacity: isIdeaSlugDuplicate(ideaForm.slug) ? 0.7 : 1,
                            }}
                          >
                            {editingIdea ? "Save" : "Create"}
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Right Preview Column */}
                    <div style={{ flex: 1, background: "#f8fafc", padding: "16px 20px", display: "flex", flexDirection: "column", overflow: "hidden" }}>
                      <div style={{ background: "#ffffff", borderRadius: "8px", border: "1px solid #e2e8f0", overflow: "hidden", height: "100%", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column" }}>
                        <div style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b", padding: "10px 16px", borderBottom: "1px solid #f1f5f9", background: "#ffffff", flexShrink: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span>Live HTML Preview</span>
                          <span style={{ fontSize: "10.5px", color: "#059669", background: "#ecfdf5", padding: "2px 6px", borderRadius: "4px", fontWeight: "600", textTransform: "none" }}>
                            Synchronized
                          </span>
                        </div>
                        <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
                          <DynamicReportFrame
                            htmlContent={ideaForm.htmlContent || "<p style='color:#64748b; padding: 16px;'>No HTML content provided yet.</p>"}
                            height="100%"
                            minHeight="100%"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Drawer Body - IPO Form (Clean PDF & Metadata Editor) */}
            {activeDrawer === "ipo" && (
              <>
                {/* Hidden PDF File Input for IPO */}
                <input
                  type="file"
                  ref={ipoPdfFileInputRef}
                  accept=".pdf,application/pdf"
                  style={{ display: "none" }}
                  onChange={handleIpoPdfUpload}
                />

                <form onSubmit={handleSaveIpo} style={{ padding: "20px 24px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "12px" }}>
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Company Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={ipoForm.company}
                        onChange={(e) => {
                          const val = e.target.value;
                          const currentMonthYear = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }).toLowerCase().replace(/[^a-z0-9]+/g, "-");
                          const baseSlug = val.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
                          const autoSlug = baseSlug ? `${baseSlug}-ipo-${currentMonthYear}` : "";
                          setIpoForm((prev) => ({
                            ...prev,
                            company: val,
                            slug: editingIpo ? prev.slug : autoSlug,
                          }));
                        }}
                        placeholder="e.g. SpectraA Technology Solutions"
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        URL Slug *
                      </label>
                      <input
                        type="text"
                        required
                        value={ipoForm.slug}
                        onChange={(e) => setIpoForm((prev) => ({ ...prev, slug: e.target.value }))}
                        placeholder="spectraa-technology-solutions-ipo-sep-2026"
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Sector
                      </label>
                      <select
                        value={ipoForm.sector}
                        onChange={(e) => setIpoForm((prev) => ({ ...prev, sector: e.target.value }))}
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#ffffff" }}
                      >
                        {SECTORS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Issue Price / Band
                      </label>
                      <input
                        type="text"
                        value={ipoForm.price}
                        onChange={(e) => setIpoForm((prev) => ({ ...prev, price: e.target.value }))}
                        placeholder="₹118"
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Board Segment
                      </label>
                      <select
                        value={ipoForm.type}
                        onChange={(e) => setIpoForm((prev) => ({ ...prev, type: e.target.value as "Mainboard" | "SME" }))}
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#ffffff" }}
                      >
                        <option value="Mainboard">Mainboard</option>
                        <option value="SME">SME</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Issue Size
                      </label>
                      <input
                        type="text"
                        value={ipoForm.issueSize}
                        onChange={(e) => setIpoForm((prev) => ({ ...prev, issueSize: e.target.value }))}
                        placeholder="₹38.5 crore"
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Lot Size
                      </label>
                      <input
                        type="text"
                        value={ipoForm.lotSize}
                        onChange={(e) => setIpoForm((prev) => ({ ...prev, lotSize: e.target.value }))}
                        placeholder="1,200 shares"
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Bidding / Listing Schedule
                      </label>
                      <input
                        type="text"
                        value={ipoForm.period}
                        onChange={(e) => setIpoForm((prev) => ({ ...prev, period: e.target.value }))}
                        placeholder="18 — 22 Sep 2026"
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Market Cap (MCAP)
                      </label>
                      <input
                        type="text"
                        value={ipoForm.mcap}
                        onChange={(e) => setIpoForm((prev) => ({ ...prev, mcap: e.target.value }))}
                        placeholder="₹144.6 Cr / ₹500 Cr"
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                        Grey Market Premium (GMP)
                      </label>
                      <input
                        type="text"
                        value={ipoForm.gmp}
                        onChange={(e) => setIpoForm((prev) => ({ ...prev, gmp: e.target.value }))}
                        placeholder="+₹18 (15.2%) / +25%"
                        style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155", display: "block", marginBottom: "4px" }}>
                      IPO Summary Deck
                    </label>
                    <textarea
                      rows={2}
                      value={ipoForm.deck}
                      onChange={(e) => setIpoForm((prev) => ({ ...prev, deck: e.target.value }))}
                      placeholder="An institutional underwriting note on process engineering moat and capital efficiency..."
                      style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", outline: "none" }}
                    />
                  </div>

                  {/* PDF Document URL & Upload / Selection section */}
                  <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <label style={{ fontSize: "12.5px", fontWeight: "600", color: "#0f172a", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span>Deep Dive Report (PDF URL)</span>
                        {ipoForm.pdfUrl && (
                          <span style={{ fontSize: "10px", background: "#dcfce7", color: "#166534", padding: "1px 6px", borderRadius: "4px", fontWeight: "600" }}>
                            Report Attached
                          </span>
                        )}
                      </label>
                      <button
                        type="button"
                        disabled={isUploadingIpoPdf}
                        onClick={() => ipoPdfFileInputRef.current?.click()}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          padding: "5px 12px",
                          background: isUploadingIpoPdf ? "#94a3b8" : "#0f172a",
                          border: "none",
                          borderRadius: "6px",
                          fontSize: "11.5px",
                          fontWeight: "600",
                          color: "#ffffff",
                          cursor: isUploadingIpoPdf ? "not-allowed" : "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <IconUpload />
                        {isUploadingIpoPdf ? "Uploading PDF..." : "Upload PDF to Storage"}
                      </button>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 170px", gap: "8px", alignItems: "center" }}>
                      <input
                        type="text"
                        value={ipoForm.pdfUrl}
                        onChange={(e) => {
                          const val = e.target.value;
                          const isFilled = Boolean(val.trim());
                          setIpoForm((prev) => ({
                            ...prev,
                            pdfUrl: val,
                            deepDive: isFilled,
                            hasReport: isFilled,
                          }));
                        }}
                        placeholder="https://... or click Upload PDF / Select from Files"
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "12px",
                          background: "#ffffff",
                          outline: "none",
                        }}
                      />
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            setIpoForm((prev) => ({
                              ...prev,
                              pdfUrl: e.target.value,
                              deepDive: true,
                              hasReport: true,
                            }));
                            showNotification("Selected PDF file from Storage bucket", "info");
                          }
                        }}
                        style={{
                          width: "100%",
                          padding: "8px 10px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "12px",
                          background: "#ffffff",
                          color: "#334155",
                          cursor: "pointer",
                        }}
                      >
                        <option value="">📁 Select PDF File...</option>
                        {media
                          .filter((file) => file.name.toLowerCase().endsWith(".pdf") || file.url.toLowerCase().endsWith(".pdf") || (file.type && file.type.includes("pdf")))
                          .map((file) => (
                            <option key={file.id} value={file.url}>
                              {file.name}
                            </option>
                          ))}
                      </select>
                    </div>

                    {ipoForm.pdfUrl && (
                      <div style={{ display: "flex", gap: "8px", marginTop: "10px", alignItems: "center" }}>
                        <button
                          type="button"
                          onClick={() => {
                            setIpoForm((prev) => ({
                              ...prev,
                              pdfUrl: "",
                              deepDive: Boolean(prev.htmlContent?.trim()),
                              hasReport: Boolean(prev.htmlContent?.trim()),
                            }));
                            showNotification("Cleared PDF report field", "info");
                          }}
                          style={{
                            fontSize: "11px",
                            fontWeight: "500",
                            color: "#dc2626",
                            background: "#fef2f2",
                            border: "1px solid #fecaca",
                            borderRadius: "4px",
                            padding: "3px 10px",
                            cursor: "pointer",
                          }}
                        >
                          Clear Field
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            const currentUrl = ipoForm.pdfUrl.trim();
                            const matchedFile = media.find((m) => m.url === currentUrl || currentUrl.includes(m.id));
                            if (confirm(`Delete referenced PDF file from Appwrite storage?`)) {
                              if (matchedFile) {
                                await handleDeleteFile(matchedFile.id);
                              }
                              setIpoForm((prev) => ({
                                ...prev,
                                pdfUrl: "",
                                deepDive: Boolean(prev.htmlContent?.trim()),
                                hasReport: Boolean(prev.htmlContent?.trim()),
                              }));
                              showNotification("PDF file deleted & field cleared", "info");
                            }
                          }}
                          style={{
                            fontSize: "11px",
                            fontWeight: "500",
                            color: "#b91c1c",
                            background: "#fff1f2",
                            border: "1px solid #fda4af",
                            borderRadius: "4px",
                            padding: "3px 10px",
                            cursor: "pointer",
                          }}
                        >
                          Delete File from Storage
                        </button>
                      </div>
                    )}

                    <p style={{ margin: "6px 0 0", fontSize: "11px", color: "#64748b" }}>
                      Enter a PDF link directly, pick an uploaded file from storage, or click <strong>Upload PDF to Storage</strong>.
                    </p>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #e2e8f0", paddingTop: "14px", marginTop: "auto" }}>
                    {editingIpo ? (
                      <button
                        type="button"
                        disabled={isSavingIpo}
                        onClick={async () => {
                          if (confirm(`Are you sure you want to delete the IPO record for "${editingIpo.company}"?`)) {
                            const remaining = ipos.filter((i) => i.slug !== editingIpo.slug);
                            await updateIpos(remaining, { action: "delete", ipo: editingIpo });
                            setActiveDrawer(null);
                            showNotification(`Deleted "${editingIpo.company}"`, "info");
                          }
                        }}
                        style={{
                          padding: "8px 14px",
                          background: "#fef2f2",
                          border: "1px solid #fecaca",
                          borderRadius: "6px",
                          fontSize: "13px",
                          fontWeight: "500",
                          color: "#dc2626",
                          cursor: isSavingIpo ? "not-allowed" : "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <IconTrash />
                        <span>Delete IPO</span>
                      </button>
                    ) : <div />}

                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      <button
                        type="button"
                        disabled={isSavingIpo}
                        onClick={() => setActiveDrawer(null)}
                        style={{
                          padding: "8px 16px",
                          background: "#ffffff",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "13px",
                          color: "#475569",
                          cursor: isSavingIpo ? "not-allowed" : "pointer",
                          opacity: isSavingIpo ? 0.6 : 1,
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingIpo}
                        style={{
                          padding: "8px 18px",
                          background: isSavingIpo ? "#334155" : "#0f172a",
                          border: "none",
                          borderRadius: "6px",
                          fontSize: "13px",
                          fontWeight: "600",
                          color: "#ffffff",
                          cursor: isSavingIpo ? "not-allowed" : "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          opacity: isSavingIpo ? 0.85 : 1,
                        }}
                      >
                        {isSavingIpo ? (
                          <>
                            <span style={{ display: "inline-block", width: "12px", height: "12px", border: "2px solid #ffffff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                            <span>Saving...</span>
                          </>
                        ) : (
                          editingIpo ? "Save IPO Note" : "Create IPO Note"
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </>
            )}

            {/* Drawer Body - File Inspector */}
            {activeDrawer === "file" && selectedFile && (
              <div style={{ padding: "20px 24px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "18px" }}>
                {/* Preview Box */}
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: "220px",
                  }}
                >
                  {selectedFile.type.startsWith("image/") || selectedFile.url.match(/\.(jpeg|jpg|png|webp|gif|svg)(\?.*)?$/i) ? (
                    <div style={{ width: "100%", maxHeight: "300px", display: "flex", justifyContent: "center", overflow: "hidden", borderRadius: "6px" }}>
                      <img
                        src={selectedFile.url}
                        alt={selectedFile.name}
                        style={{ maxWidth: "100%", maxHeight: "300px", objectFit: "contain", borderRadius: "4px" }}
                      />
                    </div>
                  ) : selectedFile.type.includes("pdf") || selectedFile.url.endsWith(".pdf") ? (
                    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <iframe
                        src={selectedFile.url}
                        title={selectedFile.name}
                        style={{ width: "100%", height: "290px", border: "1px solid #cbd5e1", borderRadius: "6px", background: "#ffffff" }}
                      />
                      <div style={{ display: "flex", justifyContent: "flex-end" }}>
                        <a
                          href={selectedFile.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#2563eb", textDecoration: "none", fontWeight: "500" }}
                        >
                          Open PDF in new tab <IconExternalLink />
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: "center", padding: "24px 16px" }}>
                      <div style={{ width: "48px", height: "48px", margin: "0 auto 12px", background: "#e2e8f0", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#475569" }}>
                        <IconFileText />
                      </div>
                      <div style={{ fontSize: "13.5px", fontWeight: "600", color: "#0f172a" }}>{selectedFile.name}</div>
                      <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>{selectedFile.type || "Document File"}</div>
                    </div>
                  )}
                </div>

                {/* File Details */}
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div>
                    <label style={{ fontSize: "11px", fontWeight: "600", color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "4px" }}>
                      File Name
                    </label>
                    <div style={{ fontSize: "13.5px", fontWeight: "600", color: "#0f172a", wordBreak: "break-all" }}>
                      {selectedFile.name}
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <label style={{ fontSize: "11px", fontWeight: "600", color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "4px" }}>
                        File Size
                      </label>
                      <div style={{ fontSize: "13px", color: "#334155" }}>
                        {selectedFile.size > 1048576
                          ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
                          : `${(selectedFile.size / 1024).toFixed(0)} KB`}
                      </div>
                    </div>
                    <div>
                      <label style={{ fontSize: "11px", fontWeight: "600", color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "4px" }}>
                        Uploaded Date
                      </label>
                      <div style={{ fontSize: "13px", color: "#334155" }}>
                        {selectedFile.uploadedAt || "Stored in bucket"}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: "11px", fontWeight: "600", color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "4px" }}>
                      Direct Asset URL
                    </label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        type="text"
                        readOnly
                        value={selectedFile.url}
                        style={{ flex: 1, padding: "7px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", background: "#f8fafc", color: "#475569" }}
                      />
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(selectedFile.url)}
                        style={{ padding: "7px 12px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", fontWeight: "500", color: "#0f172a", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" }}
                      >
                        <IconCopy />
                        {hasCopiedUrl ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Drawer Footer Actions */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #e2e8f0", paddingTop: "16px", marginTop: "auto" }}>
                  <button
                    type="button"
                    onClick={() => handleDeleteFile(selectedFile.id)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 14px",
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      borderRadius: "6px",
                      fontSize: "12.5px",
                      fontWeight: "600",
                      color: "#dc2626",
                      cursor: "pointer",
                    }}
                  >
                    <IconTrash />
                    Delete File
                  </button>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <a
                      href={selectedFile.url}
                      target="_blank"
                      rel="noreferrer"
                      download
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "8px 14px",
                        background: "#ffffff",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "12.5px",
                        fontWeight: "500",
                        color: "#334155",
                        textDecoration: "none",
                      }}
                    >
                      <IconExternalLink />
                      Open Link
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveDrawer(null)}
                      style={{
                        padding: "8px 16px",
                        background: "#0f172a",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "12.5px",
                        fontWeight: "600",
                        color: "#ffffff",
                        cursor: "pointer",
                      }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div style={{ padding: "32px", color: "#64748b", fontSize: "14px" }}>Loading Admin Studio...</div>}>
      <AdminPageContent />
    </Suspense>
  );
}
