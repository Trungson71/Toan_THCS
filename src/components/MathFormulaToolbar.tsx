import React, { useState } from 'react';
import { Sigma, Eye, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { MathRenderer } from './MathRenderer';

interface MathFormulaToolbarProps {
  onInsert: (snippet: string) => void;
  className?: string;
  previewText?: string;
}

interface MathSymbolItem {
  label: string;
  latex: string;
  category: 'common' | 'algebra' | 'geometry' | 'advanced';
}

const MATH_SNIPPETS: MathSymbolItem[] = [
  // Căn bậc hai & Phân số
  { label: '√x', latex: '$\\sqrt{x}$', category: 'common' },
  { label: 'a/b', latex: '$\\frac{a}{b}$', category: 'common' },
  { label: 'x²', latex: '$x^2$', category: 'common' },
  { label: 'x₁', latex: '$x_1$', category: 'common' },
  { label: '±', latex: '$\\pm$', category: 'common' },
  { label: '≠', latex: '$\\ne$', category: 'common' },
  { label: '≤', latex: '$\\le$', category: 'common' },
  { label: '≥', latex: '$\\ge$', category: 'common' },
  { label: 'π', latex: '$\\pi$', category: 'common' },
  { label: 'Δ', latex: '$\\Delta$', category: 'algebra' },
  { label: '90°', latex: '$90^\\circ$', category: 'geometry' },
  { label: 'ΔABC', latex: '$\\triangle ABC$', category: 'geometry' },
  { label: 'Góc A', latex: '$\\widehat{A}$', category: 'geometry' },
  { label: '⊥', latex: '$\\perp$', category: 'geometry' },
  { label: '∥', latex: '$\\parallel$', category: 'geometry' },
  { label: '≈', latex: '$\\approx$', category: 'common' },
  { label: 'Hệ PT', latex: '$\\begin{cases} 2x + y = 5 \\\\ x - y = 1 \\end{cases}$', category: 'algebra' },
  { label: 'PT Bậc 2', latex: '$ax^2 + bx + c = 0$', category: 'algebra' },
  { label: 'Căn bậc 3', latex: '$\\sqrt[3]{x}$', category: 'algebra' },
  { label: 'Tập hợp ∈', latex: '$x \\in \\mathbb{R}$', category: 'advanced' },
];

export const MathFormulaToolbar: React.FC<MathFormulaToolbarProps> = ({
  onInsert,
  className = '',
  previewText = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'common' | 'algebra' | 'geometry'>('all');
  const [copied, setCopied] = useState<string | null>(null);

  const filtered = activeTab === 'all' 
    ? MATH_SNIPPETS 
    : MATH_SNIPPETS.filter((s) => s.category === activeTab || s.category === 'common');

  const handleSelectSnippet = (latex: string) => {
    onInsert(latex);
    setCopied(latex);
    setTimeout(() => setCopied(null), 1200);
  };

  return (
    <div className={`text-xs border border-indigo-100 rounded-lg bg-indigo-50/40 p-2 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 font-semibold text-indigo-700 hover:text-indigo-900 transition-colors"
        >
          <Sigma className="w-3.5 h-3.5" />
          <span>Chèn nhanh ký hiệu & công thức Toán (LaTeX)</span>
          {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>

        {previewText && (
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
              showPreview
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>{showPreview ? 'Ẩn xem trước' : 'Xem công thức'}</span>
          </button>
        )}
      </div>

      {/* Symbol Buttons Bar */}
      {isOpen && (
        <div className="mt-2.5 pt-2 border-t border-indigo-100 space-y-2">
          {/* Category Tabs */}
          <div className="flex gap-1">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'common', label: 'Cơ bản (√, phân số, mũ)' },
              { id: 'algebra', label: 'Đại số & Hệ PT' },
              { id: 'geometry', label: 'Hình học & Góc' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Quick buttons */}
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 bg-white rounded-lg border border-indigo-100">
            {filtered.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSnippet(item.latex)}
                className="group px-2 py-1 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded text-xs font-mono text-slate-800 flex items-center gap-1 transition-all"
                title={`Chèn ${item.latex}`}
              >
                <span>{item.label}</span>
                {copied === item.latex ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <span className="text-[9px] text-slate-400 group-hover:text-indigo-600">+</span>
                )}
              </button>
            ))}
          </div>
          <div className="text-[10px] text-slate-500 italic">
            Mẹo: Kẹp công thức giữa dấu <code className="bg-white px-1 py-0.5 rounded border border-slate-200 text-indigo-700">$...$</code> cho công thức trên dòng hoặc <code className="bg-white px-1 py-0.5 rounded border border-slate-200 text-indigo-700">$$...$$</code> cho công thức căn giữa.
          </div>
        </div>
      )}

      {/* Live Preview Bar */}
      {showPreview && previewText && (
        <div className="mt-2.5 p-2.5 bg-white rounded-lg border border-indigo-200 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1">
            <Eye className="w-3 h-3 text-indigo-500" />
            <span>Hiển thị trực quan câu hỏi / đáp án:</span>
          </div>
          <div className="text-sm text-slate-800 leading-relaxed bg-slate-50/60 p-2 rounded border border-slate-100">
            <MathRenderer content={previewText} />
          </div>
        </div>
      )}
    </div>
  );
};

export default MathFormulaToolbar;
