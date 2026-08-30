import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";

interface SiteContent {
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  email: string;
  location: string;
}

interface Visibility {
  focusAreas: boolean;
  skills: boolean;
  currentWork: boolean;
  contact: boolean;
}

interface SiteImages {
  heroPortrait?: string;
  aboutPhoto?: string;
  workYouth?: string;
  workFashion?: string;
  workChess?: string;
}

const DEFAULT_CONTENT: SiteContent = {
  heroTitle: "Lumuli Andrew",
  heroSubtitle:
    "A youth leader, strategic thinker, and fashion enthusiast passionate about faith-centered service, youth empowerment, and personal development.",
  aboutText:
    "I am a youth leader, strategic thinker, and fashion enthusiast based in Uganda. My journey is driven by a deep passion for faith-centered service, youth empowerment, personal development, and staying informed about evolving fashion trends and contemporary culture. I believe in the power of community, the importance of mentorship, and the impact of strategic thinking in solving real-world challenges. Whether it's leading youth programs, analyzing fashion trends, or playing chess, I approach every endeavor with dedication and purpose.",
  email: "andrewlumuli8@gmail.com",
  location: "Kampala, Uganda",
};

const DEFAULT_VISIBILITY: Visibility = {
  focusAreas: true,
  skills: true,
  currentWork: true,
  contact: true,
};

const IMAGE_SLOTS: {
  key: keyof SiteImages;
  label: string;
  hint: string;
}[] = [
  {
    key: "heroPortrait",
    label: "Hero Portrait",
    hint: "Main portrait on the homepage. Recommended 600 × 750.",
  },
  {
    key: "aboutPhoto",
    label: "About Photo",
    hint: "Personal image shown beside the About section.",
  },
  {
    key: "workYouth",
    label: "Youth Fellowship",
    hint: "Image for the youth/community work card.",
  },
  {
    key: "workFashion",
    label: "Fashion Documentation",
    hint: "Image for the fashion work card.",
  },
  {
    key: "workChess",
    label: "Chess Strategy",
    hint: "Image for the chess/strategy work card.",
  },
];

const NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "profile",
    label: "Profile Content",
    icon: UserRound,
  },
  {
    id: "images",
    label: "Images",
    icon: ImageIcon,
  },
  {
    id: "visibility",
    label: "Site Sections",
    icon: Eye,
  },
  {
    id: "settings",
    label: "Site Settings",
    icon: Settings,
  },
];

type TabId =
  | "dashboard"
  | "profile"
  | "images"
  | "visibility"
  | "settings";

function Toast({
  message,
  type = "success",
}: {
  message: string;
  type?: "success" | "error";
}) {
  return (
    <div className={`admin-toast ${type}`}>
      {type === "success" ? (
        <CheckCircle2 size={16} />
      ) : (
        <AlertCircle size={16} />
      )}
      <span>{message}</span>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="admin-field">
      <span>{label}</span>

      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={7}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}

export default function Admin() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [activeTab, setActiveTab] =
    useState<TabId>("dashboard");

  const [content, setContent] =
    useState<SiteContent>(DEFAULT_CONTENT);

  const [savedContent, setSavedContent] =
    useState<SiteContent>(DEFAULT_CONTENT);

  const [visibility, setVisibility] =
    useState<Visibility>(DEFAULT_VISIBILITY);

  const [images, setImages] = useState<SiteImages>({});

  const [loadingContent, setLoadingContent] = useState(true);
  const [saving, setSaving] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const [uploading, setUploading] =
    useState<keyof SiteImages | null>(null);

  const [deleting, setDeleting] =
    useState<keyof SiteImages | null>(null);

  useEffect(() => {
    fetch("/api/admin/verify")
      .then((response) => {
        setAuthenticated(response.ok);
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (!authenticated) return;

    setLoadingContent(true);

    fetch("/api/content")
      .then((response) => response.json())
      .then((data) => {
        if (data?.profile) {
          setContent({
            ...DEFAULT_CONTENT,
            ...data.profile,
          });

          setSavedContent({
            ...DEFAULT_CONTENT,
            ...data.profile,
          });
        }

        if (data?.visibility) {
          setVisibility({
            ...DEFAULT_VISIBILITY,
            ...data.visibility,
          });
        }

        if (data?.images) {
          setImages(data.images);
        }
      })
      .catch(() => {
        showToast("Unable to load site content.", "error");
      })
      .finally(() => setLoadingContent(false));
  }, [authenticated]);

  useEffect(() => {
    if (!toast) return;

    const timeout = setTimeout(
      () => setToast(null),
      3200
    );

    return () => clearTimeout(timeout);
  }, [toast]);

  const showToast = (
    message: string,
    type: "success" | "error" = "success"
  ) => {
    setToast({ message, type });
  };

  const handleLogin = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!passcode.trim()) {
      setLoginError("Enter your admin passcode.");
      return;
    }

    setLoggingIn(true);
    setLoginError("");

    try {
      const response = await fetch(
        "/api/admin/verify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            passcode,
          }),
        }
      );

      if (!response.ok) {
        setLoginError("Incorrect passcode.");
        return;
      }

      setAuthenticated(true);
    } catch {
      setLoginError(
        "Unable to sign in. Please try again."
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/admin/verify", {
        method: "DELETE",
      });
    } catch {}

    setAuthenticated(false);
    setPasscode("");
  };

  const saveContent = async () => {
    setSaving(true);

    try {
      const response = await fetch(
        "/api/content",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            profile: content,
            visibility,
            images,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Save failed");
      }

      setSavedContent(content);

      showToast("Your changes have been saved.");
    } catch {
      showToast(
        "Could not save your changes.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const saveVisibility = async (
    nextVisibility: Visibility
  ) => {
    setVisibility(nextVisibility);

    try {
      const response = await fetch(
        "/api/content",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            profile: content,
            visibility: nextVisibility,
            images,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Save failed");
      }

      showToast("Section visibility updated.");
    } catch {
      showToast(
        "Could not update section visibility.",
        "error"
      );
    }
  };

  const uploadImage = async (
    key: keyof SiteImages,
    file: File
  ) => {
    setUploading(key);

    try {
      const formData = new FormData();

      formData.append("file", file);
      formData.append("slot", key);

      const response = await fetch(
        "/api/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data?.url) {
        throw new Error(
          data?.error || "Upload failed"
        );
      }

      const nextImages = {
        ...images,
        [key]: data.url,
      };

      setImages(nextImages);

      await fetch("/api/content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profile: content,
          visibility,
          images: nextImages,
        }),
      });

      showToast(`${IMAGE_SLOTS.find(
        (slot) => slot.key === key
      )?.label || "Image"} updated.`);
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Image upload failed.",
        "error"
      );
    } finally {
      setUploading(null);
    }
  };

  const removeImage = async (
    key: keyof SiteImages
  ) => {
    setDeleting(key);

    try {
      const nextImages = {
        ...images,
      };

      delete nextImages[key];

      setImages(nextImages);

      const response = await fetch(
        "/api/content",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            profile: content,
            visibility,
            images: nextImages,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      showToast("Image removed.");
    } catch {
      showToast(
        "Could not remove the image.",
        "error"
      );
    } finally {
      setDeleting(null);
    }
  };

  const hasUnsavedChanges = useMemo(
    () =>
      JSON.stringify(content) !==
      JSON.stringify(savedContent),
    [content, savedContent]
  );

  const statCards = [
    {
      label: "Messages",
      value: "—",
      hint: "Contact messages",
      icon: <CheckCircle2 />,
    },
    {
      label: "Projects",
      value: "3",
      hint: "Published work",
      icon: <Sparkles />,
    },
    {
      label: "Images",
      value: Object.keys(images).length,
      hint: "In your library",
      icon: <ImageIcon />,
    },
    {
      label: "Sections",
      value: Object.values(visibility).filter(Boolean)
        .length,
      hint: "Active on site",
      icon: <LayoutDashboard />,
    },
  ];

  const openTab = (tab: TabId) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  if (checkingAuth) {
    return (
      <div className="admin-loading-screen">
        <div className="loader-ring" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <>
        <Head>
          <title>
            Admin Login — Lumuli Andrew
          </title>
        </Head>

        <div className="admin-login-page">
          <div className="admin-login-image">
            <img
              src="/images/Lumuli Andrew.jpg"
              alt="Lumuli Andrew"
            />

            <div className="admin-login-image-overlay" />

            <div className="admin-login-brand">
              <span className="admin-monogram">
                LA
              </span>

              <div>
                <strong>Lumuli Andrew</strong>
                <span>Personal Journal Admin</span>
              </div>
            </div>

            <div className="admin-login-quote">
              Purpose in everything.
            </div>
          </div>

          <div className="admin-login-panel">
            <Link
              href="/"
              className="admin-back-link"
            >
              <ArrowLeft size={14} />
              Back to site
            </Link>

            <div className="admin-login-card">
              <div className="admin-login-icon">
                <ShieldCheck size={21} />
              </div>

              <span className="section-kicker">
                PRIVATE AREA
              </span>

              <h1>Welcome back.</h1>

              <p>
                Sign in to access your personal
                website dashboard.
              </p>

              <form
                onSubmit={handleLogin}
                className="admin-login-form"
              >
                <label>
                  Admin passcode

                  <div className="admin-password-wrap">
                    <input
                      autoFocus
                      type={
                        showPasscode
                          ? "text"
                          : "password"
                      }
                      value={passcode}
                      onChange={(e) =>
                        setPasscode(
                          e.target.value
                        )
                      }
                      placeholder="Enter your passcode"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPasscode(
                          !showPasscode
                        )
                      }
                      aria-label={
                        showPasscode
                          ? "Hide passcode"
                          : "Show passcode"
                      }
                    >
                      {showPasscode ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </label>

                {loginError && (
                  <div className="admin-alert error">
                    <AlertCircle size={15} />
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loggingIn}
                  className="admin-login-submit"
                >
                  {loggingIn ? (
                    <>
                      <span className="spinner" />
                      Signing in
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              <div className="admin-login-footnote">
                <ShieldCheck size={12} />
                <span>
                  Your dashboard is protected by your
                  server-side admin credentials.
                </span>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="admin-shell">
      <Head>
        <title>
          Admin Dashboard — Lumuli Andrew
        </title>
      </Head>

      {sidebarOpen && (
        <button
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "open" : ""
        }`}
      >
        <div className="admin-sidebar-top">
          <div className="admin-user">
            <img
              src="/images/Lumuli Andrew.jpg"
              alt="Lumuli Andrew"
            />

            <div>
              <strong>
                {content.heroTitle}
              </strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            className="admin-mobile-close"
            onClick={() =>
              setSidebarOpen(false)
            }
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="admin-sidebar-label">
          MANAGEMENT
        </div>

        <nav className="admin-sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={
                  activeTab === item.id
                    ? "active"
                    : ""
                }
                onClick={() =>
                  openTab(
                    item.id as TabId
                  )
                }
              >
                <Icon size={17} />
                <span>{item.label}</span>

                {activeTab === item.id && (
                  <span className="admin-nav-dot" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <Link
            href="/"
            target="_blank"
            className="admin-side-link"
          >
            <ExternalLink size={16} />
            View website
          </Link>

          <button
            className="admin-side-link logout"
            onClick={logout}
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-mobile-menu"
            onClick={() =>
              setSidebarOpen(true)
            }
            aria-label="Open menu"
          >
            <Menu size={21} />
          </button>

          <div>
            <span className="admin-topbar-kicker">
              PERSONAL JOURNAL
            </span>

            <h1>
              {activeTab === "dashboard" &&
                "Dashboard"}

              {activeTab === "profile" &&
                "Profile Content"}

              {activeTab === "images" &&
                "Image Library"}

              {activeTab === "visibility" &&
                "Site Sections"}

              {activeTab === "settings" &&
                "Site Settings"}
            </h1>
          </div>

          <div className="admin-topbar-actions">
            {hasUnsavedChanges && (
              <span className="unsaved-label">
                Unsaved changes
              </span>
            )}

            <Link
              href="/"
              target="_blank"
              className="admin-view-site"
            >
              View site
              <ExternalLink size={14} />
            </Link>
          </div>
        </header>

        <main className="admin-content">
          {activeTab === "dashboard" && (
            <>
              <div className="admin-welcome-panel">
                <div>
                  <span className="section-kicker">
                    OVERVIEW
                  </span>

                  <h2>
                    Welcome back, Andrew.
                  </h2>

                  <p>
                    Here&apos;s what&apos;s happening
                    with your site.
                  </p>
                </div>

                <button
                  className="admin-primary-button"
                  onClick={() =>
                    openTab("profile")
                  }
                >
                  <Pencil size={15} />
                  Edit profile
                </button>
              </div>

              <div className="admin-stat-grid">
                {statCards.map((card) => (
                  <article
                    key={card.label}
                    className="admin-stat-card"
                  >
                    <div className="admin-stat-icon">
                      {card.icon}
                    </div>

                    <strong>
                      {card.value}
                    </strong>

                    <span>{card.label}</span>
                    <small>{card.hint}</small>
                  </article>
                ))}
              </div>

              <div className="admin-dashboard-grid">
                <section className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <span>
                        QUICK EDIT
                      </span>

                      <h3>
                        Your public profile
                      </h3>
                    </div>

                    <button
                      onClick={() =>
                        openTab("profile")
                      }
                    >
                      Edit
                      <ArrowRight size={14} />
                    </button>
                  </div>

                  <div className="admin-profile-preview">
                    <img
                      src="/images/Lumuli Andrew.jpg"
                      alt="Lumuli Andrew"
                    />

                    <div>
                      <strong>
                        {content.heroTitle}
                      </strong>

                      <p>
                        {content.heroSubtitle}
                      </p>

                      <div>
                        <span>
                          {content.location}
                        </span>
                        <span>
                          {content.email}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <span>
                        QUICK ACTIONS
                      </span>

                      <h3>
                        Manage your site
                      </h3>
                    </div>
                  </div>

                  <div className="quick-action-list">
                    <button
                      onClick={() =>
                        openTab("profile")
                      }
                    >
                      <Pencil size={15} />
                      Edit profile
                      <ArrowRight size={14} />
                    </button>

                    <button
                      onClick={() =>
                        openTab("images")
                      }
                    >
                      <Upload size={15} />
                      Upload image
                      <ArrowRight size={14} />
                    </button>

                    <button
                      onClick={() =>
                        openTab("visibility")
                      }
                    >
                      <Eye size={15} />
                      Manage sections
                      <ArrowRight size={14} />
                    </button>

                    <button
                      onClick={() =>
                        openTab("settings")
                      }
                    >
                      <Settings size={15} />
                      Site settings
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </section>
              </div>

              <div className="admin-note-panel">
                <Sparkles
                  size={17}
                  className="admin-note-icon"
                />

                <div>
                  <strong>
                    Keep the story current.
                  </strong>

                  <p>
                    Update your profile, images and
                    current work whenever something
                    meaningful changes in your journey.
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab === "profile" && (
            <section>
              <div className="admin-section-intro">
                <div>
                  <span className="section-kicker">
                    PUBLIC CONTENT
                  </span>

                  <h2>
                    Shape how people see your story.
                  </h2>

                  <p>
                    These details appear throughout the
                    public website.
                  </p>
                </div>

                <button
                  className="admin-primary-button"
                  disabled={saving || loadingContent}
                  onClick={saveContent}
                >
                  <Save size={15} />

                  {saving
                    ? "Saving..."
                    : "Save changes"}
                </button>
              </div>

              <div className="admin-editor-grid">
                <section className="admin-panel editor-main-card">
                  <Field
                    label="Name"
                    value={content.heroTitle}
                    onChange={(value) =>
                      setContent({
                        ...content,
                        heroTitle: value,
                      })
                    }
                  />

                  <Field
                    label="Introduction"
                    value={content.heroSubtitle}
                    onChange={(value) =>
                      setContent({
                        ...content,
                        heroSubtitle: value,
                      })
                    }
                    multiline
                  />

                  <Field
                    label="About"
                    value={content.aboutText}
                    onChange={(value) =>
                      setContent({
                        ...content,
                        aboutText: value,
                      })
                    }
                    multiline
                  />
                </section>

                <section className="admin-panel editor-side-card">
                  <Field
                    label="Email"
                    value={content.email}
                    onChange={(value) =>
                      setContent({
                        ...content,
                        email: value,
                      })
                    }
                  />

                  <Field
                    label="Location"
                    value={content.location}
                    onChange={(value) =>
                      setContent({
                        ...content,
                        location: value,
                      })
                    }
                  />

                  <div className="editor-tip">
                    <Sparkles size={15} />

                    <p>
                      Keep your introduction concise.
                      The homepage uses this text as
                      the first impression visitors get
                      of you.
                    </p>
                  </div>
                </section>
              </div>
            </section>
          )}

          {activeTab === "images" && (
            <section>
              <div className="admin-section-intro">
                <div>
                  <span className="section-kicker">
                    MEDIA
                  </span>

                  <h2>
                    Your visual library.
                  </h2>

                  <p>
                    Upload the images used throughout
                    your website.
                  </p>
                </div>
              </div>

              <div className="admin-image-grid">
                {IMAGE_SLOTS.map((slot) => {
                  const image = images[slot.key];

                  return (
                    <article
                      key={slot.key}
                      className="admin-image-card"
                    >
                      <div className="admin-image-preview">
                        {image ? (
                          <>
                            <img
                              src={image}
                              alt={slot.label}
                            />

                            <button
                              className="admin-image-remove"
                              onClick={() =>
                                removeImage(
                                  slot.key
                                )
                              }
                              disabled={
                                deleting ===
                                slot.key
                              }
                              aria-label={`Remove ${slot.label}`}
                            >
                              {deleting ===
                              slot.key ? (
                                <span className="spinner" />
                              ) : (
                                <Trash2 size={15} />
                              )}
                            </button>
                          </>
                        ) : (
                          <div className="admin-image-empty">
                            <ImageIcon size={25} />
                            <span>
                              No image uploaded
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="admin-image-info">
                        <div>
                          <h3>{slot.label}</h3>
                          <p>{slot.hint}</p>
                        </div>

                        <label className="admin-upload-button">
                          <Upload size={13} />

                          {uploading === slot.key
                            ? "Uploading..."
                            : image
                            ? "Replace"
                            : "Upload"}

                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={
                              uploading ===
                              slot.key
                            }
                            onChange={(e) => {
                              const file =
                                e.target.files?.[0];

                              if (file) {
                                uploadImage(
                                  slot.key,
                                  file
                                );
                              }

                              e.currentTarget.value =
                                "";
                            }}
                          />
                        </label>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {activeTab === "visibility" && (
            <section>
              <div className="admin-section-intro">
                <div>
                  <span className="section-kicker">
                    DISPLAY
                  </span>

                  <h2>
                    Control what appears publicly.
                  </h2>

                  <p>
                    Turn homepage sections on or off
                    without deleting their content.
                  </p>
                </div>
              </div>

              <section className="admin-panel settings-card">
                {[
                  {
                    key: "focusAreas" as const,
                    title: "Focus Areas",
                    description:
                      "The four pillars and your personal philosophy.",
                    icon: Sparkles,
                  },
                  {
                    key: "skills" as const,
                    title: "Skills & Interests",
                    description:
                      "Your skills, interests and areas of curiosity.",
                    icon: Check,
                  },
                  {
                    key: "currentWork" as const,
                    title: "Current Work",
                    description:
                      "Your active projects and work stories.",
                    icon: LayoutDashboard,
                  },
                  {
                    key: "contact" as const,
                    title: "Contact",
                    description:
                      "The contact details and message form.",
                    icon: UserRound,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const enabled =
                    visibility[item.key];

                  return (
                    <div
                      key={item.key}
                      className="visibility-row"
                    >
                      <div className="visibility-icon">
                        <Icon size={16} />
                      </div>

                      <div className="visibility-copy">
                        <strong>
                          {item.title}
                        </strong>

                        <p>
                          {item.description}
                        </p>
                      </div>

                      <button
                        className={`visibility-toggle ${
                          enabled ? "enabled" : ""
                        }`}
                        onClick={() =>
                          saveVisibility({
                            ...visibility,
                            [item.key]:
                              !enabled,
                          })
                        }
                      >
                        {enabled ? (
                          <>
                            <ToggleRight size={26} />
                            Visible
                          </>
                        ) : (
                          <>
                            <ToggleLeft size={26} />
                            Hidden
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </section>
            </section>
          )}

          {activeTab === "settings" && (
            <section>
              <div className="admin-section-intro">
                <div>
                  <span className="section-kicker">
                    SETTINGS
                  </span>

                  <h2>
                    Site configuration.
                  </h2>

                  <p>
                    Useful information for maintaining
                    your personal journal.
                  </p>
                </div>
              </div>

              <div className="admin-dashboard-grid">
                <section className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <span>
                        SITE ADDRESS
                      </span>

                      <h3>
                        Public website
                      </h3>
                    </div>
                  </div>

                  <div className="settings-value">
                    <span>
                      https://andrewlumuli.site
                    </span>

                    <a
                      href="https://andrewlumuli.site"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </section>

                <section className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <span>
                        SECURITY
                      </span>

                      <h3>
                        Protected dashboard
                      </h3>
                    </div>
                  </div>

                  <div className="admin-security-note">
                    <ShieldCheck size={18} />

                    <div>
                      <strong>
                        Server-side authentication
                      </strong>

                      <p>
                        Your admin credentials are
                        checked on the server. Keep
                        your environment variables
                        private.
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </section>
          )}
        </main>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
        />
      )}
    </div>
  );
}