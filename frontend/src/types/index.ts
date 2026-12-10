export interface DiseaseGuidance {
  disease_name: string;
  scientific_name?: string;
  crop_type: string;
  symptoms: string;
  symptoms_ta?: string;
  possible_causes?: string;
  possible_causes_ta?: string;
  what_to_do_now: string;
  what_to_do_now_ta?: string;
  how_to_reduce_risk: string;
  how_to_reduce_risk_ta?: string;
  prevention: string;
  prevention_ta?: string;
  management_guidance: string;
  management_guidance_ta?: string;
  when_to_contact_expert: string;
  when_to_contact_expert_ta?: string;
  source_name: string;
  source_url: string;
  verified_at: string;
}

export interface AlternativePossibility {
  class_name: string;
  confidence: number;
}

export interface AnalysisResponse {
  crop_type: string;
  predicted_class: string;
  confidence: number;
  model_version: string;
  status: 'Possible disease detected' | 'No disease detected by the model' | 'Inconclusive result' | 'Unsupported image';
  guidance?: DiseaseGuidance;
  cautionary_note: string;
  diagnosis_id?: number;
  is_leaf_detected: boolean;
  alternative_possibilities: AlternativePossibility[];
}

export interface DiagnosisHistoryItem {
  id: number;
  crop_type: string;
  predicted_class: string;
  confidence: number;
  model_version: string;
  status: string;
  growth_stage?: string;
  location?: string;
  created_at: string;
  image_url?: string;
}

export interface UserProfile {
  id: number;
  email: string;
  preferred_language: string;
  created_at: string;
}

export interface AssistantResponse {
  answer: string;
  context_used?: string;
  suggested_followups: string[];
  source_reference?: string;
  disclaimer: string;
}

export interface CropsCatalog {
  crops: Record<string, string[]>;
  total_classes: number;
}
