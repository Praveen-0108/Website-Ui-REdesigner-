export interface HeuristicIssue {
  heuristicName: string;
  severity: "Critical" | "Medium" | "Low" | string;
  description: string;
  recommendation: string;
}

export interface HeuristicEvaluation {
  usabilityScore: number;
  overallSummary: string;
  issues: HeuristicIssue[];
}

export interface ColorPalette {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  accent: string;
  textDark: string;
  textLight: string;
}

export interface StyleGuide {
  themeName: string;
  colorPalette: ColorPalette;
  typography: {
    headingFont: string;
    bodyFont: string;
    mainFontPairingDescription: string;
  };
  gridStyle: string;
  moodAdjectives: string[];
}

export interface RedesignedMockup {
  hero: {
    badgeText: string;
    title: string;
    subtitle: string;
    ctaText: string;
    secondaryCtaText: string;
  };
  features: Array<{
    iconName: string;
    title: string;
    description: string;
  }>;
  stats: Array<{
    number: string;
    label: string;
  }>;
  ctaSection: {
    title: string;
    description: string;
    buttonText: string;
  };
}

export interface RedesignResponse {
  heuristicEvaluation: HeuristicEvaluation;
  styleGuide: StyleGuide;
  redesignedMockup: RedesignedMockup;
}
