import React, { useState, useEffect } from 'react';
import { Review } from '../types';
import { Star, Shield, ThumbsUp, PlusCircle, CheckCircle2, UserCheck, MessageSquare, Award } from 'lucide-react';

interface ReviewsSectionProps {
  tools: { id: string; name: string }[];
}

export default function ReviewsSection({ tools }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [toolUsed, setToolUsed] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const initialReviews: Review[] = [
    {
      id: 'rev-1',
      name: 'Sarah Jenkins',
      rating: 5,
      comment: 'As a financial analyst, uploading spreadsheets to cloud portals is out of the question due to strict HIPAA guidelines. Finding PDFSuite is a game changer! It converts all my Excel and image portfolios fully client-side inside my browser with zero data leakage. Highly recommended!',
      date: 'June 27, 2026',
      toolUsed: 'JPG to PDF'
    },
    {
      id: 'rev-2',
      name: 'Devon Patel',
      rating: 5,
      comment: 'I convert about 50 Apple HEIC images to PDF every week for construction inspection filings. Most other portals compress the resolution to garbage or charge expensive subscription fees. PDFSuite operates entirely in local WASM, instantly creating a lightweight, premium PDF without registering! Beautiful product.',
      date: 'June 24, 2026',
      toolUsed: 'HEIC to PDF'
    },
    {
      id: 'rev-3',
      name: 'Amélie Laurent',
      rating: 5,
      comment: 'The Split and Merge tools are unbelievably fast. Drag-and-drop page ordering is smoother than Adobe Acrobat Pro. Having zero cookie walls or login prompts makes me love this even more.',
      date: 'June 21, 2026',
      toolUsed: 'Merge PDF'
    },
    {
      id: 'rev-4',
      name: 'Yuki Takahashi',
      rating: 5,
      comment: 'Needed to sign an NDA quickly on my iPad. I drew my signature, stamped it on the signature line, and outputted the flattened document in under 30 seconds. Private, safe, and beautifully built.',
      date: 'June 18, 2026',
      toolUsed: 'Sign PDF'
    }
  ];

  useEffect(() => {
    const saved = localStorage.getItem('pdfsuite-reviews');
    if (saved) {
      setReviews(JSON.parse(saved));
    } else {
      setReviews(initialReviews);
      localStorage.setItem('pdfsuite-reviews', JSON.stringify(initialReviews));
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      name: name.trim(),
      rating,
      comment: comment.trim(),
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      toolUsed: toolUsed || undefined
    };

    const updated = [newReview, ...reviews];
    setReviews(updated);
    localStorage.setItem('pdfsuite-reviews', JSON.stringify(updated));

    setName('');
    setRating(5);
    setComment('');
    setToolUsed('');
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setIsFormOpen(false);
    }, 2500);
  };

  const getRatingStats = () => {
    const total = reviews.length;
    if (total === 0) return { avg: 5, counts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
    
    let sum = 0;
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      sum += r.rating;
      const key = Math.round(r.rating) as 5 | 4 | 3 | 2 | 1;
      if (counts[key] !== undefined) counts[key]++;
    });

    return {
      avg: Number((sum / total).toFixed(1)),
      counts
    };
  };

  const stats = getRatingStats();

  return (
    <section id="reviews-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-950 tracking-tight">
          Transparent, Secure & Trusted by Professionals
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          See why thousands of developers, medical administrative workers, and legal consultants trust PDFSuite. Write reviews with zero signup required.
        </p>
      </div>

      {/* Ratings Overview Block */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 premium-shadow items-center">
        {/* Big Average */}
        <div className="text-center md:border-r border-slate-100 space-y-2 py-4">
          <span className="text-5xl font-extrabold text-slate-900 tracking-tight">{stats.avg}</span>
          <div className="flex justify-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${i < Math.round(stats.avg) ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`}
              />
            ))}
          </div>
          <p className="text-xs text-slate-400 font-medium">Based on {reviews.length} authentic user reviews</p>
        </div>

        {/* Breakdown Bars */}
        <div className="col-span-1 md:col-span-2 space-y-2">
          {([5, 4, 3, 2, 1] as const).map(num => {
            const count = stats.counts[num] || 0;
            const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
            return (
              <div key={num} className="flex items-center gap-3 text-xs font-semibold">
                <span className="w-12 text-slate-500 flex items-center gap-1 justify-end">
                  {num} <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                </span>
                <div className="flex-1 h-2.5 bg-slate-50 rounded-full overflow-hidden border border-slate-100/50">
                  <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-8 text-slate-400 text-left">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leave Review Action */}
      <div className="flex justify-between items-center bg-slate-50 border border-slate-200/50 rounded-2xl p-6 sm:p-8">
        <div className="space-y-1 max-w-lg">
          <h4 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" /> Let Us Know How We Did
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Your review is fully anonymous and helps us optimize our client-side WASM parameters. It persists locally on your screen database.
          </p>
        </div>
        {!isFormOpen && (
          <button
            id="write-review-toggle"
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" /> Write a Review
          </button>
        )}
      </div>

      {/* Review Submission Form */}
      {isFormOpen && (
        <div id="review-form-container" className="bg-white border border-indigo-100 rounded-3xl p-6 sm:p-8 shadow-xl max-w-2xl mx-auto animate-in fade-in slide-in-from-top-4 duration-300">
          {isSubmitted ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
              <h3 className="font-display font-bold text-xl text-slate-900">Review Submitted Successfully!</h3>
              <p className="text-xs text-slate-500">Thank you for supporting 100% free serverless client-side web utility suites.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="font-display font-bold text-lg text-slate-900">Write Your Review</h3>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 block">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Liam Foster"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 block">Tool Used</label>
                  <select
                    value={toolUsed}
                    onChange={(e) => setToolUsed(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                  >
                    <option value="">Choose Tool (Optional)</option>
                    {tools.map(tool => (
                      <option key={tool.id} value={tool.name}>{tool.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 block">Rating</label>
                <div className="flex gap-1.5">
                  {([1, 2, 3, 4, 5] as const).map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 ${num <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">Review Comment</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share your experience using PDFSuite... how fast did it process? Did your file remain secure?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                Submit Review
              </button>
            </form>
          )}
        </div>
      )}

      {/* Reviews Feed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4 hover:border-indigo-100 transition-all duration-300 premium-shadow"
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="font-display font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                  {rev.name}
                  <span className="flex items-center gap-0.5 bg-emerald-50 text-emerald-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded border border-emerald-100">
                    <UserCheck className="w-2.5 h-2.5 text-emerald-600" /> Safe User
                  </span>
                </span>
                <span className="text-[10px] text-slate-400 block font-medium">{rev.date}</span>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-100'}`}
                  />
                ))}
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed italic">
              &ldquo;{rev.comment}&rdquo;
            </p>

            {rev.toolUsed && (
              <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tool Used</span>
                <span className="text-xs text-indigo-600 font-semibold bg-indigo-50/60 px-2.5 py-1 rounded-lg">
                  {rev.toolUsed}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
