
import { GoogleGenAI, Type } from "@google/genai";
import { BrandInput, VibeCodeResponse } from "../types";
import { supabase, uploadAsset, base64ToBlob } from "../supabase";

const fileToGenerativePart = async (file: File) => {
  const base64Data = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return { inlineData: { data: await base64Data, mimeType: file.type } };
};

export const generateContentPlan = async (brandData: BrandInput): Promise<VibeCodeResponse> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API_KEY is missing.");
  const ai = new GoogleGenAI({ apiKey });

  const logoDirective = brandData.includeLogoOnPosts 
    ? `Naturally integrate the logo (e.g., "frosted glass engraving", "subtle digital watermark", or "printed onto high-end packaging").`
    : `Do not include any branding or logos in the visuals.`;

  const inputPrompt = `
    ### SYSTEM ROLE
    You are the Lead Creative Technologist at Digital Alteration Studio (DAS). Your specialty is "Omnichannel Orchestration"—turning brand identity into a 30-day narrative journey.

    ### BRAND DATA
    - Name: ${brandData.brandName} (${brandData.brandCategory})
    - mission: ${brandData.businessDescription}
    - Tone: ${brandData.brandTone}
    - Goal: ${brandData.primaryGoal}
    - Visuals: ${brandData.preferredColorOverride} / Language: ${brandData.language}

    ### THE STRATEGIC FUNNEL (30-DAY PROGRESSION)
    Generate 30 unique, high-engagement entries divided into 4 distinct phases:
    1. DAYS 1-7: [ATTENTION] High-energy patterns, cinematic hooks.
    2. DAYS 8-15: [TRUST] Educational deep-dives, "Behind the Design" logic.
    3. DAYS 16-25: [DESIRE] Solution-mapping for pain points.
    4. DAYS 26-30: [ACTION] Scarcity logic and aggressive CTAs.

    ### MULTIMODAL PRODUCTION DIRECTIVES
    For every entry generate ultra-detailed "visual_instruction" for AI generators:
    - Use the "Cinematic Frame Protocol": [Shot Type] + [Subject] + [Lighting Mood] + [Movement].
    - Lighting: Must be "${brandData.brandTone}"-coded.
    - Logo Integration: ${logoDirective}
    - Aesthetic: Modern Glassmorphism.

    ### CONSTRAINTS
    - Format: JSON.
    - Aspect Ratios: [${brandData.preferredAspectRatios.join(', ')}].
    - Post Types: [${brandData.preferredPostTypes.join(', ')}].
  `;

  const parts: any[] = [{ text: inputPrompt }];
  if (brandData.logoImage) parts.push(await fileToGenerativePart(brandData.logoImage));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { role: 'user', parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          logo_analysis: {
            type: Type.OBJECT,
            properties: { colors: { type: Type.ARRAY, items: { type: Type.STRING } }, font: { type: Type.STRING } },
            required: ["colors", "font"]
          },
          brand_metadata: {
            type: Type.OBJECT,
            properties: { name: { type: Type.STRING }, tone: { type: Type.STRING }, primary_color: { type: Type.STRING } },
            required: ["name", "tone", "primary_color"]
          },
          schedule: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                visual_instruction: { type: Type.STRING },
                caption: { type: Type.STRING },
                hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                cta: { type: Type.STRING },
                file_name: { type: Type.STRING },
                aspect_ratio: { type: Type.STRING },
                post_date: { type: Type.STRING },
                platforms: { type: Type.ARRAY, items: { type: Type.STRING } },
                post_type: { type: Type.STRING },
                engagement_hook: { type: Type.STRING },
                meta: { type: Type.OBJECT, properties: { estimated_read_time: { type: Type.STRING }, seen_as: { type: Type.STRING } }, required: ["estimated_read_time", "seen_as"] }
              },
              required: ["visual_instruction", "caption", "hashtags", "cta", "file_name", "aspect_ratio", "post_date", "platforms", "post_type", "engagement_hook", "meta"]
            }
          }
        },
        required: ["logo_analysis", "brand_metadata", "schedule"]
      }
    }
  });

  const plan = JSON.parse(response.text || '{}') as VibeCodeResponse;
  
  // Persistence: Upload logo to Supabase Storage if available
  if (brandData.logoImage && supabase) {
    const timestamp = Date.now();
    const logoUrl = await uploadAsset(brandData.logoImage, `logos/${timestamp}-${brandData.brandName.replace(/\s+/g, '_')}.png`);
    if (logoUrl) {
      plan.logoBase64 = logoUrl; // Reuse this field to store the permanent URL
    }
  } else if (brandData.logoImage) {
    // Fallback to base64 for local-only use
    const p = await fileToGenerativePart(brandData.logoImage);
    plan.logoBase64 = p.inlineData.data;
    plan.logoMimeType = p.inlineData.mimeType;
  }
  
  plan.includeLogoOnPosts = brandData.includeLogoOnPosts;
  return plan;
};

export const generatePostImage = async (instruction: string, ratio: string, color: string = '#ffffff', tone: string = 'Pro', logo?: string, mime?: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // If logo is a URL (from Supabase), we might need to fetch it or pass it differently.
  // Gemini inlineData requires base64. 
  let logoPart: any = null;
  if (logo && (logo.startsWith('http') || logo.startsWith('data:'))) {
    // If it's a URL, we'd need to fetch and convert to b64, but keeping it simple for now
    // If logo starts with 'data:', it's already b64. If it's a URL, we skip for this specific part or handle it.
  }

  const prompt = `STYLE: High-end photography. AESTHETIC: Modern Glassmorphism. TONE: ${tone}. COLOR: ${color}. SCENE: ${instruction}. ${logo ? 'Integrate the provided logo naturally.' : ''}`;
  
  // Note: For now, we only pass logo if it's explicitly base64. 
  const parts: any[] = (logo && !logo.startsWith('http')) 
    ? [{ inlineData: { data: logo, mimeType: mime || 'image/png' } }, { text: prompt }] 
    : [{ text: prompt }];

  const res = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts },
    config: { imageConfig: { aspectRatio: ratio as any } }
  });
  
  const b64Data = res.candidates?.[0]?.content?.parts.find(p => p.inlineData)?.inlineData?.data;
  if (!b64Data) throw new Error("Gen failed");

  // Persist to Supabase if available
  if (supabase) {
    const blob = base64ToBlob(b64Data, 'image/png');
    const path = `generated/images/${Date.now()}-${Math.random().toString(36).substring(7)}.png`;
    const permanentUrl = await uploadAsset(blob, path);
    if (permanentUrl) return permanentUrl;
  }

  return `data:image/png;base64,${b64Data}`;
};

export const generateDesignGraphic = async (head: string, instr: string, ratio: string, color: string, tone: string, font: string, logo?: string, mime?: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Modern social graphic. HEADLINE: "${head}". STYLE: ${tone} Glassmorphism. FONT: ${font}. COLOR: ${color}. SCENE: ${instr}. Ratio: ${ratio}.`;
  
  const parts: any[] = (logo && !logo.startsWith('http')) 
    ? [{ inlineData: { data: logo, mimeType: mime || 'image/png' } }, { text: prompt }] 
    : [{ text: prompt }];

  const res = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts },
    config: { imageConfig: { aspectRatio: ratio as any } }
  });
  
  const b64Data = res.candidates?.[0]?.content?.parts.find(p => p.inlineData)?.inlineData?.data;
  if (!b64Data) throw new Error("Design failed");

  if (supabase) {
    const blob = base64ToBlob(b64Data, 'image/png');
    const path = `generated/designs/${Date.now()}-${Math.random().toString(36).substring(7)}.png`;
    const permanentUrl = await uploadAsset(blob, path);
    if (permanentUrl) return permanentUrl;
  }

  return `data:image/png;base64,${b64Data}`;
};

export const generatePostVideo = async (instr: string, ratioStr: string, img?: File): Promise<string> => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    if (!await (window as any).aistudio.hasSelectedApiKey()) await (window as any).aistudio.openSelectKey();
  }
  const ratio = (ratioStr === '9:16' || ratioStr === '4:5') ? '9:16' : '16:9';
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  let image = undefined;
  if (img) {
    const b64 = await new Promise<string>(r => {
      const fr = new FileReader(); fr.onloadend = () => r((fr.result as string).split(',')[1]); fr.readAsDataURL(img);
    });
    image = { imageBytes: b64, mimeType: img.type };
  }
  try {
    let op = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: instr,
      image,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: ratio }
    });
    while (!op.done) {
      await new Promise(r => setTimeout(r, 10000));
      op = await ai.operations.getVideosOperation({ operation: op });
    }
    const uri = op.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) throw new Error("Video failed");
    
    // For videos, they are already on a Google URI. 
    // We could potentially mirror them to Supabase, but fetching and re-uploading large video files 
    // in a browser environment can be unstable. We'll return the object URL for now.
    const res = await fetch(`${uri}&key=${process.env.API_KEY}`);
    const blob = await res.blob();
    
    if (supabase) {
      const path = `generated/videos/${Date.now()}-${Math.random().toString(36).substring(7)}.mp4`;
      const permanentUrl = await uploadAsset(blob, path);
      if (permanentUrl) return permanentUrl;
    }

    return URL.createObjectURL(blob);
  } catch (e: any) {
    if (e?.message?.includes("entity was not found") && typeof window !== 'undefined' && (window as any).aistudio) await (window as any).aistudio.openSelectKey();
    throw e;
  }
};
