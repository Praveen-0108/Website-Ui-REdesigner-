import { RedesignResponse } from "../types";

export const SAMPLE_TEMPLATES: Record<string, { name: string; description: string; response: RedesignResponse }> = {
  ecommerce: {
    name: "Cluttered Retro Electronics Shop",
    description: "An old 2000s-style e-commerce homepage overflowing with flashing banners, red text, and 50 different category links.",
    response: {
      heuristicEvaluation: {
        usabilityScore: 32,
        overallSummary: "The homepage suffers from severe choice fatigue and cognitive overload. Visual hierarchy is practically non-existent with competing bright primary red notices, blinking sales tickers, and zero white space. The search box is hidden behind sidebars, violating standards of common e-commerce mental models.",
        issues: [
          {
            heuristicName: "Aesthetic and minimalist design",
            severity: "Critical",
            description: "Dozens of low-quality flashing banner ads and a dense list of 60 sidebar categories compete for attention. Vital product details are submerged in massive paragraphs of small red text.",
            recommendation: "Introduce generous padding, restrict banners to a single high-quality responsive hero image, and consolidate categories under a clean 'All Departments' dropdown navigation."
          },
          {
            heuristicName: "Consistency and standards",
            severity: "Critical",
            description: "The primary 'Add to Cart' button uses a generic grey rectangular button style, while secondary contact forms use bright red. Users are confused about what is an interactive link vs. static text.",
            recommendation: "Establish a strict button tiering system. Use the vibrant primary violet brand color solely for high-priority transaction CTAs with rounded corners and clear hover reactions."
          },
          {
            heuristicName: "Recognition rather than recall",
            severity: "Medium",
            description: "Search bar is tiny, unlabeled, and placed at the bottom right sidebar, forcing users to locate it actively rather than recognizing standard layout models.",
            recommendation: "Reposition a prominent search bar directly centered inside the sticky global navigation header with a clean magnifying glass icon."
          },
          {
            heuristicName: "Color Contrast & Accessibility (WCAG 2.1)",
            severity: "Critical",
            description: "Bright yellow text on light grey backing makes the brand subtitle and discount text completely unreadable.",
            recommendation: "Provide high-contrast dark indigo text on cream slate backing, raising contrast from 1.4:1 to 7.8:1, well exceeding AAA conformant standards."
          }
        ]
      },
      styleGuide: {
        themeName: "Amber Slate Commerce",
        colorPalette: {
          primary: "#6366f1", // Indigo
          secondary: "#4f46e5", // Darker Indigo
          background: "#fafaf9", // Stone Slate Off-White
          surface: "#ffffff", // Pure White Card
          accent: "#f59e0b", // Amber Accent
          textDark: "#1c1917", // Stone Charcoal
          textLight: "#f5f5f4" // Light sand/stone
        },
        typography: {
          headingFont: "Cabinet Grotesk / Inter",
          bodyFont: "Inter",
          mainFontPairingDescription: "Uncompromising Sans Serif pair. Highly robust, spacious legibility for product reviews with crisp display headers for attention tracking."
        },
        gridStyle: "Spacious Fluid Card Grid",
        moodAdjectives: ["Clean", "Premium", "Trustworthy", "Spacious"]
      },
      redesignedMockup: {
        hero: {
          badgeText: "EXCLUSIVE SUMMER ARRIVALS",
          title: "The premium technology platform curated for clean living",
          subtitle: "Discover ethically sourced computers and home office gear without the catalog visual pollution. Designed for ultimate minimalism.",
          ctaText: "Explore Collection",
          secondaryCtaText: "Read Design Manifest"
        },
        features: [
          {
            iconName: "Shield",
            title: "Guaranteed Zero Clutter",
            description: "We filter out spam, fake reviews, and sponsored ads so you see authentic product specifications instantly."
          },
          {
            iconName: "Sparkles",
            title: "Ethically Sourced Spec",
            description: "All products undergo professional usability evaluations, strict quality standards, and environmental certifications."
          },
          {
            iconName: "Layers",
            title: "Bespoke Interface Layout",
            description: "An interaction design engineered to save eyes: pure dark-mode support, AAA high-contrast ratios, and screen-reader accessible indexes."
          }
        ],
        stats: [
          { number: "98.7%", label: "Usability rating" },
          { number: "4.2s", label: "Average checkout speed" },
          { number: "24/7", label: "Human UI feedback" }
        ],
        ctaSection: {
          title: "Ready to transition into visual breathing room?",
          description: "Say goodbye to toxic blinking banners and experience the calmest tech checkout of your life. Start ordering premium goods today with zero stress.",
          buttonText: "Create Clean Account"
        }
      }
    }
  },
  government: {
    name: "Confusing Muni Portal (Tax & Services)",
    description: "A confusing local municipality homepage with no search, 5 different sidebars, and an exhaustive list of state regulations in blue underlined links.",
    response: {
      heuristicEvaluation: {
        usabilityScore: 24,
        overallSummary: "The portal fails Jakob Nielsen's heuristic of 'Match between system and the real world' by presenting tax items in complex legal nomenclature rather than simple human service queries. Users are completely lost with blue underlined text everywhere, and struggle heavily to locate physical city halls or search forms.",
        issues: [
          {
            heuristicName: "Match between system and the real world",
            severity: "Critical",
            description: "Action buttons are labeled as 'REGULATION-501b APPLICATION PORTAL' rather than clear human tasks like 'Apply for Parking Permit'.",
            recommendation: "Rephrase navigation anchors into action-oriented colloquial titles like 'Renew License', 'Pay Property Tax', or 'Report a Pothole'."
          },
          {
            heuristicName: "Visibility of system status",
            severity: "Critical",
            description: "When submitting administrative forms, the page goes blank for 8 seconds without a spinner or load notice, prompting residents to double-click and submit duplicate tax payments.",
            recommendation: "Provide skeleton screens, linear progress feedback steps, and freeze transaction buttons on submission to prevent repetitive charges."
          },
          {
            heuristicName: "Flexibility and efficiency of use",
            severity: "Medium",
            description: "No quick-links or hotkeys exist for frequent tasks. Power users (contractors filing permit plans daily) must click through exactly 6 levels of directory hierarchies every single time.",
            recommendation: "Add a smart 'Quick Actions Dashboard' centered at the top of the viewport, with persistent customizable quick-launch widgets."
          },
          {
            heuristicName: "Color Contrast & Readability",
            severity: "Critical",
            description: "Deep heavy blue text overlays dark green civic headers, causing immediate visual strain for visually impaired senior citizens.",
            recommendation: "Transition to a high-contrast federal-classic layout: pure dark indigo text on snowy off-white panels backed by clean forest-gold cues."
          }
        ]
      },
      styleGuide: {
        themeName: "Civic Harmony System",
        colorPalette: {
          primary: "#0f172a", // Slate Dark Marine
          secondary: "#1e293b", // Slate Grey
          background: "#f1f5f9", // Cool Grey Background
          surface: "#ffffff", // Pure White Panels
          accent: "#0284c7", // Sky Blue Accent
          textDark: "#0f172a", // Dark Slate Text
          textLight: "#f8fafc" // Light Mint Slate
        },
        typography: {
          headingFont: "Outfit",
          bodyFont: "Albert Sans / Inter",
          mainFontPairingDescription: "Statuesque Display headings with clean and dense sans body. Built specifically to establish authoritative, reliable, and highly accessible text scales."
        },
        gridStyle: "Structured Bento Columns",
        moodAdjectives: ["Authoritative", "Accessible", "Democratic", "Efficient"]
      },
      redesignedMockup: {
        hero: {
          badgeText: "OFFICIAL CIVIL PORTAL",
          title: "City services made accessible, visual, and simple",
          subtitle: "Pay taxes, renew driving permits, report public works hazards, and schedule community support without leaving your living room.",
          ctaText: "Launch Quick Permit",
          secondaryCtaText: "Find City Hotlines"
        },
        features: [
          {
            iconName: "Clock",
            title: "3-Minute Conversions",
            description: "All federal applications are redesigned strictly to task-oriented forms. Get in, click your renewal, and check out with receipt validation."
          },
          {
            iconName: "Shield",
            title: "Fully Encrypted Identity",
            description: "State-of-the-art secure single sign-on keeps your municipal records synced without entering personal documents twice."
          },
          {
            iconName: "Cpu",
            title: "Proactive Notifications",
            description: "Receive light text messages or email digests when parking schedules change or municipal utilities go under maintenance."
          }
        ],
        stats: [
          { number: "3 Mins", label: "Average application speed" },
          { number: "96%", label: "Citizen satisfaction rating" },
          { number: "100%", label: "ADA/WCAG accessibility metric" }
        ],
        ctaSection: {
          title: "Have a municipal permit expiring soon?",
          description: "Don't dread the long queues at the local council office. Renew your building permits and residential parking slots in under five clicks.",
          buttonText: "Access Digital Town Hall"
        }
      }
    }
  },
  saaS: {
    name: "Legacy Cluttered SaaS Landings",
    description: "A confusing business intelligence software landing page featuring heavy black background, neon yellow text, no clear visual hierarchy, and 8 competing CTAs.",
    response: {
      heuristicEvaluation: {
        usabilityScore: 41,
        overallSummary: "The SaaS page suffers from terminal 'Feature Stuffing'. It tries to explain 12 databases, 4 APIs, and 8 pricing columns on the homepage simultaneously. The user is greeted by an overwhelming amount of raw terminology with no friendly, human-scale value introduction.",
        issues: [
          {
            heuristicName: "Aesthetic and minimalist design",
            severity: "Critical",
            description: "Too much copy, 12 neon tables, and excessive floating widgets cause sensory overload. The user doesn't know where to look first.",
            recommendation: "Remove raw technical listings from the top-fold. Implement a crisp display hero focusing strictly on the ROI (e.g. '10x team efficiency') with single-column clean features."
          },
          {
            heuristicName: "User control and freedom",
            severity: "Medium",
            description: "Entering a pricing tier automatically triggers an unskippable full-screen phone call sales booking modal, locking the browser interface with no clear 'Close' button.",
            recommendation: "Add obvious 'Escape' buttons to modals, let users view pricing details transparently, and make demo booking completely friction-free."
          },
          {
            heuristicName: "Consistency and standards",
            severity: "Medium",
            description: "Different card boxes use inconsistent border radii, neon colored border glows, and inconsistent gradients, degrading the software's credibility.",
            recommendation: "Apply a uniform design system tokens block: consistent 12px rounded borders, refined thin grey divider lines, and premium monochromatic backings."
          }
        ]
      },
      styleGuide: {
        themeName: "Obsidian Core Tech",
        colorPalette: {
          primary: "#10b981", // Emerald Green
          secondary: "#059669", // Darker Emerald
          background: "#090d16", // Deep space dark blue-black
          surface: "#111827", // Charcoal grey surface
          accent: "#3b82f6", // Vibrant blue accent
          textDark: "#f9fafb", // White slate for dark body text
          textLight: "#9ca3af" // Light grey for supporting lines
        },
        typography: {
          headingFont: "JetBrains Mono / Space Grotesk",
          bodyFont: "Inter",
          mainFontPairingDescription: "Tech-forward pairing. Dynamic JetBrains Mono headings establish structural precision, backed by spacious Inter body letters for maximum readability."
        },
        gridStyle: "Bento Box Matrix Grid",
        moodAdjectives: ["High-speed", "Secure", "Precise", "Futuristic"]
      },
      redesignedMockup: {
        hero: {
          badgeText: "IMPACT DRIVEN METRICS",
          title: "Automate your infrastructure, drop visual friction",
          subtitle: "Connect your enterprise cloud database cluster, compile logs, and instantly produce human-readable charts in seconds inside a clean interactive single viewport.",
          ctaText: "Deploy Free Sandbox",
          secondaryCtaText: "Check Performance Specs"
        },
        features: [
          {
            iconName: "Zap",
            title: "Sub-Millisecond Queries",
            description: "No lagging interfaces. Every table, dashboard chart, and search index recalculates in real-time under a lightning-fast Rust core engine."
          },
          {
            iconName: "TrendingUp",
            title: "Intelligent Slicing",
            description: "Our machine models run automated heuristic pruning on duplicate logs, dropping storage waste by up to 74% automatically."
          },
          {
            iconName: "LayoutGrid",
            title: "Bento Visualizer",
            description: "A gorgeous, highly spaced interface that groups relevant logs into responsive modules instead of massive walls of unformatted terminal text."
          }
        ],
        stats: [
          { number: "0.2ms", label: "Query response delay" },
          { number: "74%", label: "Log volume contraction" },
          { number: "10x", label: "Reduction in alert noise" }
        ],
        ctaSection: {
          title: "Frustrated with complex, unreadable log terminals?",
          description: "Reclaim your team's visual peace of mind. Launch clean, structured, and informative telemetry channels in minutes under our Obsidian design standards.",
          buttonText: "Deploy Cluster Now"
        }
      }
    }
  }
};
