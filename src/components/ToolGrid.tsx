import React, { useState } from 'react';
import { PDFTool, ActiveTab } from '../types';
import { 
  FileImage, FileSpreadsheet, FileText, FolderSync, ShieldAlert,
  Merge, Scissors, Trash2, Copy, RotateCw, Sparkles, 
  Hash, Stamp, Shield, ShieldCheck, PenTool, LayoutGrid, Crop, FileDiff,
  Search, Info, Heart
} from 'lucide-react';

interface ToolGridProps {
  tools: PDFTool[];
  onSelectTool: (id: string) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export default function ToolGrid({ tools, onSelectTool, activeTab, setActiveTab }: ToolGridProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Icon mapping helper
  const renderIcon = (iconName: string, className: string = "w-6 h-6") => {
    switch (iconName) {
      case 'jpg-to-pdf': return <FileImage className={`${className} text-rose-500`} />;
      case 'heic-to-pdf': return <FileImage className={`${className} text-indigo-500`} />;
      case 'text-to-pdf': return <FileText className={`${className} text-blue-500`} />;
      case 'image-to-pdf': return <FileImage className={`${className} text-sky-500`} />;
      case 'merge-pdf': return <Merge className={`${className} text-purple-500`} />;
      case 'split-pdf': return <Scissors className={`${className} text-pink-500`} />;
      case 'remove-pages': return <Trash2 className={`${className} text-red-500`} />;
      case 'extract-pages': return <Copy className={`${className} text-emerald-500`} />;
      case 'rotate-pdf': return <RotateCw className={`${className} text-amber-500`} />;
      case 'compress-pdf': return <Sparkles className={`${className} text-teal-500`} />;
      case 'add-page-numbers': return <Hash className={`${className} text-violet-500`} />;
      case 'add-watermark': return <Stamp className={`${className} text-cyan-500`} />;
      case 'protect-pdf': return <Shield className={`${className} text-slate-700`} />;
      case 'unlock-pdf': return <ShieldCheck className={`${className} text-emerald-600`} />;
      case 'sign-pdf': return <PenTool className={`${className} text-indigo-600`} />;
      case 'organize-pdf': return <LayoutGrid className={`${className} text-fuchsia-500`} />;
      case 'crop-pdf': return <Crop className={`${className} text-orange-500`} />;
      case 'compare-pdf': return <FileDiff className={`${className} text-indigo-600`} />;
      default: return <FileText className={`${className} text-indigo-500`} />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'convert': return 'bg-rose-50 text-rose-700 border-rose-100';
      case 'organize': return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'security': return 'bg-slate-50 text-slate-700 border-slate-200';
      case 'edit': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      default: return 'bg-indigo-50 text-indigo-700 border-indigo-100';
    }
  };

  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || tool.category === activeTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div id="dashboard-catalog" className="space-y-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-300">
      
      {/* Hero / Header Section */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-slate-950 tracking-tight leading-none">
          Premium, 100% Free <span className="text-indigo-600">PDF Suite</span>
        </h1>
        <p className="text-base text-slate-500 leading-relaxed font-medium">
          Merge, compress, rotate, split, unlock, watermark, protect, and convert files. Every single tool compiles completely locally in your browser memory. Your documents never touch a third-party server.
        </p>
      </div>

      {/* Interactive Controls Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-100 premium-shadow">
        {/* Category Tabs */}
        <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {([
            { id: 'all', label: 'All Tools' },
            { id: 'convert', label: 'Convert' },
            { id: 'organize', label: 'Organize' },
            { id: 'edit', label: 'Edit Pages' },
            { id: 'security', label: 'Security' }
          ] as const).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === tab.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Live Search Field */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search PDF tools (e.g., compress)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50/50 border border-slate-200/80 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-medium"
          />
        </div>
      </div>

      {/* Grid of 18 Tools */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTools.map((tool) => (
          <div
            key={tool.id}
            id={`tool-card-${tool.id}`}
            onClick={() => onSelectTool(tool.id)}
            className="group relative bg-white rounded-3xl border border-slate-100 p-6 flex flex-col justify-between transition-all duration-300 hover:border-indigo-200 cursor-pointer premium-shadow premium-shadow-hover"
          >
            <div className="space-y-4">
              {/* Icon & Category Tag */}
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-indigo-50">
                  {renderIcon(tool.id)}
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getCategoryColor(tool.category)}`}>
                  {tool.category}
                </span>
              </div>

              {/* Title & Description */}
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-slate-950 group-hover:text-indigo-600 transition-colors">
                  {tool.name}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {tool.description}
                </p>
              </div>
            </div>

            {/* Quick action helper bottom line */}
            <div className="border-t border-slate-50 mt-5 pt-4 flex justify-between items-center">
              <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                ⚡ Client-Side
              </span>
              <span className="text-xs font-bold text-indigo-600 hover:translate-x-1 transition-transform duration-200 flex items-center gap-0.5">
                Start Now &rarr;
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* SEO Selling Pitch Section */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 premium-shadow relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="space-y-4 max-w-xl">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block">No Account Walls. No Login Prompts.</span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight leading-tight">
            Advanced PDF Features Without Server Hazards
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed font-medium">
            While major platforms force you to sign up, input credit cards, or send your highly confidential tax forms to anonymous cloud storage, PDFSuite does the computations entirely in your browser cache. Zero logins. Zero risk.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
          <button
            onClick={() => onSelectTool('jpg-to-pdf')}
            className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all premium-shadow text-center cursor-pointer"
          >
            Quick JPG to PDF
          </button>
          <button
            onClick={() => onSelectTool('merge-pdf')}
            className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-all border border-slate-700 hover:border-slate-600 text-center cursor-pointer"
          >
            Quick Merge PDFs
          </button>
        </div>
      </div>
    </div>
  );
}
