export type WasteCategory = 'Recyclable' | 'Organic/Compost' | 'E-Waste' | 'Hazardous' | 'General Waste';

export interface AnalysisResult {
  item: string;
  category: WasteCategory;
  instructions: string;
}
