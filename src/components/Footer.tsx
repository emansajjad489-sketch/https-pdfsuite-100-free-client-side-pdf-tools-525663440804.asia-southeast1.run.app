import React from 'react';
import { Shield, FileText, Check, Heart } from 'lucide-react';

interface FooterProps {
  tools: { id: string; name: string; category: string }[];
  onSelectTool: (id: string) => void;
  setView: (view: 'home' | 'tool' | 'blog' | 'reviews' | 'blog-post') => void;
}

export default function Footer({ tools, onSelectTool, setView }: FooterProps) {
  const getToolsByCategory = (cat: string) => {
    return tools.filter(t => t.category === cat);
  };

  return (
    <footer id="main-footer" className="bg-slate-900 text-slate-400 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 border-b border-slate-800 pb-12 mb-12">
          {/* Brand Col */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                <FileText className="w-4.5 h-4.5" />
              </div>
              <span className="font-display font-bold text-lg text-white tracking-tight">
                PDFSuite
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              The premier, fully open-source, serverless PDF conversion suite. Process your files with absolute privacy. Our advanced client-side engine handles merges, crops, splits, protection, signatures, and watermarks directly inside your browser cache. No uploads. No signups.
            </p>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
                <Shield className="w-4 h-4" />
                <span>100% GDPR, CCPA, and HIPAA compliant sandbox</span>
              </div>
              <p className="text-xs text-slate-500">
                All file modifications are fully compiled client-side in standard JS/WASMs. No document or data ever crosses the wire.
              </p>
            </div>
          </div>

          {/* Categorized Tools */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Convert & Formats</h4>
            <ul className="space-y-2 text-xs">
              {getToolsByCategory('convert').map(tool => (
                <li key={tool.id}>
                  <button
                    onClick={() => onSelectTool(tool.id)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {tool.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Organize & Manage</h4>
            <ul className="space-y-2 text-xs">
              {getToolsByCategory('organize').map(tool => (
                <li key={tool.id}>
                  <button
                    onClick={() => onSelectTool(tool.id)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {tool.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Edit & Protect</h4>
            <ul className="space-y-2 text-xs">
              {[...getToolsByCategory('edit'), ...getToolsByCategory('security')].slice(0, 8).map(tool => (
                <li key={tool.id}>
                  <button
                    onClick={() => onSelectTool(tool.id)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {tool.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* SEO Trust Badges & Articles links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-500 mb-8 pb-8 border-b border-slate-800">
          <div className="flex gap-2.5 items-start">
            <div className="w-5 h-5 bg-slate-800 rounded flex items-center justify-center text-emerald-500 shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-semibold text-slate-300">No Signup Required</span>
              <p>Start converting immediately with no subscription gates, limits or login screens.</p>
            </div>
          </div>
          <div className="flex gap-2.5 items-start">
            <div className="w-5 h-5 bg-slate-800 rounded flex items-center justify-center text-emerald-500 shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-semibold text-slate-300">Fast Browser Compiles</span>
              <p>Experience ultra-fast loading with zero upload/download lag. Processing is instant.</p>
            </div>
          </div>
          <div className="flex gap-2.5 items-start">
            <div className="w-5 h-5 bg-slate-800 rounded flex items-center justify-center text-emerald-500 shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-semibold text-slate-300">SEO Optimized & Free</span>
              <p>Providing the absolute highest quality conversion engines on the web completely free.</p>
            </div>
          </div>
        </div>

        {/* Copyrights */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} PDFSuite. All rights reserved. Developed locally using high-fidelity WASMs.
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setView('blog')} className="hover:text-slate-300 cursor-pointer">Guides & Tutorials</button>
            <button onClick={() => setView('reviews')} className="hover:text-slate-300 cursor-pointer">User Reviews</button>
            <button onClick={() => setView('home')} className="hover:text-slate-300 cursor-pointer">Home</button>
          </div>
          <div className="flex items-center gap-1.5">
            <span>Crafted with</span>
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            <span>for Web Privacy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
