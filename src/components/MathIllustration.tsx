import React, { useState } from 'react';
import { 
  QuestionIllustration, 
  FunctionGraphConfig, 
  GeometryFigureConfig 
} from '../types/exam';
import { ZoomIn, ZoomOut, Image as ImageIcon, TrendingUp, Compass } from 'lucide-react';
import { MathRenderer } from './MathRenderer';

interface MathIllustrationProps {
  illustration?: QuestionIllustration;
  imageUrl?: string;
  className?: string;
  caption?: string;
  maxHeight?: number | string;
}

/**
 * Renders SVG Coordinate Plane and Function Graphs (y = ax + b, y = ax^2, Intersections)
 */
export const FunctionGraphView: React.FC<{
  config: FunctionGraphConfig;
  width?: number;
  height?: number;
}> = ({ config, width = 360, height = 260 }) => {
  const {
    type,
    a = 1,
    b = 0,
    lineA,
    lineB,
    title,
    showGrid = true,
    highlightPoints = [],
  } = config;

  // Viewport mapping
  // Coordinate range: x in [-4, 4], y in [-4, 6] (or dynamic)
  const xMin = -4;
  const xMax = 4;
  const yMin = type === 'parabola' && a > 0 ? -1.5 : -4;
  const yMax = type === 'parabola' && a > 0 ? 6.5 : (type === 'parabola' && a < 0 ? 1.5 : 5);

  const scaleX = width / (xMax - xMin);
  const scaleY = height / (yMax - yMin);

  // Convert math coords (x, y) to SVG canvas coords
  const toSvgX = (x: number) => (x - xMin) * scaleX;
  const toSvgY = (y: number) => height - (y - yMin) * scaleY;

  const originX = toSvgX(0);
  const originY = toSvgY(0);

  // Generate grid ticks
  const xTicks = [-3, -2, -1, 1, 2, 3];
  const yTicks = [-3, -2, -1, 1, 2, 3, 4, 5].filter((y) => y >= yMin && y <= yMax);

  // Generate curve path for Parabola y = ax^2
  let parabolaPath = '';
  if (type === 'parabola' || type === 'system') {
    const points: string[] = [];
    const step = 0.1;
    for (let x = xMin; x <= xMax; x += step) {
      const y = a * x * x;
      if (y >= yMin - 1 && y <= yMax + 1) {
        points.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
      }
    }
    if (points.length > 0) {
      parabolaPath = `M ${points.join(' L ')}`;
    }
  }

  // Generate line path for Line y = ax + b (or secondary line in system)
  let linePath = '';
  const currentLineA = type === 'system' ? (lineA ?? 2) : a;
  const currentLineB = type === 'system' ? (lineB ?? 1) : (b ?? 0);

  if (type === 'line' || type === 'system') {
    const x1 = xMin;
    const y1 = currentLineA * x1 + currentLineB;
    const x2 = xMax;
    const y2 = currentLineA * x2 + currentLineB;
    linePath = `M ${toSvgX(x1).toFixed(1)},${toSvgY(y1).toFixed(1)} L ${toSvgX(x2).toFixed(1)},${toSvgY(y2).toFixed(1)}`;
  }

  return (
    <div className="flex flex-col items-center bg-white rounded-xl p-3 border border-slate-200 shadow-sm max-w-full overflow-hidden">
      {title && (
        <div className="text-xs font-semibold text-slate-700 mb-2 text-center flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
          <MathRenderer content={title} />
        </div>
      )}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible select-none max-w-full"
      >
        {/* Background grid */}
        {showGrid && (
          <g stroke="#e2e8f0" strokeWidth="0.75" strokeDasharray="3 3">
            {xTicks.map((x) => (
              <line key={`gx-${x}`} x1={toSvgX(x)} y1={0} x2={toSvgX(x)} y2={height} />
            ))}
            {yTicks.map((y) => (
              <line key={`gy-${y}`} x1={0} y1={toSvgY(y)} x2={width} y2={toSvgY(y)} />
            ))}
          </g>
        )}

        {/* Axes */}
        <g stroke="#475569" strokeWidth="1.5">
          {/* X axis */}
          <line x1={8} y1={originY} x2={width - 8} y2={originY} />
          {/* X arrow */}
          <polygon points={`${width - 4},${originY} ${width - 12},${originY - 4} ${width - 12},${originY + 4}`} fill="#475569" />

          {/* Y axis */}
          <line x1={originX} y1={height - 8} x2={originX} y2={8} />
          {/* Y arrow */}
          <polygon points={`${originX},${4} ${originX - 4},${12} ${originX + 4},${12}`} fill="#475569" />
        </g>

        {/* Axis Labels */}
        <text x={width - 14} y={originY + 16} fontSize="12" fontWeight="600" fill="#334155" fontStyle="italic">x</text>
        <text x={originX + 10} y={16} fontSize="12" fontWeight="600" fill="#334155" fontStyle="italic">y</text>
        <text x={originX - 12} y={originY + 14} fontSize="11" fontWeight="500" fill="#64748b">O</text>

        {/* Axis Ticks and numbers */}
        {xTicks.map((x) => (
          <g key={`tick-x-${x}`}>
            <line x1={toSvgX(x)} y1={originY - 3} x2={toSvgX(x)} y2={originY + 3} stroke="#475569" strokeWidth="1.2" />
            <text x={toSvgX(x)} y={originY + 14} fontSize="10" fill="#64748b" textAnchor="middle">{x}</text>
          </g>
        ))}
        {yTicks.map((y) => (
          <g key={`tick-y-${y}`}>
            <line x1={originX - 3} y1={toSvgY(y)} x2={originX + 3} y2={toSvgY(y)} stroke="#475569" strokeWidth="1.2" />
            <text x={originX - 10} y={toSvgY(y) + 3} fontSize="10" fill="#64748b" textAnchor="end">{y}</text>
          </g>
        ))}

        {/* Graph: Parabola */}
        {parabolaPath && (
          <path
            d={parabolaPath}
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}

        {/* Graph: Line */}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={type === 'system' ? '#dc2626' : '#2563eb'}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}

        {/* Highlight points & Projections */}
        {highlightPoints.map((pt, idx) => {
          const px = toSvgX(pt.x);
          const py = toSvgY(pt.y);
          return (
            <g key={`pt-${idx}`}>
              {/* Projection dashed lines */}
              <line x1={px} y1={py} x2={px} y2={originY} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
              <line x1={px} y1={py} x2={originX} y2={py} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
              {/* Point circle */}
              <circle cx={px} cy={py} r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
              {pt.label && (
                <text x={px + 6} y={py - 6} fontSize="11" fontWeight="bold" fill="#0f172a">{pt.label}</text>
              )}
            </g>
          );
        })}

        {/* In-chart equation badges */}
        {type === 'parabola' && (
          <text x={toSvgX(1.8)} y={toSvgY(a * 1.8 * 1.8) - 10} fontSize="11" fontWeight="bold" fill="#2563eb">
            {`y = ${a === 1 ? '' : a === -1 ? '-' : a}x²`}
          </text>
        )}
        {type === 'line' && (
          <text x={toSvgX(1.5)} y={toSvgY(a * 1.5 + (b || 0)) - 10} fontSize="11" fontWeight="bold" fill="#2563eb">
            {`y = ${a === 1 ? '' : a === -1 ? '-' : a}x ${b ? (b > 0 ? `+ ${b}` : `- ${Math.abs(b)}`) : ''}`}
          </text>
        )}
        {type === 'system' && (
          <>
            <text x={toSvgX(1.6)} y={toSvgY(a * 1.6 * 1.6) - 8} fontSize="10" fontWeight="bold" fill="#2563eb">
              (P): {`y = ${a === 1 ? '' : a}x²`}
            </text>
            <text x={toSvgX(-2.5)} y={toSvgY(currentLineA * -2.5 + currentLineB) - 8} fontSize="10" fontWeight="bold" fill="#dc2626">
              (d): {`y = ${currentLineA}x + ${currentLineB}`}
            </text>
          </>
        )}
      </svg>
    </div>
  );
};

/**
 * Renders Standard Geometry Figures for Vietnamese Secondary School Math
 */
export const GeometryFigureView: React.FC<{
  config: GeometryFigureConfig;
  width?: number;
  height?: number;
}> = ({ config, width = 360, height = 260 }) => {
  const { type, title, notes } = config;

  return (
    <div className="flex flex-col items-center bg-white rounded-xl p-3 border border-slate-200 shadow-sm max-w-full overflow-hidden">
      {title && (
        <div className="text-xs font-semibold text-slate-700 mb-2 text-center flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-emerald-600" />
          <MathRenderer content={title} />
        </div>
      )}

      {/* Render figure based on type */}
      {type === 'right_triangle' && (
        // Tam giác vuông ABC tại A có AH là đường cao
        <svg width={width} height={height} viewBox="0 0 360 250" className="max-w-full">
          {/* Triangle ABC: A=(120, 50), B=(40, 200), C=(320, 200) */}
          {/* Altitude AH: H=(120, 200) */}
          <polygon points="120,50 40,200 320,200" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
          <line x1="120" y1="50" x2="120" y2="200" stroke="#2563eb" strokeWidth="2" strokeDasharray="4 2" />

          {/* Right angle marker at A (120, 50) */}
          <path d="M 110,68 L 128,78 L 138,60" fill="none" stroke="#dc2626" strokeWidth="1.5" />

          {/* Right angle marker at H (120, 200) */}
          <rect x="120" y="186" width="14" height="14" fill="none" stroke="#2563eb" strokeWidth="1.5" />

          {/* Labels */}
          <text x="115" y="38" fontSize="13" fontWeight="bold" fill="#0f172a">A</text>
          <text x="22" y="212" fontSize="13" fontWeight="bold" fill="#0f172a">B</text>
          <text x="328" y="212" fontSize="13" fontWeight="bold" fill="#0f172a">C</text>
          <text x="116" y="218" fontSize="12" fontWeight="bold" fill="#2563eb">H</text>

          {/* Dimension indicators */}
          <text x="68" y="115" fontSize="11" fontStyle="italic" fill="#64748b">c</text>
          <text x="230" y="115" fontSize="11" fontStyle="italic" fill="#64748b">b</text>
          <text x="126" y="130" fontSize="11" fontStyle="italic" fill="#2563eb">h</text>
          <text x="80" y="215" fontSize="10" fontStyle="italic" fill="#64748b">c'</text>
          <text x="210" y="215" fontSize="10" fontStyle="italic" fill="#64748b">b'</text>
        </svg>
      )}

      {type === 'circle_tangents' && (
        // Đường tròn (O) và 2 tiếp tuyến AB, AC cắt nhau tại A
        <svg width={width} height={height} viewBox="0 0 360 250" className="max-w-full">
          {/* Circle center O=(230, 125), Radius=70 */}
          {/* Point A=(50, 125) */}
          {/* Tangency B=(188, 68), C=(188, 182) */}
          {/* Chord BC, segment OA, intersection H=(175, 125) */}
          <circle cx="230" cy="125" r="70" fill="#f0fdf4" stroke="#10b981" strokeWidth="2" />
          
          {/* Tangents AB and AC */}
          <line x1="50" y1="125" x2="188" y2="68" stroke="#1e293b" strokeWidth="2" />
          <line x1="50" y1="125" x2="188" y2="182" stroke="#1e293b" strokeWidth="2" />

          {/* Radii OB and OC */}
          <line x1="230" y1="125" x2="188" y2="68" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="230" y1="125" x2="188" y2="182" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 3" />

          {/* OA axis */}
          <line x1="50" y1="125" x2="230" y2="125" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="4 2" />

          {/* Chord BC */}
          <line x1="188" y1="68" x2="188" y2="182" stroke="#475569" strokeWidth="1.5" />

          {/* Right angles at B & C */}
          <circle cx="188" cy="68" r="3" fill="#1e293b" />
          <circle cx="188" cy="182" r="3" fill="#1e293b" />
          <circle cx="230" cy="125" r="3" fill="#059669" />
          <circle cx="50" cy="125" r="3" fill="#1e293b" />

          {/* Labels */}
          <text x="32" y="130" fontSize="13" fontWeight="bold" fill="#0f172a">A</text>
          <text x="185" y="55" fontSize="13" fontWeight="bold" fill="#0f172a">B</text>
          <text x="185" y="202" fontSize="13" fontWeight="bold" fill="#0f172a">C</text>
          <text x="238" y="130" fontSize="13" fontWeight="bold" fill="#059669">O</text>
          <text x="165" y="142" fontSize="11" fontWeight="bold" fill="#2563eb">H</text>
          <text x="210" y="92" fontSize="10" fontStyle="italic" fill="#059669">R</text>
        </svg>
      )}

      {type === 'inscribed_quad' && (
        // Tứ giác nội tiếp ABCD
        <svg width={width} height={height} viewBox="0 0 360 250" className="max-w-full">
          <circle cx="180" cy="125" r="85" fill="#f8fafc" stroke="#2563eb" strokeWidth="2" />
          {/* Vertices A=(120, 65), B=(245, 75), C=(240, 185), D=(115, 175) */}
          <polygon points="120,65 245,75 240,185 115,175" fill="none" stroke="#0f172a" strokeWidth="2" />
          <line x1="120" y1="65" x2="240" y2="185" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="245" y1="75" x2="115" y2="175" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 3" />

          {/* Points */}
          <circle cx="180" cy="125" r="3" fill="#2563eb" />
          <circle cx="120" cy="65" r="3" fill="#0f172a" />
          <circle cx="245" cy="75" r="3" fill="#0f172a" />
          <circle cx="240" cy="185" r="3" fill="#0f172a" />
          <circle cx="115" cy="175" r="3" fill="#0f172a" />

          {/* Labels */}
          <text x="105" y="58" fontSize="13" fontWeight="bold" fill="#0f172a">A</text>
          <text x="252" y="70" fontSize="13" fontWeight="bold" fill="#0f172a">B</text>
          <text x="248" y="198" fontSize="13" fontWeight="bold" fill="#0f172a">C</text>
          <text x="98" y="185" fontSize="13" fontWeight="bold" fill="#0f172a">D</text>
          <text x="185" y="140" fontSize="11" fontWeight="bold" fill="#2563eb">O</text>
        </svg>
      )}

      {type === 'thales_triangle' && (
        // Định lý Thalès: Tam giác ABC có MN // BC
        <svg width={width} height={height} viewBox="0 0 360 250" className="max-w-full">
          {/* Triangle ABC: A=(180, 40), B=(60, 210), C=(300, 210) */}
          {/* M on AB: M=(120, 125), N on AC: N=(240, 125) */}
          <polygon points="180,40 60,210 300,210" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
          <line x1="120" y1="125" x2="240" y2="125" stroke="#2563eb" strokeWidth="2.5" />

          {/* Parallel arrows */}
          <path d="M 175,121 L 183,125 L 175,129" fill="none" stroke="#2563eb" strokeWidth="2" />
          <path d="M 175,206 L 183,210 L 175,214" fill="none" stroke="#1e293b" strokeWidth="2" />

          {/* Labels */}
          <text x="175" y="30" fontSize="13" fontWeight="bold" fill="#0f172a">A</text>
          <text x="45" y="222" fontSize="13" fontWeight="bold" fill="#0f172a">B</text>
          <text x="306" y="222" fontSize="13" fontWeight="bold" fill="#0f172a">C</text>
          <text x="100" y="128" fontSize="12" fontWeight="bold" fill="#2563eb">M</text>
          <text x="248" y="128" fontSize="12" fontWeight="bold" fill="#2563eb">N</text>
        </svg>
      )}

      {type === 'trapezoid' && (
        // Hình thang cân ABCD (AB // CD)
        <svg width={width} height={height} viewBox="0 0 360 250" className="max-w-full">
          <polygon points="110,60 250,60 310,190 50,190" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
          {/* Heights AH & BK */}
          <line x1="110" y1="60" x2="110" y2="190" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="250" y1="60" x2="250" y2="190" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="3 3" />

          {/* Labels */}
          <text x="100" y="50" fontSize="13" fontWeight="bold" fill="#0f172a">A</text>
          <text x="250" y="50" fontSize="13" fontWeight="bold" fill="#0f172a">B</text>
          <text x="318" y="200" fontSize="13" fontWeight="bold" fill="#0f172a">C</text>
          <text x="35" y="200" fontSize="13" fontWeight="bold" fill="#0f172a">D</text>
          <text x="105" y="206" fontSize="11" fontWeight="bold" fill="#2563eb">H</text>
          <text x="245" y="206" fontSize="11" fontWeight="bold" fill="#2563eb">K</text>
        </svg>
      )}

      {type === 'cylinder_cone' && (
        // Hình nón / Hình trụ không gian
        <svg width={width} height={height} viewBox="0 0 360 250" className="max-w-full">
          {/* Apex S=(180, 40), Base Center O=(180, 200), Radius=75 */}
          <path d="M 180,40 L 105,200 A 75 25 0 0 0 255 200 Z" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
          {/* Dashed back ellipse */}
          <path d="M 105,200 A 75 25 0 0 1 255 200" fill="none" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="4 3" />
          {/* Height SO */}
          <line x1="180" y1="40" x2="180" y2="200" stroke="#dc2626" strokeWidth="1.8" strokeDasharray="3 3" />
          {/* Radius OA */}
          <line x1="180" y1="200" x2="255" y2="200" stroke="#16a34a" strokeWidth="1.8" />

          {/* Labels */}
          <text x="175" y="32" fontSize="13" fontWeight="bold" fill="#0f172a">S</text>
          <text x="168" y="214" fontSize="12" fontWeight="bold" fill="#0f172a">O</text>
          <text x="260" y="205" fontSize="12" fontWeight="bold" fill="#0f172a">A</text>
          <text x="185" y="125" fontSize="11" fontStyle="italic" fill="#dc2626">h</text>
          <text x="210" y="194" fontSize="11" fontStyle="italic" fill="#16a34a">r</text>
          <text x="228" y="115" fontSize="11" fontStyle="italic" fill="#2563eb">l</text>
        </svg>
      )}

      {notes && (
        <div className="text-[11px] text-slate-500 mt-2 text-center italic">
          {notes}
        </div>
      )}
    </div>
  );
};

/**
 * Universal Question Illustration Component
 * Displays attached images, function graphs (Oxy), or geometry figures clearly with caption & zoom.
 */
export const MathIllustration: React.FC<MathIllustrationProps> = ({
  illustration,
  imageUrl,
  className = '',
  caption,
  maxHeight = 320,
}) => {
  const [isZoomed, setIsZoomed] = useState(false);

  // Determine illustration source
  const finalImage = imageUrl || illustration?.imageUrl;
  const graphConfig = illustration?.graphConfig;
  const geometryConfig = illustration?.geometryConfig;
  const finalCaption = caption || illustration?.caption;

  if (!finalImage && !graphConfig && !geometryConfig) {
    return null;
  }

  return (
    <div className={`my-3 flex flex-col items-center select-none ${className}`}>
      {/* 1. Uploaded Image */}
      {finalImage && (
        <div className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-50 p-1 shadow-sm max-w-full">
          <img
            src={finalImage}
            alt={finalCaption || 'Hình vẽ / Đồ thị câu hỏi toán học'}
            className="rounded-lg object-contain transition-transform duration-200"
            style={{ maxHeight: isZoomed ? '600px' : maxHeight }}
          />
          <button
            type="button"
            onClick={() => setIsZoomed(!isZoomed)}
            className="absolute top-2 right-2 bg-slate-900/75 hover:bg-slate-900 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs shadow-md"
            title={isZoomed ? 'Thu nhỏ' : 'Phóng to'}
          >
            {isZoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
            <span className="text-[10px] pr-0.5">{isZoomed ? 'Thu nhỏ' : 'Xem rõ'}</span>
          </button>
        </div>
      )}

      {/* 2. Function Graph */}
      {graphConfig && <FunctionGraphView config={graphConfig} />}

      {/* 3. Geometry Figure */}
      {geometryConfig && <GeometryFigureView config={geometryConfig} />}

      {/* Caption */}
      {finalCaption && (
        <div className="mt-2 text-xs text-slate-600 font-medium text-center bg-slate-50 px-3 py-1 rounded-full border border-slate-200/80">
          <MathRenderer content={finalCaption} />
        </div>
      )}
    </div>
  );
};

export default MathIllustration;
