/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { WasteAnalyzer } from './components/WasteAnalyzer';
import { Leaf } from 'lucide-react';

export default function App() {
  return (
    <div className="w-full min-h-screen flex flex-col bg-[#FDFCF8] font-sans text-[#2C2C2C] overflow-x-hidden">
      {/* Header Navigation */}
      <header className="h-16 px-6 lg:px-8 flex flex-shrink-0 items-center justify-between border-b border-[#E5E5E0] bg-white">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#5A6344] rounded-full flex items-center justify-center">
             <Leaf className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#5A6344]">EcoVision <span className="font-light text-[#7D6E5A]">AI</span></span>
        </div>
        <nav className="hidden sm:flex gap-8 text-sm font-medium text-[#7D6E5A]">
          <span className="text-[#5A6344] border-b-2 border-[#5A6344] pb-1">Scanner</span>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 overflow-y-auto">
        <header className="w-full max-w-3xl mx-auto text-center mb-8">
          <h1 className="font-serif italic text-3xl sm:text-4xl text-[#5A6344] mb-3">
            Waste Segregation
          </h1>
          <p className="text-sm text-[#7D6E5A] max-w-lg mx-auto">
            Identify your waste instantly with AI. Upload or snap a photo to learn exactly how to dispose of it and support the circular economy.
          </p>
        </header>

        {/* Main Analyzer Tool */}
        <WasteAnalyzer />
      </main>

      {/* Bottom Micro-Bar */}
      <footer className="h-12 flex-shrink-0 px-6 lg:px-8 flex items-center justify-between border-t border-[#E5E5E0] bg-[#FDFCF8] text-[11px] text-[#9A9A90]">
        <div className="flex gap-6">
          <span>AI-powered computer vision system</span>
        </div>
        <div className="flex gap-4">
          <span className="text-[#5A6344] font-bold">Sustainable Waste Management</span>
        </div>
      </footer>
    </div>
  );
}
