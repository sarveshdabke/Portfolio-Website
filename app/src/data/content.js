/**
 * Central Data Model & Content for Sarvesh Dabke Portfolio
 * Strictly adheres to GLOBAL_RULES.md (§B and ADDENDUM R2 §R7, §R8)
 * Facts sourced exclusively from SarveshDabkeCV.pdf
 */

export const features = {
  devSide: true, // Feature flag per §X1 (enabled in R6-7)
  splash: {
    enabled: true, // First-load designer signature splash (§Z1)
  },
};

export const siteConfig = {
  owner: "Sarvesh Dabke",
  headline: "Frontend Developer | React Developer | Full-Stack Web Developer",
  positioning: "Brand · Graphic · Interface design",
  email: "dabkesarvesh@gmail.com", // Updated per owner instruction (§W1)
  portfolioUrl: "sarvesh-dabke-portfolio.vercel.app",
  issue: "ISSUE 01 / 2026",
  location: "Dombivli, Maharashtra, India", // Confirmed owner location per §V1
  dropCapMode: "all", // Article drop-cap mode: "all" | "first" | "off" (§Y5)
  
  // Owner bio & approach slots
  aboutIntro: "I am a designer and frontend developer based in Dombivli, Maharashtra. I design brand identity systems, typographic posters, and build responsive web applications with React.", // Owner bio summary
  howIWork: "Every project starts with understanding the core problem and finishes with tested, usable layouts anchored by clear typography.", // Owner working approach
  
  // Privacy & display flags (default false per §R8)
  showPhone: false,
  showCV: false,
  showCGPA: false,
  
  // Phone omitted from public repository (configure locally or restore only if showPhone is true)
  phone: "",

  // Tool tiles shown in splash (§Z3): Figma, React, HTML confirmed on CV; Photoshop requested by owner (open confirmation logged)
  designTools: ['Figma', 'Photoshop'],
  devTools: ['React', 'HTML'],
  trademarkNotice:
    'Product names and logos are trademarks of their respective owners and are shown only to indicate tools used.',

  // Confirmed tools from CV
  tools: [
    "Figma",
    "React.js",
    "TailwindCSS",
    "Responsive / Mobile-First Design",
    "Git",
    "GitHub",
    "VS Code",
    "Vercel",
  ],

  education: {
    degree: "B.Sc. Computer Science",
    institution: "Model College, Maharashtra",
    duration: "2023–2026",
    cgpa: "8.64",
    coursework: [
      "Web Development",
      "Database Management Systems",
      "Software Engineering",
      "Computer Networks",
      "Operating Systems",
    ],
  },

  experience: [
    {
      company: "JG BizSolutions Pvt. Ltd.",
      period: "Apr 2025 – May 2025",
      role: "Intern – IT Solutions & Digital Consulting",
      points: [
        "Learned advertising UI creative design for client brands while working alongside the design team, translating requirements into usable interfaces.",
        "Built and maintained responsive business websites for clients using modern frontend technologies.",
        "Developed a web application for employee issue tracking, enabling staff to raise issues directly through the platform.",
      ],
    },
    {
      company: "SkillCraft Technology",
      period: "Dec 2025 – Jan 2026",
      role: "Intern – IT Services & Skill Development",
      points: [
        "Developed responsive web pages using HTML, CSS, and JavaScript with verified cross-browser compatibility.",
        "Gained practical exposure to real-world IT workflows, version control, and development practices.",
      ],
    },
  ],

  // Owner social connections per §W1
  socials: [
    {
      id: "github",
      label: "GitHub",
      handle: "sarveshdabke",
      url: "https://github.com/sarveshdabke",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "sarvesh-dabke",
      url: "https://www.linkedin.com/in/sarvesh-dabke-48437835a",
    },
    {
      id: "instagram",
      label: "Instagram",
      handle: "@pixellworld.studio",
      description: "UI/UX Design Studio",
      url: "https://www.instagram.com/pixellworld.studio/",
    },
  ],

  // Backward compatibility alias
  social: {
    github: "https://github.com/sarveshdabke",
    linkedin: "https://www.linkedin.com/in/sarvesh-dabke-48437835a",
    instagram: "https://www.instagram.com/pixellworld.studio/",
  },

  // Secondary software projects from CV
  softwareProjects: [
    {
      name: "PhishGuard AI",
      tagline: "AI-Powered Phishing Analysis Platform",
      stack: ["Python", "FastAPI", "React 19", "Groq LLaMA 3.3"],
      desc: "Cybersecurity tool that statically parses .eml files and runs a deterministic risk pipeline with live threat intelligence and MITRE ATT&CK mapping.",
      liveUrl: "https://phishguard-ai-coral-beta.vercel.app/",
      githubUrl: "https://github.com/sarveshdabke/PhishGuard-AI",
    },
    {
      name: "Website Scanner",
      tagline: "AI-Powered SEO, Performance & Security Auditor",
      stack: ["React 19", "Node.js", "Express", "SQLite", "Groq LLaMA 3.3"],
      desc: "Full-stack auditor scanning URLs for SEO, Lighthouse performance, and HTTP security headers with AI recommendations.",
      liveUrl: "https://website-scanner-brown-iota.vercel.app/",
      githubUrl: "https://github.com/sarveshdabke/Website-Scanner",
    },
    {
      name: "VaultLocker",
      tagline: "Secure Password Manager",
      stack: ["HTML5", "CSS3", "JavaScript", "Python Flask", "SQLite", "AES"],
      desc: "Full-stack password manager with AES encryption, OTP-based 2FA, rate-limiting, and login activity logs.",
      liveUrl: "https://vaultlocker.onrender.com/",
      githubUrl: "https://github.com/sarveshdabke/vaultlocker_web_app",
    },
    {
      name: "Arogyalink",
      tagline: "Hospital Management & Appointment System",
      stack: ["Flutter", "Flask", "SQLite", "JWT", "Google Maps API"],
      desc: "Multi-role platform for patients, doctors, and hospitals with OPD appointment booking and digital billing.",
      githubUrl: "https://github.com/sarveshdabke/ArogyaLink-Flutter-Flask",
    },
    {
      name: "ApplyPulse",
      tagline: "Autonomous Job Application Tracker",
      stack: ["n8n", "Groq LLaMA 3.3", "Google Sheets API"],
      desc: "Automated workflow for recruiter email classification, follow-ups, and silent-rejection tracking.",
      githubUrl: "https://github.com/sarveshdabke/ApplyPulse",
    },
  ],

  statement: {
    // 2 alternative wordings in comments per §R2-6:
    // Alt 1: "Focused on structural clarity, typographic hierarchy, and identity that holds up in physical and digital space."
    // Alt 2: "Designing brand systems, posters, and interfaces, with engineering discipline from computer science."
    primary: "A press proof of brand systems, typographic posters, and interface experiments.",
    secondary: "Designing brand systems, posters, and interfaces, with engineering discipline from computer science.",
  },
};

export const themes = {
  paper: {
    id: "paper",
    bg: "#EEE7D7",
    ink: "#121110",
    signal: "#FF4F12",
    accent: "#8E1B14",
    hairline: "rgba(18, 17, 16, 0.15)",
  },
  slice: {
    id: "slice",
    bg: "#F5A31A", // Saturated citrus orange/yellow per R2-2
    ink: "#121110",
    signal: "#121110",
    accent: "#FFF2D6",
    hairline: "rgba(18, 17, 16, 0.2)",
  },
  dabur: {
    id: "dabur",
    bg: "#1C5D48", // Forest green per R2-2
    ink: "#F4EFE6",
    signal: "#BC9856",
    accent: "#BC9856",
    muted: "#D0D5D8",
    hairline: "rgba(244, 239, 230, 0.25)",
  },
  typography: {
    id: "typography",
    bg: "#8E1B14", // Oxblood per R2-2
    ink: "#F4EFE6",
    signal: "#FF4F12",
    accent: "#FF8A65",
    hairline: "rgba(244, 239, 230, 0.25)",
  },
  undefined: {
    id: "undefined",
    bg: "#09070C", // Near-black sampled per R2-2
    ink: "#EDEDED",
    signal: "#FF007A",
    accent: "#232328",
    muted: "#757580",
    hairline: "rgba(255, 255, 255, 0.16)",
  },
  contact: {
    id: "contact",
    bg: "#FF4F12", // Signal orange per R2-2
    ink: "#121110",
    signal: "#FFFFFF",
    accent: "#121110",
    hairline: "rgba(18, 17, 16, 0.2)",
  },
  work: {
    id: "work",
    bg: "#121110", // Ink background per R2-2
    ink: "#EEE7D7",
    signal: "#FF4F12",
    accent: "#8E1B14",
    hairline: "rgba(238, 231, 215, 0.2)",
  },
};

export const projects = [
  {
    slug: "slice-society",
    title: "Slice Society",
    category: "Brand Identity & Packaging",
    index: "01",
    theme: "slice",
    flagship: true,
    isRealBrandConcept: false,
    summary: "Visual identity and bottled packaging system for a cold-pressed juice brand featuring fruit pattern typography.",
    heroImage: "slice-society-frame-50",
    images: [
      "slice-society-frame-50",
      "slice-society-frame-51",
      "slice-society-frame-49",
      "slice-society-instagram-post-19",
      "slice-society-instagram-post-20",
      "slice-society-instagram-post-21",
    ],
    role: "pending-confirmation",
    year: "pending-confirmation",
    tools: "pending-confirmation",
    disclosure: "pending-confirmation",
    flavourHotspots: [
      { name: "Grape", color: "#6A368A" },
      { name: "Orange", color: "#FF7A00" },
      { name: "Mango", color: "#FFB800" },
      { name: "Pineapple", color: "#FFDC00" },
    ],
  },
  {
    slug: "dabur-redesign",
    title: "Dabur Logo Redesign",
    category: "Brand Identity Concept",
    index: "02",
    theme: "dabur",
    flagship: true,
    isRealBrandConcept: true,
    disclaimer: "Unofficial concept redesign. Not affiliated with Dabur.",
    summary: "Identity redesign concept blending Ayurvedic heritage with modern bio-geometric circular grid construction.",
    heroImage: "dabur-redesign-1",
    images: [
      "dabur-redesign-1",
      "dabur-redesign-2",
      "dabur-redesign-3",
      "dabur-redesign-4",
      "dabur-redesign-5",
      "dabur-redesign-6",
      "dabur-redesign-7",
      "dabur-redesign-8",
      "dabur-redesign-9",
      "dabur-redesign-10",
      "dabur-redesign-11",
      "dabur-redesign-12",
    ],
    colors: [
      { name: "Forest Green", hex: "#1C5D48", note: "Represents nature, Ayurveda, and clinical depth" },
      { name: "Muted Gold", hex: "#BC9856", note: "Reflects premium heritage and traditional prestige" },
      { name: "Slate Grey", hex: "#83898E", note: "Provides neutral modern balance across technical collateral" },
    ],
    objectives: [
      { title: "Simplify", desc: "Reduce visual noise for maximum retention at micro icon scales." },
      { title: "Modernize", desc: "Introduce contemporary bio-geometric curves and balanced weight." },
      { title: "Versatility", desc: "Flawless rendering from digital app favicons to embossed product packaging." },
      { title: "Heritage", desc: "Preserve the sacred banyan tree essence cultivated over 135+ years." },
    ],
    role: "pending-confirmation",
    year: "pending-confirmation",
    tools: "pending-confirmation",
    disclosure: "pending-confirmation",
  },
  {
    slug: "typography-series",
    title: "Typography Poster Series",
    category: "Print & Graphic Specimen",
    index: "03",
    theme: "typography",
    flagship: true,
    isRealBrandConcept: false,
    summary: "Editorial exploration of variable font weight, contrast, and condensed letterform rhythms across four numbered prints.",
    heroImage: "typography-series-instagram-post-48",
    images: [
      { id: "typography-series-instagram-post-48", number: "01", title: "Silence is Loud" },
      { id: "typography-series-instagram-post-50", number: "02", title: "Think Fast" },
      { id: "typography-series-instagram-post-51", number: "03", title: "Noise / Raw / Real" },
      { id: "typography-series-instagram-post-52", number: "04", title: "Contrast" },
    ],
    role: "pending-confirmation",
    year: "pending-confirmation",
    tools: "pending-confirmation",
    disclosure: "pending-confirmation",
  },
  {
    slug: "undefined-streetwear",
    title: "Undefined // Streetwear",
    category: "Interface Design",
    index: "04",
    theme: "undefined",
    flagship: true,
    isRealBrandConcept: false,
    summary: "Desktop e-commerce landing experience for an avant-garde technical streetwear label.",
    heroImage: "undefined-streetwear-desktop-8",
    images: ["undefined-streetwear-desktop-8"],
    hotspots: [
      { id: "brand", label: "UNDEFINED Wordmark", x: "12%", y: "6%", desc: "Technical uppercase wordmark in negative space." },
      { id: "product", label: "NEO_JACKET_V2 ($240)", x: "32%", y: "45%", desc: "Primary hero product card with technical specification chip." },
      { id: "status", label: "System Status Chips", x: "78%", y: "6%", desc: "Real-time stock readiness indicators." },
      { id: "progress", label: "Loading Bar", x: "50%", y: "94%", desc: "Minimalist progress indicator across bottom edge." },
    ],
    role: "pending-confirmation",
    year: "pending-confirmation",
    tools: "pending-confirmation",
    disclosure: "pending-confirmation",
  },
  {
    slug: "posters",
    title: "Poster Series",
    category: "Cinematic & Awareness Prints",
    index: "05",
    theme: "paper",
    flagship: false,
    isRealBrandConcept: false,
    summary: "Selected collection of event, film festival, luxury perfume, and environmental awareness posters.",
    heroImage: "posters-instagram-post-41",
    images: [
      { id: "posters-instagram-post-41", title: "Wavelength", tag: "Electronic Music Festival" },
      { id: "posters-instagram-post-42", title: "Eclipse", tag: "Cinematic Film Poster" },
      { id: "posters-instagram-post-43", title: "Aura X", tag: "Fragrance Campaign" },
      { id: "posters-instagram-post-44", title: "Earth Can't Breathe", tag: "Environmental Awareness" },
    ],
    role: "pending-confirmation",
    year: "pending-confirmation",
    tools: "pending-confirmation",
    disclosure: "pending-confirmation",
  },
  {
    slug: "logos",
    title: "Logomarks & Marks",
    category: "Brand Systems & Marks",
    index: "06",
    theme: "paper",
    flagship: false,
    isRealBrandConcept: false,
    summary: "Collection of commercial identity marks, vector symbols, and brand redesign explorations.",
    heroImage: "logos-frame-20",
    items: [
      { id: "logos-frame-20", name: "Brewleaf", type: "svg", isRealBrand: false },
      { id: "logos-frame-28", name: "Wirey Optics", type: "svg", isRealBrand: false },
      { id: "logos-a4-1", name: "Nexit Construction", type: "png", isRealBrand: false },
      { id: "logos-a4-6", name: "Bakers Kitchen", type: "png", isRealBrand: false },
      { id: "logos-a4-7", name: "Aunty Didi's Kitchen", type: "png", isRealBrand: false },
      { id: "logos-a4-9", name: "StarTimes", type: "png", isRealBrand: false },
      { id: "logos-frame-11", name: "Colgate Concept", type: "png", isRealBrand: true, disclaimer: "Unofficial concept redesign. Not affiliated with Colgate." },
      { id: "logos-frame-8", name: "Britannia Concept", type: "png", isRealBrand: true, disclaimer: "Unofficial concept redesign. Not affiliated with Britannia." },
    ],
    role: "pending-confirmation",
    year: "pending-confirmation",
    tools: "pending-confirmation",
    disclosure: "pending-confirmation",
  },
];

export default {
  features,
  siteConfig,
  themes,
  projects,
};
