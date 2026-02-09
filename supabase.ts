
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = "https://xslmzjnhnhrvrolooifz.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzbG16am5obmhydnJvbG9vaWZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwMzgzMDgsImV4cCI6MjA4NTYxNDMwOH0.NdiFOLDAYqyLmDMw7mul-xzw9l5dGs6Q4y-BiAsiZUE";

// Initialize Supabase Client
export const supabase: SupabaseClient | null = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

export interface SavedPlan {
  id: string;
  created_at: string;
  brand_name: string;
  brand_category: string;
  brand_tone: string;
  primary_color: string;
  plan_response: any;
  user_id: string;
}

/**
 * Uploads a file to Supabase Storage and returns the public URL.
 */
export const uploadAsset = async (file: File | Blob, path: string): Promise<string | null> => {
  if (!supabase) return null;

  try {
    const { data, error } = await supabase.storage
      .from('assets')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) throw error;

    const { data: publicUrlData } = supabase.storage
      .from('assets')
      .getPublicUrl(data.path);

    return publicUrlData.publicUrl;
  } catch (err) {
    console.warn("DAS STORAGE: Sync interrupted.", err);
    return null;
  }
};

/**
 * Converts a Base64 string to a Blob for storage upload.
 */
export const base64ToBlob = (base64: string, mimeType: string = 'image/png'): Blob => {
  try {
    const byteCharacters = atob(base64);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    return new Blob(byteArrays, { type: mimeType });
  } catch (e) {
    console.error("DAS CORE: Base64 Decoding failed.", e);
    return new Blob([], { type: mimeType });
  }
};
