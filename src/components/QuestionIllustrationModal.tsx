import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  Image as ImageIcon, 
  TrendingUp, 
  Compass, 
  Trash2, 
  Check, 
  Sparkles,
  Info
} from 'lucide-react';
import { 
  QuestionIllustration, 
  FunctionGraphConfig, 
  GeometryFigureConfig 
} from '../types/exam';
import { FunctionGraphView, GeometryFigureView } from './MathIllustration';
import { MathRenderer } from './MathRenderer';

interface QuestionIllustrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentIllustration?: QuestionIllustration;
  currentImageUrl?: string;
  onSave: (illustration: QuestionIllustration | undefined, imageUrl: string | undefined) => void;
  questionLabel?: string;
}

export const QuestionIllustrationModal: React.FC<QuestionIllustrationModalProps> = ({
  isOpen,
  onClose,
  currentIllustration,
  currentImageUrl,
  onSave,
  questionLabel = 'Câu hỏi',
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'graph' | 'geometry'>(
    currentIllustration?.type === 'graph' 
      ? 'graph' 
      : currentIllustration?.type === 'geometry' 
      ? 'geometry' 
      : 'upload'
  );

  // Image Upload state
  const [uploadedImage, setUploadedImage] = useState<string>(
    currentImageUrl || currentIllustration?.imageUrl || ''
  );
  const [caption, setCaption] = useState<string>(currentIllustration?.caption || '');

  // Function Graph state
  const [graphType, setGraphType] = useState<'line' | 'parabola' | 'system'>(
    currentIllustration?.graphConfig?.type || 'parabola'
  );
  const [coeffA, setCoeffA] = useState<number>(currentIllustration?.graphConfig?.a ?? 1);
  const [coeffB, setCoeffB] = useState<number>(currentIllustration?.graphConfig?.b ?? -2);
  const [lineCoeffA, setLineCoeffA] = useState<number>(currentIllustration?.graphConfig?.lineA ?? 2);
  const [lineCoeffB, setLineCoeffB] = useState<number>(currentIllustration?.graphConfig?.lineB ?? 3);
  const [graphTitle, setGraphTitle] = useState<string>(
    currentIllustration?.graphConfig?.title || 'Đồ thị trên mặt phẳng tọa độ Oxy'
  );

  // Geometry Figure state
  const [geometryType, setGeometryType] = useState<GeometryFigureConfig['type']>(
    currentIllustration?.geometryConfig?.type || 'right_triangle'
  );
  const [geometryTitle, setGeometryTitle] = useState<string>(
    currentIllustration?.geometryConfig?.title || 'Hình 1: Tam giác ABC vuông tại A có đường cao AH'
  );
  const [geometryNotes, setGeometryNotes] = useState<string>(
    currentIllustration?.geometryConfig?.notes || ''
  );

  if (!isOpen) return null;

  // Handle local image file upload (converts to base64 data URL)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Kích thước ảnh tối đa là 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setUploadedImage(event.target.result as string);
        if (!caption) {
          setCaption(`Hình vẽ câu hỏi: ${file.name.replace(/\.[^/.]+$/, '')}`);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApply = () => {
    if (activeTab === 'upload') {
      if (!uploadedImage) {
        onSave(undefined, undefined);
      } else {
        const ill: QuestionIllustration = {
          type: 'image',
          imageUrl: uploadedImage,
          caption: caption.trim() || undefined,
        };
        onSave(ill, uploadedImage);
      }
    } else if (activeTab === 'graph') {
      const graphConfig: FunctionGraphConfig = {
        type: graphType,
        a: coeffA,
        b: coeffB,
        lineA: lineCoeffA,
        lineB: lineCoeffB,
        title: graphTitle.trim() || undefined,
        showGrid: true,
      };
      const ill: QuestionIllustration = {
        type: 'graph',
        graphConfig,
        caption: caption.trim() || graphTitle.trim() || undefined,
      };
      onSave(ill, undefined);
    } else if (activeTab === 'geometry') {
      const geometryConfig: GeometryFigureConfig = {
        type: geometryType,
        title: geometryTitle.trim() || undefined,
        notes: geometryNotes.trim() || undefined,
      };
      const ill: QuestionIllustration = {
        type: 'geometry',
        geometryConfig,
        caption: caption.trim() || geometryTitle.trim() || undefined,
      };
      onSave(ill, undefined);
    }
    onClose();
  };

  const handleRemoveIllustration = () => {
    onSave(undefined, undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div>
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-600" />
              Đưa lên & Hiển thị hình vẽ, đồ thị cho {questionLabel}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Hỗ trợ tải lên ảnh tự vẽ, sơ đồ hình học chuẩn THCS hoặc đồ thị hàm số trên hệ trục Oxy
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab selection */}
        <div className="flex border-b border-slate-200 bg-white px-5 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'upload'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Tải lên ảnh từ máy (PNG, JPG, SVG)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('graph')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'graph'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Tạo đồ thị hàm số (Oxy)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('geometry')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'geometry'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Hình vẽ hình học THCS chuẩn</span>
          </button>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* TAB 1: UPLOAD IMAGE */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-6 text-center bg-slate-50/50 hover:bg-indigo-50/20 transition-all">
                <input
                  type="file"
                  id="img-upload-input"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <label
                  htmlFor="img-upload-input"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shadow-xs">
                    <Upload className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-semibold text-slate-800">
                    Bấm để chọn file ảnh hoặc kéo thả vào đây
                  </span>
                  <span className="text-xs text-slate-500">
                    Hỗ trợ định dạng PNG, JPG, JPEG, SVG hoặc ảnh chụp đề bài (tối đa 5MB)
                  </span>
                </label>
              </div>

              {/* Uploaded Preview */}
              {uploadedImage && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                      Xem trước ảnh tải lên:
                    </span>
                    <button
                      type="button"
                      onClick={() => setUploadedImage('')}
                      className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1 font-medium"
                    >
                      <Trash2 className="w-3 h-3" />
                      Xóa ảnh
                    </button>
                  </div>
                  <div className="flex justify-center bg-white p-2 rounded-lg border border-slate-100">
                    <img
                      src={uploadedImage}
                      alt="Preview"
                      className="max-h-52 object-contain rounded"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: FUNCTION GRAPH */}
          {activeTab === 'graph' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'parabola', label: 'Parabol y = ax²', desc: 'Đỉnh O(0,0) (Toán 9)' },
                  { id: 'line', label: 'Đường thẳng y = ax + b', desc: 'Hàm số bậc nhất (Toán 9)' },
                  { id: 'system', label: 'Tương giao (P) và (d)', desc: 'Cắt nhau giữa Parabol & Đường thẳng' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setGraphType(item.id as any);
                      if (item.id === 'parabola') setGraphTitle('Đồ thị parabol y = x²');
                      else if (item.id === 'line') setGraphTitle('Đồ thị hàm số y = 2x - 2');
                      else setGraphTitle('Tương giao giữa (P): y = x² và (d): y = 2x + 3');
                    }}
                    className={`p-2.5 text-left rounded-xl border transition-all ${
                      graphType === item.id
                        ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-800">{item.label}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>

              {/* Coefficient controls */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                {(graphType === 'parabola' || graphType === 'system') && (
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Hệ số a của (P):</label>
                    <input
                      type="number"
                      step="0.5"
                      value={coeffA}
                      onChange={(e) => setCoeffA(parseFloat(e.target.value) || 1)}
                      className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-800 font-mono"
                    />
                  </div>
                )}
                {graphType === 'line' && (
                  <>
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">Hệ số a của (d):</label>
                      <input
                        type="number"
                        step="0.5"
                        value={coeffA}
                        onChange={(e) => setCoeffA(parseFloat(e.target.value) || 1)}
                        className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-800 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">Hệ số b của (d):</label>
                      <input
                        type="number"
                        step="0.5"
                        value={coeffB}
                        onChange={(e) => setCoeffB(parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-800 font-mono"
                      />
                    </div>
                  </>
                )}
                {graphType === 'system' && (
                  <>
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">Hệ số a của (d):</label>
                      <input
                        type="number"
                        step="0.5"
                        value={lineCoeffA}
                        onChange={(e) => setLineCoeffA(parseFloat(e.target.value) || 2)}
                        className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-800 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">Hệ số b của (d):</label>
                      <input
                        type="number"
                        step="0.5"
                        value={lineCoeffB}
                        onChange={(e) => setLineCoeffB(parseFloat(e.target.value) || 1)}
                        className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-800 font-mono"
                      />
                    </div>
                  </>
                )}
                <div className="col-span-2">
                  <label className="block text-slate-600 font-semibold mb-1">Tiêu đề đồ thị:</label>
                  <input
                    type="text"
                    value={graphTitle}
                    onChange={(e) => setGraphTitle(e.target.value)}
                    placeholder="VD: Đồ thị hàm số y = 2x - 3"
                    className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-800"
                  />
                </div>
              </div>

              {/* Live Graph Preview */}
              <div className="border border-slate-200 rounded-xl p-2 bg-slate-50 flex justify-center">
                <FunctionGraphView
                  config={{
                    type: graphType,
                    a: coeffA,
                    b: coeffB,
                    lineA: lineCoeffA,
                    lineB: lineCoeffB,
                    title: graphTitle,
                    showGrid: true,
                  }}
                  width={340}
                  height={220}
                />
              </div>
            </div>
          )}

          {/* TAB 3: GEOMETRY FIGURES */}
          {activeTab === 'geometry' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  {
                    id: 'right_triangle',
                    label: 'Tam giác vuông & Đường cao AH',
                    desc: 'Hệ thức lượng trong tam giác vuông (Toán 9)',
                  },
                  {
                    id: 'circle_tangents',
                    label: 'Đường tròn & 2 Tiếp tuyến cắt nhau',
                    desc: 'Tính chất tiếp tuyến AB, AC (Toán 9)',
                  },
                  {
                    id: 'inscribed_quad',
                    label: 'Tứ giác nội tiếp đường tròn',
                    desc: 'Tứ giác ABCD nội tiếp (O) (Toán 9)',
                  },
                  {
                    id: 'thales_triangle',
                    label: 'Định lý Thalès (MN // BC)',
                    desc: 'Đoạn thẳng tỉ lệ, tam giác đồng dạng (Toán 8)',
                  },
                  {
                    id: 'trapezoid',
                    label: 'Hình thang cân & Đường cao',
                    desc: 'Hình thang cân ABCD (Toán 8)',
                  },
                  {
                    id: 'cylinder_cone',
                    label: 'Hình nón / Hình trụ (Không gian)',
                    desc: 'Bán kính r, chiều cao h, đường sinh l (Toán 9)',
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setGeometryType(item.id as any);
                      setGeometryTitle(`Hình minh họa: ${item.label}`);
                    }}
                    className={`p-2.5 text-left rounded-xl border transition-all ${
                      geometryType === item.id
                        ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-800">{item.label}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>

              {/* Geometry Custom Title */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Tiêu đề hình vẽ:</label>
                  <input
                    type="text"
                    value={geometryTitle}
                    onChange={(e) => setGeometryTitle(e.target.value)}
                    placeholder="VD: Tam giác ABC vuông tại A có đường cao AH"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-800"
                  />
                </div>
              </div>

              {/* Live Geometry Preview */}
              <div className="border border-slate-200 rounded-xl p-2 bg-slate-50 flex justify-center">
                <GeometryFigureView
                  config={{
                    type: geometryType,
                    title: geometryTitle,
                    notes: geometryNotes,
                  }}
                  width={340}
                  height={220}
                />
              </div>
            </div>
          )}

          {/* Caption input for all tabs */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Chú thích kèm theo hình (Hiển thị dưới hình minh họa trong đề thi):
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="VD: Hình 1: Đồ thị hàm số y = 2x - 3 hoặc Hình vẽ bài hình học"
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Footer buttons */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between">
          <div>
            {(currentImageUrl || currentIllustration) && (
              <button
                type="button"
                onClick={handleRemoveIllustration}
                className="text-xs text-red-600 hover:text-red-700 font-semibold flex items-center gap-1.5 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Gỡ bỏ hình khỏi câu hỏi
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition-colors"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
            >
              <Check className="w-4 h-4" />
              Áp dụng hình vào câu hỏi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionIllustrationModal;
