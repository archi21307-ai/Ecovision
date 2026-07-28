import React, { useState, useRef } from 'react';
import { Upload, Camera, Trash2, Leaf, Recycle, AlertTriangle, Package, Loader2 } from 'lucide-react';
import { AnalysisResult, WasteCategory } from '../types';
import { motion, AnimatePresence } from 'motion/react';

const CATEGORY_COLORS: Record<WasteCategory, string> = {
  'Recyclable': 'bg-[#F0F4E8] text-[#5A6344]',
  'Organic/Compost': 'bg-[#E5E5E0] text-[#5A6344]',
  'E-Waste': 'bg-[#FDFCF8] border border-[#E5E5E0] text-[#7D6E5A]',
  'Hazardous': 'bg-[#FFF0EB] text-[#D97757]',
  'General Waste': 'bg-[#EBEBE0] text-[#7D6E5A]',
};

const CATEGORY_ICONS: Record<WasteCategory, React.ReactNode> = {
  'Recyclable': <Recycle className="w-5 h-5" />,
  'Organic/Compost': <Leaf className="w-5 h-5" />,
  'E-Waste': <Package className="w-5 h-5" />, // Using Package as a stand-in, could use something else
  'Hazardous': <AlertTriangle className="w-5 h-5" />,
  'General Waste': <Trash2 className="w-5 h-5" />,
};

export function WasteAnalyzer() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setError(null);
    setResult(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setImagePreview(base64);
      analyzeImage(base64);
    };
    reader.onerror = () => {
      setError("Failed to read the image file.");
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async (base64Image: string) => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze-waste', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const data: AnalysisResult = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze the image. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setImagePreview(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6">
      
      {/* Upload/Capture Section */}
      {!imagePreview && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-[#A8B58E] rounded-[32px] bg-[#F5F5F0] hover:bg-[#F0F4E8] transition-colors shadow-sm"
        >
          <div className="flex gap-4 mb-6">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-sm border border-[#F0F0E8] hover:border-[#A8B58E] hover:shadow-md transition-all text-[#7D6E5A] hover:text-[#5A6344]"
            >
              <Upload className="w-8 h-8 mb-3" />
              <span className="font-bold text-sm tracking-wide">Upload Photo</span>
            </button>

            <button 
              onClick={() => cameraInputRef.current?.click()}
              className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-sm border border-[#F0F0E8] hover:border-[#A8B58E] hover:shadow-md transition-all text-[#7D6E5A] hover:text-[#5A6344]"
            >
              <Camera className="w-8 h-8 mb-3" />
              <span className="font-bold text-sm tracking-wide">Take Photo</span>
            </button>
          </div>
          
          <p className="text-sm text-[#7D6E5A] text-center max-w-xs">
            Upload or capture an image of your waste item to instantly identify its category and disposal instructions.
          </p>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          <input 
            type="file" 
            ref={cameraInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            capture="environment" 
            className="hidden" 
          />
        </motion.div>
      )}

      {/* Results Section */}
      <AnimatePresence mode="wait">
        {imagePreview && (
          <motion.div 
            key="results"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            {/* Image Preview Container */}
            <div className="relative aspect-video rounded-[32px] overflow-hidden bg-[#2C2C28] shadow-inner border border-[#3D3D39]">
              <img 
                src={imagePreview} 
                alt="Waste preview" 
                className="w-full h-full object-contain"
              />
              
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center">
                  <div className="w-16 h-16 border-4 border-[#A8B58E] border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="font-mono text-xs text-[#A8B58E]">SCANNING_OBJECT...</p>
                </div>
              )}
              
              {/* Overlay HUD Simulation */}
              {!isAnalyzing && (
                <div className="absolute top-6 left-6 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                  <p className="text-white text-xs font-medium flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#A8B58E]"></span>
                    ANALYSIS_COMPLETE
                  </p>
                </div>
              )}
            </div>

            {/* Error State */}
            {error && !isAnalyzing && (
              <div className="p-4 bg-[#FFF0EB] text-[#D97757] rounded-2xl border border-[#D97757]/20 text-sm flex items-start gap-3 shadow-sm">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <p className="font-medium">{error}</p>
              </div>
            )}

            {/* Analysis Results */}
            {result && !isAnalyzing && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F0E8]"
              >
                <h2 className="font-serif italic text-2xl text-[#5A6344] mb-6">Analysis Result</h2>
                
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-end pb-2 border-b border-[#F0F0E8]">
                    <span className="text-[11px] uppercase tracking-wider text-[#9A9A90] font-bold">Identified Item</span>
                    <span className="font-medium text-[#2C2C2C] text-right max-w-[60%]">{result.item}</span>
                  </div>
                  <div className="flex justify-between items-end pb-2 border-b border-[#F0F0E8]">
                    <span className="text-[11px] uppercase tracking-wider text-[#9A9A90] font-bold">Category</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${CATEGORY_COLORS[result.category]}`}>
                      {CATEGORY_ICONS[result.category]}
                      {result.category}
                    </span>
                  </div>
                </div>

                <div className="p-6 bg-[#F5F5F0] rounded-2xl border border-[#EBEBE0]">
                  <h3 className="text-[11px] uppercase tracking-wider text-[#9A9A90] font-bold mb-3">Disposal Instructions</h3>
                  <p className="text-[#2C2C2C] text-sm leading-relaxed">
                    {result.instructions}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Action Bar */}
            <div className="flex justify-center pt-4">
              <button 
                onClick={reset}
                disabled={isAnalyzing}
                className="w-full sm:w-auto px-8 py-4 bg-[#5A6344] text-white rounded-2xl font-bold text-sm tracking-wide hover:bg-[#4A5334] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
              >
                SCAN ANOTHER ITEM
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
