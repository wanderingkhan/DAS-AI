
export enum BrandCategory {
  EcommerceFashion = "E-commerce & Fashion",
  BeautySkincare = "Beauty & Skincare",
  PersonalBrandsCoaches = "Personal Brands & Coaches",
  RealEstate = "Real Estate",
  HealthFitness = "Health & Fitness",
  RestaurantsHospitality = "Restaurants & Hospitality",
  SaaSTechStartups = "SaaS & Tech Startups",
  B2BProfessionalServices = "B2B Professional Services",
  MedicalDentalPractices = "Medical & Dental Practices",
  NonProfitsEducation = "Non-Profits & Education",
  HomeDecorInteriorDesign = "Home Decor & Interior Design",
  GamingEntertainment = "Gaming & Entertainment",
  TarotReading = "Tarot Reading",
  Podcaster = "Podcaster",
  DigitalMarketingBrandingAgency = "Digital Marketing & Branding Agency",
  SocialMediaMarketingAgency = "Social Media Marketing Agency",
  Other = "Other"
}

export enum BrandTone {
  Friendly = "Friendly",
  Professional = "Professional",
  Playful = "Playful",
  Minimal = "Minimal",
  Bold = "Bold",
  Luxury = "Luxury"
}

export enum PrimaryGoal {
  BrandAwareness = "Brand awareness",
  Sales = "Sales",
  LeadGeneration = "Lead generation",
  CommunityBuilding = "Community building",
  EventPromotion = "Event promotion"
}

export interface BrandInput {
  logoImage: File | null;
  brandName: string;
  brandCategory: BrandCategory;
  businessDescription: string;
  primaryAudience: string;
  brandTone: BrandTone;
  primaryGoal: PrimaryGoal;
  language: string;
  preferredColorOverride?: string;
  startDate: string;
  timezone: string;
  platforms: string[];
  titleFont?: string;
  bodyFont?: string;
  includeLogoOnPosts: boolean;
  preferredPostTypes: string[];
  includeInstagramStories: boolean;
  preferredAspectRatios: string[];
}

export interface PostMeta {
  estimated_read_time: string;
  seen_as: string;
}

export interface SocialPost {
  visual_instruction: string;
  caption: string;
  hashtags: string[];
  alt_text: string;
  cta: string;
  file_name: string;
  aspect_ratio: "1:1" | "4:5" | "9:16" | "16:9";
  post_date: string;
  platforms: string[];
  post_type: string;
  design_tags: string[];
  engagement_hook: string;
  meta: PostMeta;
}

export interface LogoAnalysis {
  colors: string[];
  font: string;
}

export interface VibeCodeResponse {
  logo_analysis?: LogoAnalysis;
  brand_metadata?: {
    name: string;
    tone: string;
    primary_color: string;
  };
  logoBase64?: string;
  logoMimeType?: string;
  includeLogoOnPosts?: boolean;
  schedule: SocialPost[];
  groundingSources?: { title?: string; uri: string }[];
}

// Common platforms used across the application to ensure consistency
export const PLATFORMS_LIST = ['Instagram', 'Facebook', 'LinkedIn', 'Twitter/X', 'Pinterest', 'YouTube'];
