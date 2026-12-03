import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import {
  Menu, X, Send, Mail, MapPin, ArrowUpRight, Church, Users, Palette, Brain,
  Crown, Gamepad2, TrendingUp, Heart, ArrowRight, Loader2, CheckCircle,
  AlertCircle, Phone, Sparkles, Compass, CircleDot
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

const FALLBACK: SiteContent = {
  heroTitle: "Lumuli Andrew",
  heroSubtitle:
    "Youth leader, strategic thinker, and fashion enthusiast building a life around faith, people, ideas, and purposeful growth.",
  aboutText:
    "I am a youth leader, strategic thinker, and fashion enthusiast based in Uganda. My journey is driven by a deep passion for faith-centered service, youth empowerment, personal development, and staying informed about evolving fashion trends and contemporary culture. I believe in the power of community, the importance of mentorship, and the impact of strategic thinking in solving real-world challenges. Whether it's leading youth programs, analyzing fashion trends, or playing chess, I approach every endeavor with dedication and purpose.",
  email: "andrewlumuli8@gmail.com",
  location: "Kampala, Uganda",
};

const FALLBACK_VISIBILITY: Visibility = {
  focusAreas: true,
  skills: true,
  currentWork: true,
  contact: true,
};

function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold }
    );

    obs.observe(el);

    return () => obs.disconnect();
  }, [threshold]);

  return { ref, visible };
}

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, visible } = useInView();

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "reveal-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const FOCUS_AREAS = [
  {
    n: "01",
    icon: <Church />,
    title: "Faith & Ministry",
    desc: "Serving through Christian values, meaningful engagement, and leadership that strengthens community.",
  },
  {
    n: "02",
    icon: <Users />,
    title: "Youth Leadership",
    desc: "Mentorship, outreach, spiritual development, and initiatives that help young people grow with confidence.",
  },
  {
    n: "03",
    icon: <Palette />,
    title: "Fashion & Style",
    desc: "Exploring contemporary fashion, local design, personal style, and the culture behind what we wear.",
  },
  {
    n: "04",
    icon: <Brain />,
    title: "Strategic Thinking",
    desc: "Analytical thinking, problem-solving, pattern recognition, and long-term planning for real-world challenges.",
  },
];

const SKILLS = [
  {
    icon: <Crown />,
    title: "Community Leadership",
    desc: "Mentorship, public speaking, event coordination, and community engagement.",
  },
  {
    icon: <TrendingUp />,
    title: "Fashion Analysis",
    desc: "Tracking trends, visual aesthetics, style culture, and changing silhouettes.",
  },
  {
    icon: <Gamepad2 />,
    title: "Chess & Strategy",
    desc: "Strategic decision-making through tactical analysis and competitive play.",
  },
  {
    icon: <Heart />,
    title: "Digital Finance",
    desc: "Exploring digital financial tools, mobile investing, and emerging fintech.",
  },
];

const CURRENT_WORK = [
  {
    slug: "youth-fellowship",
    tag: "COMMUNITY",
    flag: "🇺🇬",
    title: "Youth Fellowship Programs",
    desc: "Supporting youth fellowship programs, mentorship initiatives, and community engagement at St. Andrew's Church, Komamboga.",
    imageKey: "workYouth",
  },
  {
    slug: "fashion-documentation",
    tag: "CULTURE",
    flag: "👔",
    title: "Fashion Documentation",
    desc: "Following seasonal developments and documenting notable trends across local and international fashion communities.",
    imageKey: "workFashion",
  },
  {
    slug: "chess-strategy",
    tag: "STRATEGY",
    flag: "♟️",
    title: "Advanced Chess Strategy",
    desc: "Expanding knowledge of advanced chess concepts and strategic gameplay techniques.",
    imageKey: "workChess",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("about");

  const [content, setContent] = useState<SiteContent>(FALLBACK);
  const [visibility, setVisibility] =
    useState<Visibility>(FALLBACK_VISIBILITY);
  const [images, setImages] = useState<SiteImages>({
    heroPortrait: "/images/Lumuli Andrew.jpg",
    aboutPhoto: "/images/exploring.png",
  });
  const [loaded, setLoaded] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    whatsapp: "",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] =
    useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    fetch("/api/content")
      .then((r) => r.json())
      .then((d) => {
        if (d?.profile?.heroTitle) setContent(d.profile);
        if (d?.visibility) setVisibility(d.visibility);
        if (d?.images) setImages(d.images);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const ids = ["about", "focus", "skills", "work", "contact"];

      const current = ids.find((id) => {
        const el = document.getElementById(id);

        return (
          el &&
          el.getBoundingClientRect().top <= 180 &&
          el.getBoundingClientRect().bottom > 180
        );
      });

      if (current) setActive(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSubmitting(true);
    setSubmitStatus("idle");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setSubmitStatus("success");
        setForm({
          name: "",
          email: "",
          whatsapp: "",
          message: "",
        });
      } else {
        setSubmitStatus("error");
      }
    } catch {
      setSubmitStatus("error");
    } finally {
      setSubmitting(false);
    }
  };

  const navLinks = [
    { href: "#about", id: "about", label: "About" },
    { href: "#focus", id: "focus", label: "Focus" },
    { href: "#skills", id: "skills", label: "Skills" },
    { href: "#work", id: "work", label: "Work" },
  ];

  if (!loaded) {
    return (
      <div className="min-h-screen bg-ink-950 flex items-center justify-center">
        <div className="loader-ring" />
      </div>
    );
  }

  return (
    <div className="public-site min-h-screen bg-ink-950 text-sand-100 overflow-x-hidden">
      <Head>
        <title>{content.heroTitle} — Purpose in Motion</title>
        <meta name="description" content={content.heroSubtitle} />
        <meta name="author" content={content.heroTitle} />

        <link
          rel="icon"
          type="image/jpeg"
          href="/images/Lumuli Andrew.jpg"
        />

        <meta property="og:type" content="profile" />
        <meta
          property="og:title"
          content={`${content.heroTitle} — Purpose in Motion`}
        />
        <meta
          property="og:description"
          content={content.heroSubtitle}
        />
        <meta
          property="og:image"
          content="/images/Lumuli Andrew.jpg"
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: content.heroTitle,
              description: content.heroSubtitle,
              url: "https://andrewlumuli.site",
              image:
                "https://andrewlumuli.site/images/andrew.jpg",
              email: content.email,
              address: {
                "@type": "PostalAddress",
                addressLocality: "Kampala",
                addressCountry: "UG",
              },
            }),
          }}
        />
      </Head>

      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grain" />

      <nav className={`site-nav ${scrolled ? "nav-scrolled" : ""}`}>
        <div className="nav-inner">
          <a href="#" className="brand-mark">
            <span className="brand-photo">
              <img
                src="/images/Lumuli Andrew.jpg"
                alt="Lumuli Andrew"
              />
            </span>

            <div>
              <strong>{content.heroTitle}</strong>
              <small>PERSONAL JOURNAL</small>
            </div>
          </a>

          <div className="desktop-nav">
            {navLinks.map((l) => (
              <a
                key={l.id}
                href={l.href}
                className={active === l.id ? "active" : ""}
              >
                {l.label}
              </a>
            ))}

            <a href="#contact" className="nav-cta">
              Let&apos;s talk
              <ArrowUpRight size={15} />
            </a>
          </div>

          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <div className="mobile-nav">
            {navLinks.map((l) => (
              <a
                key={l.id}
                href={l.href}
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
              </a>
            ))}

            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
            >
              Let&apos;s talk
              <ArrowUpRight size={16} />
            </a>
          </div>
        )}
      </nav>

      <main>
        <section className="hero-shell">
          <div className="hero-gridline" />

          <div className="hero-copy">
            <div className="eyebrow hero-reveal">
              <span className="eyebrow-dot" />
              BASED IN {content.location.toUpperCase()}
              <span>•</span>
              BUILDING WITH PURPOSE
            </div>

            <h1 className="hero-title hero-reveal delay-1">
              A life shaped by <em>faith,</em>
              <br />
              <span>people & ideas.</span>
            </h1>

            <p className="hero-subtitle hero-reveal delay-2">
              {content.heroSubtitle}
            </p>

            <div className="hero-actions hero-reveal delay-3">
              <a href="#work" className="btn-primary">
                Explore my work
                <ArrowUpRight size={18} />
              </a>

              <a href="#about" className="text-link">
                More about me
                <ArrowRight size={16} />
              </a>
            </div>

            <div className="hero-meta hero-reveal delay-4">
              <span>
                <CircleDot size={13} />
                Youth leadership
              </span>
              <span>Strategy</span>
              <span>Style</span>
            </div>
          </div>

          <div className="hero-portrait hero-reveal delay-2">
            <div className="portrait-frame">
              <div className="portrait-number">01</div>

              {images.heroPortrait ? (
                <img
                  src={images.heroPortrait}
                  alt={`${content.heroTitle} — portrait`}
                />
              ) : (
                <div className="image-placeholder">
                  <Users size={36} />
                  <span>Add portrait in Admin</span>
                </div>
              )}

              <div className="portrait-caption">
                <span>ANDREW LUMULI</span>
                <span>UGANDA · 2026</span>
              </div>
            </div>

            <div className="floating-note note-one">
              <Sparkles size={15} />
              <span>
                Curious
                <br />
                by nature
              </span>
            </div>

            <div className="floating-note note-two">
              <span>♟</span>
              <b>
                Think
                <br />
                ahead.
              </b>
            </div>
          </div>

          <a href="#about" className="scroll-cue">
            <span>SCROLL TO EXPLORE</span>
            <span className="scroll-line" />
          </a>
        </section>

        <section id="about" className="section about-section">
          <div className="section-wrap about-grid">
            <Reveal className="about-image-wrap">
              <div className="about-image">
                {images.aboutPhoto ? (
                  <img
                    src={images.aboutPhoto}
                    alt={`${content.heroTitle} — about`}
                  />
                ) : (
                  <div className="image-placeholder">
                    <Heart size={32} />
                    <span>Add photo in Admin</span>
                  </div>
                )}

                <span className="image-stamp">
                  KLA / UG
                </span>
              </div>
            </Reveal>

            <div className="about-copy">
              <Reveal>
                <span className="section-kicker">
                  01 / About
                </span>
              </Reveal>

              <Reveal delay={80}>
                <h2>
                  More than a title.
                  <br />
                  <span>
                    A way of <i>showing up.</i>
                  </span>
                </h2>
              </Reveal>

              <Reveal delay={160}>
                <div className="rule" />
              </Reveal>

              <Reveal delay={240}>
                <p className="lead-copy">
                  {content.aboutText}
                </p>
              </Reveal>

              <Reveal delay={320}>
                <div className="fact-row">
                  <div>
                    <small>BASED IN</small>
                    <strong>{content.location}</strong>
                  </div>

                  <div>
                    <small>EMAIL</small>
                    <a href={`mailto:${content.email}`}>
                      {content.email}
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {visibility.focusAreas && (
          <section
            id="focus"
            className="section focus-section"
          >
            <div className="section-wrap">
              <Reveal>
                <div className="section-heading split">
                  <div>
                    <span className="section-kicker">
                      02 / Focus
                    </span>

                    <h2>
                      The things
                      <br />
                      worth <i>building.</i>
                    </h2>
                  </div>

                  <p>
                    Four pillars currently shaping my
                    attention, energy, and work.
                  </p>
                </div>
              </Reveal>

              <div className="focus-layout">
                <div className="focus-list">
                  {FOCUS_AREAS.map((item, i) => (
                    <Reveal
                      key={item.title}
                      delay={i * 70}
                    >
                      <article className="focus-item">
                        <span className="focus-number">
                          {item.n}
                        </span>

                        <div className="focus-icon">
                          {item.icon}
                        </div>

                        <div className="focus-content">
                          <h3>{item.title}</h3>
                          <p>{item.desc}</p>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>

                <Reveal
                  className="focus-side"
                  delay={120}
                >
                  <article className="focus-quote-tile">
                    <span className="quote-mark">“</span>

                    <p>
                      I&apos;m interested in the things
                      that make{" "}
                      <strong>
                        people, communities and ideas
                        stronger.
                        
                      </strong>
                    </p>
                    
                      <img
                          src="/images/exploring.png"
                          alt="Currently exploring"
                          className="focus-explore-image"
                      />
                    
                    
                  </article>

                  <div className="focus-side-bottom">
                    <article className="focus-approach-tile">
                      <span className="tile-kicker">
                        MY APPROACH
                      </span>

                      <h3>
                        Listen. Think. <i>Build.</i>
                      </h3>

                      <p>
                        I try to understand people before
                        leading them, think deeply before
                        making decisions, and turn ideas
                        into something useful.
                      </p>

                      <span className="signature">
                        — Andrew
                      </span>
                    </article>

                    <article className="focus-explore-tile">
                      
                      <span className="tile-kicker">
                        CURRENTLY EXPLORING
                      </span>

                      <div className="explore-tags">
                        <span>
                          Christian leadership
                        </span>
                        <span>Youth mentorship</span>
                        <span>Personal style</span>
                        <span>Chess strategy</span>
                        <span>Digital finance</span>
                        <span>African fashion</span>
                        <span>Community building</span>
                      </div>
                    </article>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>
        )}

        {visibility.skills && (
          <section
            id="skills"
            className="section skills-section"
          >
            <div className="section-wrap">
              <Reveal>
                <span className="section-kicker">
                  03 / Skills & Interests
                </span>

                <div className="skills-intro">
                  <h2>
                    Always <i>learning.</i>
                    <br />
                    Always refining.
                  </h2>

                  <p>
                    Curiosity is part of the craft. These
                    are the skills and interests I keep
                    sharpening.
                  </p>
                </div>
              </Reveal>

              <div className="skill-grid">
                {SKILLS.map((skill, i) => (
                  <Reveal
                    key={skill.title}
                    delay={i * 80}
                  >
                    <article className="skill-card">
                      <div className="skill-top">
                        <span>0{i + 1}</span>
                        <div>{skill.icon}</div>
                      </div>

                      <h3>{skill.title}</h3>

                      <p>{skill.desc}</p>

                      <span className="skill-line" />
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {visibility.currentWork && (
          <section
            id="work"
            className="section work-section"
          >
            <div className="section-wrap">
              <Reveal>
                <div className="section-heading split work-heading">
                  <div>
                    <span className="section-kicker">
                      04 / Current work
                    </span>

                    <h2>
                      In the <i>field.</i>
                    </h2>
                  </div>

                  <p>
                    Ideas become meaningful when they
                    leave the page and meet real people.
                  </p>
                </div>
              </Reveal>

              <div className="work-grid">
                {CURRENT_WORK.map((item, i) => {
                  const img =
                    images[
                      item.imageKey as keyof SiteImages
                    ];

                  return (
                    <Reveal
                      key={item.slug}
                      delay={i * 90}
                    >
                      <Link
                        href={`/work/${item.slug}/`}
                        className={`work-card work-${i + 1}`}
                      >
                        <div className="work-image">
                          {img ? (
                            <img
                              src={img}
                              alt={item.title}
                            />
                          ) : (
                            <div className="image-placeholder">
                              <span>{item.flag}</span>
                              <small>
                                Add photo in Admin
                              </small>
                            </div>
                          )}

                          <span className="work-tag">
                            {item.tag}
                          </span>

                          <span className="work-index">
                            0{i + 1}
                          </span>
                        </div>

                        <div className="work-info">
                          <div>
                            <h3>{item.title}</h3>
                            <p>{item.desc}</p>
                          </div>

                          <span className="work-link">
                            <ArrowUpRight size={18} />
                          </span>
                        </div>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {visibility.contact && (
          <section
            id="contact"
            className="section contact-section"
          >
            <div className="section-wrap">
              <div className="contact-panel">
                <div className="contact-copy">
                  <Reveal>
                    <span className="section-kicker">
                      05 / Contact
                    </span>

                    <h2>
                      Let&apos;s make
                      <br />
                      <i>something matter.</i>
                    </h2>

                    <p>
                      Have an idea, a question, or simply
                      want to connect? My inbox is open.
                    </p>
                  </Reveal>

                  <Reveal delay={120}>
                    <div className="contact-details">
                      <a
                        href={`mailto:${content.email}`}
                      >
                        <Mail size={18} />
                        {content.email}
                      </a>

                      <a
                        href="https://wa.me/256760488800"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Phone size={18} />
                        +256 760 488800
                      </a>

                      <span>
                        <MapPin size={18} />
                        {content.location}
                      </span>
                    </div>
                  </Reveal>
                </div>

                <Reveal
                  delay={120}
                  className="contact-form-wrap"
                >
                  <form
                    onSubmit={handleSubmit}
                    className="contact-form"
                  >
                    <div className="form-row">
                      <label>
                        Your name

                        <input
                          required
                          value={form.name}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              name: e.target.value,
                            })
                          }
                          placeholder="Mwesigwa Lewis"
                        />
                      </label>

                      <label>
                        Email

                        <input
                          required
                          type="email"
                          value={form.email}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              email: e.target.value,
                            })
                          }
                          placeholder="mwesigwalewis15@gmail.com"
                        />
                      </label>
                    </div>

                    <label>
                      WhatsApp{" "}
                      <span>(optional)</span>

                      <input
                        type="tel"
                        value={form.whatsapp}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            whatsapp: e.target.value,
                          })
                        }
                        placeholder="+256 761 299 733"
                      />
                    </label>

                    <label>
                      Message

                      <textarea
                        required
                        rows={5}
                        value={form.message}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            message: e.target.value,
                          })
                        }
                        placeholder="Contact Mwesigwa Lewis for such personal websites"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="form-submit"
                    >
                      {submitting ? (
                        <>
                          <Loader2
                            size={18}
                            className="animate-spin"
                          />
                          Sending
                        </>
                      ) : (
                        <>
                          <Send size={18} />
                          Send message
                        </>
                      )}
                    </button>

                    {submitStatus === "success" && (
                      <div className="form-status success">
                        <CheckCircle size={16} />
                        Message sent. I&apos;ll get back
                        to you soon.
                      </div>
                    )}

                    {submitStatus === "error" && (
                      <div className="form-status error">
                        <AlertCircle size={16} />
                        Something went wrong. Please try
                        again.
                      </div>
                    )}
                  </form>
                </Reveal>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div>
          <span className="footer-mark">LA</span>

          <span>
            © {new Date().getFullYear()}{" "}
            {content.heroTitle}
          </span>
        </div>

        <span>
          Built with purpose · Uganda 🇺🇬
        </span>

        <a href="#">Back to top ↑</a>
      </footer>
    </div>
  );
}