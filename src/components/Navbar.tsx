import React, { useState } from 'react';
import { FileText, Shield, FileCheck, BookOpen, Star, Sparkles, ChevronDown, Menu, X, ArrowUpRight } from 'lucide-react';
import { PageView } from '../types';

interface NavbarProps {
  currentView: PageView;
  setView: (view: PageView) => void;
  onSelectTool: (toolId: string) => void;
  tools: { id: string; name: string; category: string }[];
}

export default function Navbar({ currentView, setView, onSelectTool, tools }: NavbarProps) {
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const categories = {
    convert: 'Convert to/from PDF',
    organize: 'Organize & Optimize',
    edit: 'Edit & Page Actions',
    security: 'Security & Integrity'
  };

  const getToolsByCategory = (cat: string) => {
    return tools.filter(t => t.category === cat);
  };

  const handleToolClick = (id: string) => {
    onSelectTool(id);
    setIsToolsOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleNavClick = (view: PageView) => {
    setView(view);
    setIsMobileMenuOpen(false);
  };

  return (
    <header id="main-header" className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 premium-shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <button 
              id="logo-button"
              onClick={() => handleNavClick('home')} 
              className="flex items-center gap-2.5 group text-left cursor-pointer"
            >
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white premium-shadow transition-all duration-300 group-hover:bg-indigo-700 group-hover:scale-105">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display font-bold text-xl tracking-tight text-slate-950 flex items-center gap-1.5">
                  PDFSuite
                  <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-md border border-indigo-100 font-sans font-semibold">Free AI</span>
                </span>
                <p className="text-[10px] text-slate-500 font-medium">100% Safe Browser Engine</p>
              </div>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {/* Tools Dropdown */}
              <div className="relative">
                <button
                  id="nav-tools-dropdown-trigger"
                  onClick={() => setIsToolsOpen(!isToolsOpen)}
                  onBlur={() => setTimeout(() => setIsToolsOpen(false), 200)}
                  className="px-4 py-2 rounded-lg font-medium text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  All Tools
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isToolsOpen ? 'rotate-180' : ''}`} />
                </button>

                {isToolsOpen && (
                  <div id="desktop-tools-dropdown" className="absolute left-0 mt-2 w-[580px] bg-white rounded-2xl border border-slate-100 shadow-2xl p-6 grid grid-cols-2 gap-x-6 gap-y-4 animate-in fade-in slide-in-from-top-3 duration-200 z-50">
                    {Object.entries(categories).map(([catId, catLabel]) => (
                      <div key={catId} className="flex flex-col gap-1.5">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">{catLabel}</span>
                        <div className="flex flex-col">
                          {getToolsByCategory(catId).slice(0, 5).map(tool => (
                            <button
                              key={tool.id}
                              onMouseDown={() => handleToolClick(tool.id)}
                              className="w-full text-left px-2 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all cursor-pointer"
                            >
                              {tool.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                id="nav-blog"
                onClick={() => handleNavClick('blog')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-1.5 cursor-pointer ${currentView === 'blog' ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
              >
                <BookOpen className="w-4 h-4" />
                Guides & Blog
              </button>

              <button
                id="nav-reviews"
                onClick={() => handleNavClick('reviews')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-1.5 cursor-pointer ${currentView === 'reviews' ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
              >
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                User Reviews
              </button>
            </nav>
          </div>

          {/* Privacy Engine Status Indicator */}
          <div className="hidden lg:flex items-center gap-4">
            <div className="flex items-center gap-2 bg-emerald-50/80 px-3 py-1.5 rounded-full border border-emerald-100">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" />
                Local Client Engine Active (100% Private)
              </span>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden gap-2">
            <button
              id="mobile-nav-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3 animate-in fade-in slide-in-from-top-5 duration-200">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleNavClick('home')}
              className="px-3 py-2.5 rounded-xl font-medium text-sm text-center text-slate-700 bg-slate-50 hover:bg-slate-100 cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => handleNavClick('blog')}
              className="px-3 py-2.5 rounded-xl font-medium text-sm text-center text-slate-700 bg-slate-50 hover:bg-slate-100 cursor-pointer"
            >
              Guides & Blog
            </button>
            <button
              onClick={() => handleNavClick('reviews')}
              className="px-3 py-2.5 rounded-xl font-medium text-sm text-center text-slate-700 bg-slate-50 hover:bg-slate-100 cursor-pointer"
            >
              Reviews
            </button>
            <div className="col-span-2 flex items-center justify-center gap-1.5 bg-emerald-50 px-3 py-2.5 rounded-xl border border-emerald-100 text-[11px] text-emerald-800 font-semibold">
              <Shield className="w-3.5 h-3.5" />
              100% Private - Runs on your device
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">Popular PDF Tools</p>
            <div className="grid grid-cols-1 gap-1">
              {tools.slice(0, 10).map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => handleToolClick(tool.id)}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all font-medium cursor-pointer"
                >
                  {tool.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
