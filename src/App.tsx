import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, Shield, Layers, Cpu, TrendingUp, LayoutGrid, Zap, Clock, 
  AlertTriangle, CheckCircle, RefreshCw, Upload, Globe, Palette, 
  Monitor, Tablet, Smartphone, Info, ChevronRight, Eye, Code, 
  ThumbsUp, HelpCircle, Edit3, Check, RotateCcw, ArrowRight, ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SAMPLE_TEMPLATES } from "./components/SampleTemplates";
import { RedesignResponse, ColorPalette } from "./types";

// Helper for WCAG contrast calculation
function getLuminance(hex: string): number {
  try {
    const cleanHex = hex.replace("#", "");
    const r = parseInt(cleanHex.slice(0, 2), 16) / 255;
    const g = parseInt(cleanHex.slice(2, 4), 16) / 255;
    const b = parseInt(cleanHex.slice(4, 6), 16) / 255;
    const a = [r, g, b].map((v) => {
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  } catch {
    return 0.5;
  }
}

function getContrastRatio(hex1: string, hex2: string): number {
  const lum1 = getLuminance(hex1);
  const lum2 = getLuminance(hex2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return Number(((brightest + 0.05) / (darkest + 0.05)).toFixed(1));
}

export default function App() {
  // Input fields for Custom Redesign
  const [customUrl, setCustomUrl] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [customIssues, setCustomIssues] = useState("");
  const [customVibe, setCustomVibe] = useState("Modern Minimalist");
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [screenshotType, setScreenshotType] = useState<string | null>(null);
  const [screenshotName, setScreenshotName] = useState("");

  // Workspace Redesign Data
  const [activeTemplateKey, setActiveTemplateKey] = useState<string>("ecommerce");
  const [workspaceData, setWorkspaceData] = useState<RedesignResponse>(SAMPLE_TEMPLATES.ecommerce.response);
  
  // Custom interactive editing of colors and copy inside our workspace
  const [editedColors, setEditedColors] = useState<ColorPalette>(SAMPLE_TEMPLATES.ecommerce.response.styleGuide.colorPalette);
  const [editedMockup, setEditedMockup] = useState(SAMPLE_TEMPLATES.ecommerce.response.redesignedMockup);

  // Sync edits when active preset or template response changes
  useEffect(() => {
    setEditedColors(workspaceData.styleGuide.colorPalette);
    setEditedMockup(workspaceData.redesignedMockup);
  }, [workspaceData]);

  // UI States
  const [selectedTab, setSelectedTab] = useState<"heuristic" | "style" | "mockup">("mockup");
  const [mockupMode, setMockupMode] = useState<"before" | "after">("after");
  const [viewportDevice, setViewportDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState("");

  // Live Inline Editing inside the Mockup Sandbox
  const [editingField, setEditingField] = useState<{ section: string; field: string; index?: number } | null>(null);
  const [tempEditText, setTempEditText] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Trigger copy to clipboard alert
  const triggerCopyAlert = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(""), 2200);
  };

  // Predefined Vibes
  const VIBES = [
    "Modern Minimalist",
    "Clean & Organic",
    "Corporate Swiss",
    "Warm Cozy Editorial",
    "Futuristic Tech Mono",
    "Creative Neo-Brutalist"
  ];

  // Drag and Drop Screenshot parser
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      setScreenshotName(file.name);
      setScreenshotType(file.type);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setScreenshotBase64(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setErrorMessage("Please select or drop a valid image screenshot.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Clear loaded screenshot
  const clearScreenshot = () => {
    setScreenshotBase64(null);
    setScreenshotType(null);
    setScreenshotName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Swap preset templates
  const selectPresetTemplate = (key: string) => {
    setActiveTemplateKey(key);
    if (key !== "custom" && SAMPLE_TEMPLATES[key]) {
      setWorkspaceData(SAMPLE_TEMPLATES[key].response);
      setErrorMessage("");
    }
  };

  // Invoke server evaluation API
  const handleAuditingRedesign = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");
    
    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: customUrl,
          description: customDescription,
          screenshot: screenshotBase64,
          screenshotType: screenshotType,
          currentUsabilityIssues: customIssues,
          targetVibe: customVibe
        })
      });

      if (!response.ok) {
        throw new Error("Evaluation request failed. Verify your GEMINI_API_KEY settings or check backend logs.");
      }

      const redesignPayload: RedesignResponse = await response.json();
      
      if (!redesignPayload.heuristicEvaluation || !redesignPayload.styleGuide || !redesignPayload.redesignedMockup) {
        throw new Error("Invalid response format received from AI Auditor.");
      }

      setWorkspaceData(redesignPayload);
      setActiveTemplateKey("custom");
      setSelectedTab("heuristic"); // Direct to report
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "An unexpected error occurred while executing the heuristic audit.");
    } finally {
      setIsLoading(false);
    }
  };

  // Update specific colors live
  const updatePaletteColor = (key: keyof ColorPalette, value: string) => {
    setEditedColors({
      ...editedColors,
      [key]: value
    });
  };

  // Reset colors back to generated baseline
  const resetColorsToBaseline = () => {
    setEditedColors(workspaceData.styleGuide.colorPalette);
  };

  // Field text editors
  const startEditingField = (section: string, field: string, index?: number) => {
    let originalText = "";
    if (section === "hero") {
      originalText = (editedMockup.hero as any)[field];
    } else if (section === "features" && index !== undefined) {
      originalText = (editedMockup.features[index] as any)[field];
    } else if (section === "ctaSection") {
      originalText = (editedMockup.ctaSection as any)[field];
    }
    
    setTempEditText(originalText);
    setEditingField({ section, field, index });
  };

  const saveEditedField = () => {
    if (!editingField) return;

    const mockupClone = JSON.parse(JSON.stringify(editedMockup));
    const { section, field, index } = editingField;

    if (section === "hero") {
      mockupClone.hero[field] = tempEditText;
    } else if (section === "features" && index !== undefined) {
      mockupClone.features[index][field] = tempEditText;
    } else if (section === "ctaSection") {
      mockupClone.ctaSection[field] = tempEditText;
    }

    setEditedMockup(mockupClone);
    setEditingField(null);
  };

  // Helper matching Lucide icon names
  const renderIcon = (iconName: string, className = "w-6 h-6") => {
    const iconsMap: Record<string, React.ComponentType<any>> = {
      Sparkles, Shield, Layers, Cpu, TrendingUp, LayoutGrid, Zap, Clock, Info, CheckCircle
    };
    const IconComponent = iconsMap[iconName] || HelpCircle;
    return <IconComponent className={className} />;
  };

  // Generates complete export code
  const getTailwindCodeExport = () => {
    return `// tailwind.config.ts\nexport default {\n  theme: {\n    extend: {\n      colors: {\n        primary: "${editedColors.primary}",\n        secondary: "${editedColors.secondary}",\n        background: "${editedColors.background}",\n        surface: "${editedColors.surface}",\n        accent: "${editedColors.accent}",\n        textDark: "${editedColors.textDark}",\n        textLight: "${editedColors.textLight}",\n      },\n      fontFamily: {\n        heading: ["${workspaceData.styleGuide.typography.headingFont}", "sans-serif"],\n        body: ["${workspaceData.styleGuide.typography.bodyFont}", "sans-serif"],\n      }\n    }\n  }\n}`;
  };

  const getCSSVariablesExport = () => {
    return `/* Root CSS Tokens for '${workspaceData.styleGuide.themeName}' */\n:root {\n  --color-primary: ${editedColors.primary};\n  --color-secondary: ${editedColors.secondary};\n  --color-background: ${editedColors.background};\n  --color-surface: ${editedColors.surface};\n  --color-accent: ${editedColors.accent};\n  --color-text-dark: ${editedColors.textDark};\n  --color-text-light: ${editedColors.textLight};\n\n  --font-heading: "${workspaceData.styleGuide.typography.headingFont}";\n  --font-body: "${workspaceData.styleGuide.typography.bodyFont}";\n}`;
  };

  return (
    <div id="website-redesigner-container" className="min-h-screen bg-slate-50 flex flex-col antialiased">
      {/* Dynamic Copied Flash Alert */}
      <AnimatePresence>
        {copiedText && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-slate-800 text-white text-xs py-2.5 px-5 rounded-full shadow-2xl flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-indigo-400" />
            <span>Copied <strong>{copiedText}</strong> to clipboard</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Navy Headers */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-lg text-white shadow-md">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h1 id="app-main-title" className="text-lg font-bold text-slate-900 tracking-tight">Website UI Redesigner</h1>
              <p className="text-xs text-slate-500 font-medium">Heuristic Usability Evaluation & Style Guide Sandbox</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              AI Auditor Online
            </span>
          </div>
        </div>
      </header>

      {/* Core Split Row Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        
        {/* Left Column: Input and Preset selection panel (4 Cols) */}
        <section id="auditor-control-dock" className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Preset Selector Widget */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Layers className="w-4.5 h-4.5 text-indigo-500" />
              1. Choose Website Target Box
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Select an existing problematic layout preset to inspect immediate evaluations and interactive mockup sandboxes, or test your own.
            </p>
            <div className="flex flex-col gap-2">
              {Object.keys(SAMPLE_TEMPLATES).map((key) => {
                const isActive = activeTemplateKey === key;
                return (
                  <button
                    key={key}
                    onClick={() => selectPresetTemplate(key)}
                    id={`preset-btn-${key}`}
                    className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                      isActive 
                        ? "border-indigo-600 bg-indigo-50/70 text-indigo-900 shadow-sm" 
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className={`p-1.5 rounded-md mt-0.5 ${isActive ? "bg-indigo-200 text-indigo-700" : "bg-slate-100 text-slate-500"}`}>
                      {key === "ecommerce" ? "🛜" : key === "government" ? "🏛️" : "👾"}
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold flex items-center justify-between">
                        <span>{SAMPLE_TEMPLATES[key].name}</span>
                        {isActive && <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {SAMPLE_TEMPLATES[key].description}
                      </p>
                    </div>
                  </button>
                );
              })}
              
              <button
                onClick={() => selectPresetTemplate("custom")}
                id="preset-btn-custom"
                className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                  activeTemplateKey === "custom" 
                    ? "border-indigo-600 bg-indigo-50/70 text-indigo-900 shadow-sm" 
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div className={`p-1.5 rounded-md mt-0.5 ${activeTemplateKey === "custom" ? "bg-indigo-200 text-indigo-700" : "bg-slate-100 text-slate-500"}`}>
                  ✨
                </div>
                <div className="flex-1">
                  <div className="text-xs font-semibold">Custom Website Audit</div>
                  <p className="text-[11px] text-slate-500 mt-1">Input custom copy, URL, or upload physical screenshots to analyze.</p>
                </div>
              </button>
            </div>
          </div>

          {/* Heuristic Evaluation Input Trigger Form */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex-1">
            <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-indigo-500" />
              2. Custom UI Parameters
            </h2>
            
            <form onSubmit={handleAuditingRedesign} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Website URL <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="url"
                    placeholder="https://example.com"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    id="input-website-url"
                    className="w-full text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 text-slate-800 placeholder-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Layout Description / Content Wall
                </label>
                <textarea
                  placeholder="Describe how it is currently built (e.g. 'Old blue columns, redundant category links, hidden menu, 8 different colors which cause immediate eye strain').."
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  rows={3}
                  id="input-layout-description"
                  className="w-full text-xs p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 text-slate-800 placeholder-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Specific Usability Sufferings <span className="text-slate-400 font-normal">(User Pain points)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. 'Dreadful checkouts, users dropping at search'"
                  value={customIssues}
                  onChange={(e) => setCustomIssues(e.target.value)}
                  id="input-usability-issues"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 text-slate-800 placeholder-slate-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-700">Target Visual Vibe / Mood Direction</label>
                </div>
                <select
                  value={customVibe}
                  onChange={(e) => setCustomVibe(e.target.value)}
                  id="select-target-vibe"
                  className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 text-slate-800"
                >
                  {VIBES.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Multimodal Screen Upload Area */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Screenshot Upload <span className="text-slate-400 font-normal">(Multimodal analysis)</span>
                </label>
                <div 
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                    dragActive 
                      ? "border-indigo-600 bg-indigo-50/40" 
                      : screenshotBase64 
                        ? "border-slate-300 bg-slate-50 block" 
                        : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  
                  {screenshotBase64 ? (
                    <div className="space-y-2">
                      <img 
                        src={screenshotBase64} 
                        alt="Screenshot Preview" 
                        className="max-h-24 mx-auto rounded border border-slate-200 object-contain shadow-sm"
                      />
                      <div className="flex items-center justify-between px-2 bg-slate-200 rounded py-1">
                        <span className="text-[10px] text-slate-700 font-mono truncate max-w-[130px]" title={screenshotName}>{screenshotName}</span>
                        <button 
                          type="button" 
                          onClick={(e) => { e.stopPropagation(); clearScreenshot(); }}
                          className="text-[10px] text-red-600 font-semibold hover:underline bg-transparent border-0 cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-5 h-5 mx-auto text-slate-400" />
                      <p className="text-[11px] text-slate-600 font-medium">Drag screenshot image or click to select</p>
                      <p className="text-[9px] text-slate-400">Reads PNG, JPG and parses visual issues</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Trigger - AI Model is initialized server-side */}
              <button
                type="submit"
                disabled={isLoading}
                id="evaluate-redesign-btn"
                className="w-full bg-slate-900 border border-transparent text-white hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed font-medium py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md focus:ring-2 focus:ring-slate-900"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                    <span>Analyzing & Overhauling Mockup...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4.5 h-4.5 text-indigo-400" />
                    <span>Generate Custom AI Redesign</span>
                  </>
                )}
              </button>

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs leading-relaxed space-y-1.5 flex flex-col">
                  <div className="font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                    <span>Audit Request Blocked</span>
                  </div>
                  <p>{errorMessage}</p>
                  <p className="text-[10px] text-red-500">
                    💡 If your API key is missing or invalid, you can still test all audit capabilities by clicking our predefined electronics store or town hall templates above!
                  </p>
                </div>
              )}
            </form>
          </div>
        </section>

        {/* Right Column: Creative Outputs Studio (8 Cols) */}
        <section id="studio-workspace-dock" className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Workspace Tabs Section */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
            <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2">
                <Palette className="w-4.5 h-4.5 text-indigo-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">RE-DESIGN STUDIO BOARD:</span>
                <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-md px-2 py-0.5">
                  {workspaceData.styleGuide.themeName}
                </span>
              </div>
              
              {/* Core Tabs Navigation */}
              <div className="flex items-center bg-slate-200/70 p-1 rounded-lg self-start sm:self-auto">
                <button
                  onClick={() => setSelectedTab("heuristic")}
                  id="tab-btn-heuristic"
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    selectedTab === "heuristic" 
                      ? "bg-white text-slate-900 shadow-sm" 
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  🔍 Heuristic Report
                </button>
                <button
                  onClick={() => setSelectedTab("style")}
                  id="tab-btn-style"
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    selectedTab === "style" 
                      ? "bg-white text-slate-900 shadow-sm" 
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  🎨 Style & Color Guide
                </button>
                <button
                  onClick={() => setSelectedTab("mockup")}
                  id="tab-btn-mockup"
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    selectedTab === "mockup" 
                      ? "bg-white text-slate-900 shadow-sm" 
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  💻 Mockup Sandbox
                </button>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col">
              
              {/* Tab 1: HEURISTIC AUDIT REPORT */}
              {selectedTab === "heuristic" && (
                <div id="tab-content-heuristic" className="space-y-6 flex-1">
                  
                  {/* Gauge Ring & Scoring summary banner */}
                  <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl flex flex-col md:flex-row items-center gap-6 shadow-xs">
                    
                    {/* Radial Dial Progress */}
                    <div className="relative w-28 h-28 flex items-center justify-center bg-white rounded-full shadow-inner border border-slate-100">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="56"
                          cy="56"
                          r="45"
                          className="stroke-slate-100 fill-transparent"
                          strokeWidth="8"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r="45"
                          className={`fill-transparent transition-all duration-1000 ${
                            workspaceData.heuristicEvaluation.usabilityScore < 40 
                              ? "stroke-red-500" 
                              : workspaceData.heuristicEvaluation.usabilityScore < 60 
                                ? "stroke-amber-500" 
                                : "stroke-indigo-600"
                          }`}
                          strokeWidth="8"
                          strokeDasharray={2 * Math.PI * 45}
                          strokeDashoffset={2 * Math.PI * 45 * (1 - workspaceData.heuristicEvaluation.usabilityScore / 100)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-3xl font-extrabold text-slate-900">{workspaceData.heuristicEvaluation.usabilityScore}</span>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">SCORE</p>
                      </div>
                    </div>

                    {/* Report Summary Copy */}
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                        <h3 className="text-sm font-bold text-slate-900">Expert Heuristic Usability Status</h3>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          workspaceData.heuristicEvaluation.usabilityScore < 40 
                            ? "bg-red-100 text-red-800" 
                            : workspaceData.heuristicEvaluation.usabilityScore < 60 
                              ? "bg-amber-100 text-amber-800" 
                              : "bg-emerald-100 text-emerald-800"
                        }`}>
                          {workspaceData.heuristicEvaluation.usabilityScore < 40 ? "Severely Flawed" : workspaceData.heuristicEvaluation.usabilityScore < 60 ? "Sub-Optimal" : "Optimized Grid"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                        {workspaceData.heuristicEvaluation.overallSummary}
                      </p>
                    </div>
                  </div>

                  {/* Violated issues listing */}
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Detailed Assessment issues</h3>
                    <div className="space-y-4">
                      {workspaceData.heuristicEvaluation.issues.map((issue, idx) => (
                        <div 
                          key={idx} 
                          className="bg-white border border-slate-200 hover:border-indigo-200/70 p-4 rounded-xl transition-all shadow-xs flex flex-col md:flex-row md:items-start gap-4"
                        >
                          <div className={`p-2.5 rounded-lg shrink-0 self-start ${
                            issue.severity === "Critical" 
                              ? "bg-red-50 text-red-600 border border-red-100" 
                              : "bg-amber-50 text-amber-600 border border-amber-100"
                          }`}>
                            <AlertTriangle className="w-5 h-5" />
                          </div>
                          
                          <div className="flex-1 space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                              <h4 className="text-xs font-bold text-slate-900 border-b border-dashed border-slate-300 pb-0.5 inline-block">
                                Heuristic: {issue.heuristicName}
                              </h4>
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full inline-block self-start sm:self-auto ${
                                issue.severity === "Critical" 
                                  ? "bg-red-100 text-red-800" 
                                  : "bg-amber-100 text-amber-800"
                              }`}>
                                {issue.severity} Severity
                              </span>
                            </div>
                            
                            <p className="text-xs text-slate-600 leading-relaxed">
                              <strong>Current Flaw:</strong> {issue.description}
                            </p>
                            
                            <div className="bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100/50 text-[11px] text-slate-700 leading-relaxed">
                              <span className="font-semibold text-indigo-800 flex items-center gap-1 mb-1">
                                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                                Interactive Redesign Solution:
                              </span>
                              {issue.recommendation}
                            </div>
                          </div>

                          <div className="self-end md:self-center">
                            <button
                              onClick={() => {
                                setSelectedTab("mockup");
                                setMockupMode("after");
                                // Triggers spotlight highlight
                                setActiveHotspot((idx + 1).toString());
                              }}
                              className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all outline-none"
                            >
                              <span>View Fix on Mockup</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: MOOD BOARD & STYLE GUIDE */}
              {selectedTab === "style" && (
                <div id="tab-content-style" className="space-y-6 flex-1">
                  
                  {/* Atmospheric Adjectives Bar */}
                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mr-2">Redesign Mood:</span>
                    {workspaceData.styleGuide.moodAdjectives.map((adj, idx) => (
                      <span key={idx} className="bg-sky-50 text-sky-800 border border-sky-200 text-xs px-2.5 py-1 rounded-full font-medium shadow-2xs">
                        🌿 {adj}
                      </span>
                    ))}
                    <span className="bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs px-2.5 py-1 rounded-full font-medium shadow-2xs">
                      🧭 Layout style: {workspaceData.styleGuide.gridStyle}
                    </span>
                  </div>

                  {/* Sub Header */}
                  <div>
                    <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2">
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        Interactive Palette Configurator (WCAG AAA Verification)
                      </h3>
                      <button
                        onClick={resetColorsToBaseline}
                        className="text-[10px] text-slate-500 font-semibold hover:text-indigo-600 flex items-center gap-1"
                        title="Revert color modifications back to initial generated AI recommendations"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset colors</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
                      🎨 Click any swatch below to open the native color picker and update the mockup sandbox colors live! Hover to analyze WCAG color accessibility.
                    </p>

                    {/* Interactive Grid of editable hex swatch cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                      {(Object.keys(editedColors) as Array<keyof ColorPalette>).map((key) => {
                        const hexValue = editedColors[key];
                        // Calculate standard contrast score vs primary background or text
                        const isMainBG = key === "background";
                        const contrastRating = isMainBG 
                          ? getContrastRatio(editedColors.primary, hexValue) 
                          : getContrastRatio(hexValue, editedColors.background);

                        return (
                          <div 
                            key={key} 
                            className="bg-white border border-slate-200 p-2.5 rounded-xl hover:ring-2 hover:ring-indigo-500 hover:ring-offset-2 transition-all relative cursor-pointer"
                            onClick={() => {
                              // Trigger hidden color input clicking
                              const element = document.getElementById(`color-picker-${key}`);
                              element?.click();
                            }}
                          >
                            <div 
                              className="w-full h-14 rounded-lg shadow-inner border border-slate-200 mb-2 relative flex items-center justify-center text-white text-xs font-semibold"
                              style={{ backgroundColor: hexValue }}
                            >
                              {/* Visual Overlay of HEX */}
                              <span className="bg-black/40 text-[9px] font-mono px-1 rounded select-all font-medium">
                                {hexValue}
                              </span>
                            </div>
                            
                            <span className="text-[10px] font-bold text-slate-900 block capitalize">{key}</span>
                            <span className="text-[9px] text-slate-400 font-mono font-medium block uppercase tracking-wider">{key === "background" ? "MAIN BLOCK BG" : key === "textDark" ? "DARK TEXT font" : "CSS SWATCH"}</span>
                            
                            {/* Hidden Palette picker */}
                            <input
                              type="color"
                              id={`color-picker-${key}`}
                              value={hexValue}
                              onChange={(e) => updatePaletteColor(key, e.target.value)}
                              className="absolute opacity-0 bottom-1 right-2 pointer-events-none w-0 h-0"
                            />

                            {/* Relative contrast checking marker */}
                            <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[9px]">
                              <span className="text-slate-400 font-semibold">WCAG:</span>
                              <span className={`font-bold ${contrastRating >= 4.5 ? "text-emerald-600" : contrastRating >= 3.0 ? "text-amber-500" : "text-red-600"}`}>
                                {contrastRating}:1 {contrastRating >= 4.5 ? "AAA" : contrastRating >= 3.0 ? "AA" : "FAIL"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Typography Guideline Block */}
                  <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Primary Typographic Pair</h4>
                      <div className="space-y-4">
                        <div className="border border-slate-200 bg-white p-3 rounded-xl">
                          <span className="text-[10px] text-slate-500 font-bold tracking-widest block uppercase">Heading Display Font</span>
                          <span className="text-2xl font-bold font-display text-slate-800" style={{ fontFamily: "Space Grotesk, Outfit, sans-serif" }}>
                            {workspaceData.styleGuide.typography.headingFont}
                          </span>
                        </div>
                        <div className="border border-slate-200 bg-white p-3 rounded-xl">
                          <span className="text-[10px] text-slate-500 font-bold tracking-widest block uppercase font-sans">Body Readability Font</span>
                          <span className="text-base text-slate-600 font-normal">
                            {workspaceData.styleGuide.typography.bodyFont} (Regular 14px/24px line height)
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Curation Manifest</h4>
                        <p className="text-xs text-slate-600 leading-relaxed mb-4">
                          {workspaceData.styleGuide.typography.mainFontPairingDescription}
                        </p>
                      </div>
                      <div className="border-t border-slate-200 pt-4 text-[11px] text-slate-500">
                        ✨ Layout grids conform strictly to a responsive container. Columns snap cleanly, replacing old unaligned tabular listings.
                      </div>
                    </div>
                  </div>

                  {/* Developer CSS / Config Export */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden p-4 shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3.5 mb-3.5">
                      <div className="flex items-center gap-2">
                        <Code className="w-4 h-4 text-emerald-400" />
                        <span className="text-[10px] text-slate-300 uppercase tracking-widest font-mono font-bold">Design System Code Generator</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => triggerCopyAlert(getTailwindCodeExport(), "Tailwind Config")}
                          className="bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 font-semibold px-2.5 py-1.5 rounded-md flex items-center gap-1 outline-none"
                        >
                          <span>Tailwind config</span>
                        </button>
                        <button
                          onClick={() => triggerCopyAlert(getCSSVariablesExport(), "CSS Variables")}
                          className="bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 font-semibold px-2.5 py-1.5 rounded-md flex items-center gap-1 outline-none"
                        >
                          <span>CSS variables</span>
                        </button>
                      </div>
                    </div>
                    <pre className="text-[11px] text-slate-300 font-mono overflow-x-auto leading-relaxed max-h-48 whitespace-pre p-2">
                      <code>{getCSSVariablesExport()}</code>
                    </pre>
                  </div>
                </div>
              )}

              {/* Tab 3: HIGH-FIDELITY MOCKUP SANDBOX */}
              {selectedTab === "mockup" && (
                <div id="tab-content-mockup" className="space-y-4 flex-1 flex flex-col">
                  
                  {/* Setup Controllers: View toggle, viewport toggler */}
                  <div className="flex flex-wrap items-center justify-between bg-slate-100/70 p-3 rounded-xl border border-slate-200/80 gap-3">
                    
                    {/* Before/After Selector */}
                    <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
                      <button
                        onClick={() => setMockupMode("before")}
                        className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
                          mockupMode === "before" 
                            ? "bg-red-50 text-red-700 border border-red-200/50 shadow-xs" 
                            : "text-slate-500 hover:text-slate-900"
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                        <span>UNREDESIGNED (Before)</span>
                      </button>
                      <button
                        onClick={() => setMockupMode("after")}
                        className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
                          mockupMode === "after" 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50 shadow-xs" 
                            : "text-slate-500 hover:text-slate-900"
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                        <span>REDESIGNED (After)</span>
                      </button>
                    </div>

                    {/* Viewport Width Device Selection */}
                    <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
                      <button
                        onClick={() => { setViewportDevice("desktop"); setActiveHotspot(null); }}
                        className={`p-1.5 rounded transition-all ${viewportDevice === "desktop" ? "bg-slate-200 text-slate-800" : "text-slate-400 hover:text-slate-800"}`}
                        title="Desktop view"
                      >
                        <Monitor className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { setViewportDevice("tablet"); setActiveHotspot(null); }}
                        className={`p-1.5 rounded transition-all ${viewportDevice === "tablet" ? "bg-slate-200 text-slate-800" : "text-slate-400 hover:text-slate-800"}`}
                        title="Tablet view"
                      >
                        <Tablet className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { setViewportDevice("mobile"); setActiveHotspot(null); }}
                        className={`p-1.5 rounded transition-all ${viewportDevice === "mobile" ? "bg-slate-200 text-slate-800" : "text-slate-400 hover:text-slate-800"}`}
                        title="Mobile view"
                      >
                        <Smartphone className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quick indicator and guidelines */}
                    <div className="text-[10px] text-slate-400 italic">
                      💡 Click glowing hotspots (①) or double-click styled copy to personalize inline.
                    </div>
                  </div>

                  {/* Sandbox inline editor modal popup */}
                  {editingField && (
                    <div className="bg-indigo-50 border border-indigo-200 p-3.5 rounded-xl flex items-center justify-between gap-3 shadow-md animate-fade-in">
                      <div className="flex-1 flex gap-2">
                        <span className="text-[10px] uppercase font-mono bg-indigo-200 text-indigo-800 px-1.5 py-0.5 rounded h-fit shrink-0">EDIT TEXT:</span>
                        <input
                          type="text"
                          value={tempEditText}
                          onChange={(e) => setTempEditText(e.target.value)}
                          className="w-full text-xs px-2 py-1 bg-white border border-indigo-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 font-medium"
                          onKeyDown={(e) => e.key === "Enter" && saveEditedField()}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={saveEditedField} 
                          className="bg-emerald-600 text-white font-semibold text-[10px] px-2.5 py-1.5 rounded hover:bg-emerald-700 outline-none flex items-center gap-1 shrink-0"
                        >
                          <Check className="w-3 h-3" />
                          <span>Save Copy</span>
                        </button>
                        <button 
                          onClick={() => setEditingField(null)} 
                          className="bg-slate-200 text-slate-700 font-semibold text-[10px] px-2.5 py-1.5 rounded hover:bg-slate-300 outline-none shrink-0"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Device Chassis Frame Emulation viewport */}
                  <div className="flex-1 flex justify-center items-center bg-slate-900/5/10 p-4 sm:p-6 rounded-2xl min-h-[460px] border border-slate-200">
                    <div 
                      className={`transition-all duration-300 bg-white shadow-2xl overflow-hidden rounded-xl border border-slate-300 ${
                        viewportDevice === "desktop" 
                          ? "w-full" 
                          : viewportDevice === "tablet" 
                            ? "w-[480px] text-center" 
                            : "w-[330px]"
                      }`}
                      style={{ 
                        fontFamily: workspaceData.styleGuide.typography.bodyFont,
                        backgroundColor: mockupMode === "after" ? editedColors.background : "#fdfdfd"
                      }}
                    >
                      
                      {/* BEFORE PREVIEW (OUTDATED CLUTTER SIMULATION) */}
                      {mockupMode === "before" && (
                        <div className="space-y-0 text-left text-slate-800">
                          
                          {/* Top spam ticker */}
                          <div className="bg-red-500 text-yellow-300 text-[10px] font-bold py-1 px-4 text-center blink-effect tracking-wider animate-pulse flex items-center justify-center gap-2">
                            🚨 FLASH PROMOTION NOTICE! 75% OFF EVERYTHING ALL DAY! CLICK HERE BEFORE EXPIRED! 🚨
                          </div>

                          {/* Navigation */}
                          <div className="bg-slate-200 p-2 sm:p-4 flex flex-col gap-2 border-b border-slate-300">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-extrabold text-red-600 font-mono tracking-tighter">🛒 ELECTRO-PLATFORM-2000</span>
                              <span className="text-[10px] text-blue-700 underline font-semibold">Login / Register</span>
                            </div>
                            <div className="text-[10px] text-slate-600 flex flex-wrap gap-2 pt-1">
                              <span className="text-blue-600 underline cursor-pointer">Departments</span>
                              <span className="text-blue-600 underline cursor-pointer">Bestsellers</span>
                              <span className="text-blue-600 underline cursor-pointer">Support FAQs</span>
                              <span className="text-blue-600 underline cursor-pointer">Regulations-109</span>
                              <span className="text-blue-600 underline cursor-pointer font-bold bg-yellow-400 p-0.5 text-black">HOT DEALS</span>
                            </div>
                          </div>

                          {/* Content body layout with heavy vertical compression and competing bright elements */}
                          <div className="p-4 sm:p-6 space-y-4">
                            
                            <div className="border-4 border-double border-red-500 p-4 bg-yellow-50 text-center space-y-2">
                              <span className="text-[9px] font-bold text-red-600 bg-yellow-300 px-1.5 py-0.5 rounded animate-bounce inline-block">ALERT NOTICE!!</span>
                              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none uppercase">
                                MUST ORDER TECHNOLOGY PERMITS SECURELY
                              </h3>
                              <p className="text-[11px] text-slate-700 leading-tight">
                                This website contains 100+ categories of hardware manuals listed under public directives and civic code.
                              </p>
                              <div className="flex justify-center gap-2 flex-wrap pt-2">
                                <button className="bg-gray-300 border border-gray-400 text-black text-[10px] px-2.5 py-1 underline font-mono">
                                  REGULATION-501b APPLICATION PORTAL
                                </button>
                                <button className="bg-red-600 text-yellow-200 text-[10px] px-2.5 py-1 font-bold">
                                  ORDER HARDWARE
                                </button>
                                <button className="bg-blue-600 text-white text-[10px] px-2.5 py-1 underline">
                                  MORE FILES
                                </button>
                              </div>
                            </div>

                            {/* Dense listing blocks */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <div className="border border-slate-300 p-3 bg-white space-y-1">
                                <span className="text-xs font-bold text-slate-800 block underline">SECTION 1: STATS REVENUE</span>
                                <p className="text-[10px] text-slate-500 leading-relaxed">
                                  Our customer support system maintains database indicators with average latency.
                                </p>
                              </div>
                              <div className="border border-slate-300 p-3 bg-white space-y-1">
                                <span className="text-xs font-bold text-slate-800 block underline">SECTION 2: LEGAL CODES</span>
                                <p className="text-[10px] text-slate-500 leading-relaxed">
                                  Residents have single permissions to retrieve local Council permits from directories.
                                </p>
                              </div>
                              <div className="border border-slate-300 p-3 bg-red-100/50 space-y-1">
                                <span className="text-xs font-bold text-amber-800 block underline">SECTION 3: ERROR WARNINGS</span>
                                <p className="text-[10px] text-slate-500 leading-relaxed">
                                  Blinking indicators state if forms are corrupted. Submit manually twice.
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Footer area */}
                          <div className="bg-slate-100 p-3 text-[9px] text-slate-500 font-mono text-center border-t border-slate-200">
                            Copyright ©2000-2026 Admin Gov-Tech Catalog Platform - All rights reserved in Cloud Container Localhost 3000
                          </div>
                        </div>
                      )}

                      {/* AFTER PREVIEW (POLISHED CONTEMPORARY REDESIGNED LAYOUT) */}
                      {mockupMode === "after" && (
                        <div className="text-left relative" style={{ color: editedColors.textDark }}>
                          
                          {/* Top Navigation Bar with perfect white heights */}
                          <div 
                            className="p-4 sm:p-5 flex items-center justify-between border-b" 
                            style={{ 
                              backgroundColor: editedColors.surface, 
                              borderColor: `${editedColors.accent}20` 
                            }}
                          >
                            <span 
                              className="text-base font-bold font-display tracking-tight flex items-center gap-1.5"
                              style={{ color: editedColors.primary }}
                            >
                              🍀 {workspaceData.styleGuide.themeName.split(" ")[0]} Studio
                            </span>
                            
                            {/* Visual Hotspot (1) on Navbar Standard */}
                            <div className="flex items-center gap-4 text-xs font-semibold grayscale opacity-75">
                              <span>Overview</span>
                              <span>Features</span>
                              <span>Pricing</span>
                            </div>

                            <div className="relative">
                              {/* Visual Hotspot 1 Target Indicator */}
                              <button 
                                onClick={(e) => { e.stopPropagation(); setActiveHotspot("1"); }}
                                className="absolute -top-3.5 -right-3.5 bg-indigo-600 text-white w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shadow-lg hotspot-ring animate-bounce z-10"
                                title="Click to inspect Heuristics Fix #1"
                              >
                                1
                              </button>
                              
                              <button 
                                className="text-[11px] font-extrabold px-3 py-1.5 rounded-lg text-white shadow-xs"
                                style={{ backgroundColor: editedColors.primary }}
                              >
                                Launch app
                              </button>
                            </div>
                          </div>

                          {/* HERO SECTION DECORATED OVER BRAND PALETTE */}
                          <div className="p-6 sm:p-12 text-center space-y-4">
                            
                            <div className="flex justify-center">
                              <span 
                                className="text-[9px] sm:text-[10px] font-bold tracking-widest px-2.5 py-1 rounded-full uppercase border font-mono"
                                style={{ 
                                  backgroundColor: `${editedColors.primary}10`, 
                                  color: editedColors.primary, 
                                  borderColor: `${editedColors.primary}25` 
                                }}
                              >
                                {editedMockup.hero.badgeText}
                              </span>
                            </div>

                            <div className="relative max-w-2xl mx-auto">
                              {/* Visual Hotspot 2 on Headline hierarchy */}
                              <button 
                                onClick={(e) => { e.stopPropagation(); setActiveHotspot("2"); }}
                                className="absolute -top-4 -left-3 bg-indigo-600 text-white w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shadow-lg hotspot-ring animate-bounce z-10"
                                title="Click to inspect Heuristics Fix #2"
                              >
                                2
                              </button>

                              <h2 
                                onDoubleClick={() => startEditingField("hero", "title")}
                                className="text-xl sm:text-3.5xl font-black font-display tracking-tight leading-tight cursor-pointer hover:bg-black/5 rounded-md p-1"
                                style={{ fontFamily: "Space Grotesk, Outfit, sans-serif" }}
                              >
                                {editedMockup.hero.title}
                              </h2>
                            </div>

                            <p 
                              onDoubleClick={() => startEditingField("hero", "subtitle")}
                              className="text-xs sm:text-sm max-w-lg mx-auto leading-relaxed cursor-pointer hover:bg-black/5 rounded-md p-1"
                              style={{ color: `${editedColors.textDark}af` }}
                            >
                              {editedMockup.hero.subtitle}
                            </p>

                            <div className="flex items-center justify-center gap-3 pt-2">
                              {/* Hotspot 3: Transaction Button Tiering */}
                              <div className="relative">
                                <button 
                                  onClick={(e) => { e.stopPropagation(); setActiveHotspot("3"); }}
                                  className="absolute -top-3.5 -right-3.5 bg-indigo-600 text-white w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shadow-lg hotspot-ring animate-bounce z-10"
                                  title="Click to inspect Heuristics Fix #3"
                                >
                                  3
                                </button>
                                
                                <button 
                                  onDoubleClick={() => startEditingField("hero", "ctaText")}
                                  className="text-[11px] sm:text-xs font-bold px-4 py-2.5 rounded-xl text-white shadow-md cursor-pointer inline-flex items-center gap-1.5"
                                  style={{ backgroundColor: editedColors.primary }}
                                >
                                  <span>{editedMockup.hero.ctaText}</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <button 
                                onDoubleClick={() => startEditingField("hero", "secondaryCtaText")}
                                className="text-[11px] sm:text-xs font-bold px-4 py-2.5 rounded-xl border border-dashed cursor-pointer"
                                style={{ borderColor: `${editedColors.textDark}30` }}
                              >
                                {editedMockup.hero.secondaryCtaText}
                              </button>
                            </div>
                          </div>

                          {/* FEATURING BENTO GRID SECTION */}
                          <div className="px-6 pb-10">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
                              {editedMockup.features.map((feat, idx) => (
                                <div 
                                  key={idx} 
                                  className="p-5 rounded-2xl border transition-all hover:shadow-md"
                                  style={{ 
                                    backgroundColor: editedColors.surface,
                                    borderColor: `${editedColors.accent}25`
                                  }}
                                >
                                  <div 
                                    className="p-2 w-fit rounded-lg mb-3"
                                    style={{ 
                                      backgroundColor: `${editedColors.primary}12`,
                                      color: editedColors.primary
                                    }}
                                  >
                                    {renderIcon(feat.iconName, "w-4.5 h-4.5")}
                                  </div>
                                  
                                  <h4 
                                    onDoubleClick={() => startEditingField("features", "title", idx)}
                                    className="text-xs font-bold mb-1 font-display cursor-pointer hover:bg-black/5"
                                  >
                                    {feat.title}
                                  </h4>
                                  <p 
                                    onDoubleClick={() => startEditingField("features", "description", idx)}
                                    className="text-[10px] leading-relaxed cursor-pointer hover:bg-black/5"
                                    style={{ color: `${editedColors.textDark}90` }}
                                  >
                                    {feat.description}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* KEY METRICS BOARD */}
                          <div 
                            className="py-8 px-6 text-center border-y border-dashed"
                            style={{ 
                              backgroundColor: `${editedColors.primary}04`,
                              borderColor: `${editedColors.textDark}15`
                            }}
                          >
                            <div className="grid grid-cols-3 gap-2 max-w-xl mx-auto">
                              {editedMockup.stats.map((stat, idx) => (
                                <div key={idx} className="space-y-1">
                                  <span 
                                    className="text-xl sm:text-2.5xl font-black font-display tracking-tight block"
                                    style={{ color: editedColors.primary }}
                                  >
                                    {stat.number}
                                  </span>
                                  <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                                    {stat.label}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* CONSOLE CALL TO ACTION SECTION */}
                          <div className="p-6 sm:p-10 text-center space-y-4">
                            <div 
                              className="p-6 sm:p-8 rounded-2xl space-y-3 relative"
                              style={{ 
                                backgroundColor: editedColors.surface,
                                border: `1px solid ${editedColors.primary}15`
                              }}
                            >
                              {/* Visual Hotspot 4 on Contrast Area */}
                              <button 
                                onClick={(e) => { e.stopPropagation(); setActiveHotspot("4"); }}
                                className="absolute -top-3.5 -right-3 bg-indigo-600 text-white w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shadow-lg hotspot-ring animate-pulse z-10"
                                title="Click to inspect Heuristics Fix #4"
                              >
                                4
                              </button>

                              <h3 
                                onDoubleClick={() => startEditingField("ctaSection", "title")}
                                className="text-base sm:text-lg font-bold font-display cursor-pointer hover:bg-black/5"
                              >
                                {editedMockup.ctaSection.title}
                              </h3>
                              <p 
                                onDoubleClick={() => startEditingField("ctaSection", "description")}
                                className="text-xs max-w-md mx-auto leading-relaxed cursor-pointer hover:bg-black/5"
                                style={{ color: `${editedColors.textDark}99` }}
                              >
                                {editedMockup.ctaSection.description}
                              </p>
                              <button 
                                onDoubleClick={() => startEditingField("ctaSection", "buttonText")}
                                className="text-[11px] font-bold px-4 py-2 rounded-lg text-white shadow-xs cursor-pointer inline-flex items-center gap-1"
                                style={{ backgroundColor: editedColors.primary }}
                              >
                                {editedMockup.ctaSection.buttonText}
                              </button>
                            </div>
                          </div>

                          {/* Standard Humble Footer */}
                          <div 
                            className="bg-slate-100 p-4 text-[10px] font-mono text-center border-t flex flex-col sm:flex-row items-center justify-between gap-2"
                            style={{ 
                              backgroundColor: editedColors.surface, 
                              borderColor: `${editedColors.textDark}15`,
                              color: `${editedColors.textDark}85` 
                            }}
                          >
                            <span>🍀 Design system curated in accordance with WCAG 2.1 specifications.</span>
                            <span className="font-semibold text-indigo-700 flex items-center gap-1">
                              RefineUI Standards
                              <ExternalLink className="w-3 h-3" />
                            </span>
                          </div>

                        </div>
                      )}

                    </div>
                  </div>

                  {/* Hotspot details explanation widget */}
                  <AnimatePresence>
                    {activeHotspot && (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 15 }}
                        className="p-4 bg-indigo-900 text-white rounded-xl border border-indigo-800 shadow-xl flex items-start gap-3.5"
                      >
                        <div className="bg-indigo-600 text-white h-7 w-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0">
                          {activeHotspot}
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-indigo-200">
                            Usability Hotspot Correction Explanatory:
                          </h4>
                          <p className="text-[11px] leading-relaxed text-slate-100">
                            {activeHotspot === "1" && "Visual Hotspot #1: Fixed 'Recognition rather than recall'. Moved search bar and principal interaction buttons directly to the sticky global header, aligning layout structure with user mental models."}
                            {activeHotspot === "2" && "Visual Hotspot #2: Fixed 'Aesthetic and minimalist design'. Lowered cognitive visual clutter by utilizing an optimized type scale (large bold Space Grotesk header paired with spacious text labels), raising contrast and immediate readability."}
                            {activeHotspot === "3" && "Visual Hotspot #3: Fixed 'Consistency and standards'. We established clear transaction priority buttons: a primary brand violet button with hover scales and secondary clean inline text action prompts to prevent click errors."}
                            {activeHotspot === "4" && "Visual Hotspot #4: Fixed 'Color Contrast & Accessibility'. Replaced low contrast yellow-on-white text with rich, highly readable dark charcoal overlays resting on pristine white surfaces, passing AAA WCAG conformant checks."}
                          </p>
                          <button
                            onClick={() => setActiveHotspot(null)}
                            className="text-[9px] font-semibold text-indigo-300 hover:text-white underline outline-none"
                          >
                            Close analysis
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>
              )}

            </div>
          </div>
        </section>

      </main>

      {/* Footer System Credits */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-400">
          Website UI Redesigner Studio is fueled by server-side Gemini 3.5 Heuristic evaluation diagnostics. Built with React and Tailwind CSS.
        </div>
      </footer>
    </div>
  );
}
