import React, { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { downloadDXFFile } from '../services/dxfExporter';
import { exportMultiPageTechnicalDrawingPDF } from '../services/pdfDrawingExporter';

export interface ScreenDrawingProps {
  brandName: string;
  sceneName: string;
  pitch: string;
  widthCols: number;
  heightRows: number;
  unitW: number; // in meters (0.5 or 0.32)
  unitH: number; // in meters (0.5 or 0.16)
  totalWidthM: string;
  totalHeightM: string;
  totalArea: string;
  resW: number;
  resH: number;
  totalUnits: number;
  isRental: boolean;
  isCabinet?: boolean;
  isSigmaCabinet?: boolean;
  cabinetModuleCols?: number;
  cabinetModuleRows?: number;
  processor: string;
  powerSupply: string;
  totalWeightKg: string;
  powerMaxW: string;
  receivingCardQty: number;
  receivingCardModel?: string;
  receivingCardMaxW?: number;
  receivingCardMaxH?: number;
  powerSupplyQty?: number;
  measurementUnit?: 'm' | 'ft' | 'in' | 'mm';
}

type ViewMode = 'front' | 'top' | 'side' | 'data' | 'power' | 'cabinet_spec';
type ThemeMode = 'blueprint' | 'dark' | 'clean';

export const ScreenDrawingStudio: React.FC<ScreenDrawingProps> = (props) => {
  const [viewMode, setViewMode] = useState<ViewMode>('front');
  const effectiveViewMode: ViewMode = (!props.isSigmaCabinet && viewMode === 'cabinet_spec') ? 'front' : viewMode;
  const [themeMode, setThemeMode] = useState<ThemeMode>('blueprint');
  const [showDimensions] = useState(true);
  const [showHumanScale] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Unit length formatter
  const formatLengthWithUnit = (meters: number) => {
    const unit = props.measurementUnit || 'm';
    if (unit === 'ft') return `${(meters * 3.28084).toFixed(2)} ft`;
    if (unit === 'in') return `${(meters * 39.3701).toFixed(1)} in`;
    if (unit === 'mm') return `${Math.round(meters * 1000)} mm`;
    return `${meters.toFixed(2)} m`;
  };

  // Exact millimeter calculations
  const totalWidthMm = Math.round(Number(props.totalWidthM) * 1000);
  const totalHeightMm = Math.round(Number(props.totalHeightM) * 1000);
  const unitWidthMm = Math.round(props.unitW * 1000);
  const unitHeightMm = Math.round(props.unitH * 1000);
  const isCabinetMode = Boolean(props.isCabinet || props.isRental || props.isSigmaCabinet);
  const subCols = props.isSigmaCabinet ? (props.cabinetModuleCols || 2) : 1;
  const subRows = props.isSigmaCabinet ? (props.cabinetModuleRows || 3) : 1;
  const modUnitW = Math.round(unitWidthMm / subCols);
  const modUnitH = Math.round(unitHeightMm / subRows);
  const isDenseGrid = props.widthCols > 8 || props.heightRows > 8;
  const isUltraDenseGrid = props.widthCols > 14 || props.heightRows > 12;
  const structureSpecText = props.isSigmaCabinet
    ? `74mm Depth (57mm Body) | 4-Dia9.0 (580x432) / 4-M8`
    : '80mm Depth | GI Sheet 2mm + MS Tube 40x20 & 50x25mm';

  // Themes palette
  const themeStyles = {
    blueprint: {
      bg: '#0f172a',
      gridBorder: '#38bdf8',
      gridFill: '#1e293b',
      textMain: '#f8fafc',
      textSub: '#94a3b8',
      dimLine: '#38bdf8',
      dataCable: '#ef4444',
      powerCable: '#f59e0b',
      cardColor: '#10b981',
      frameColor: '#64748b',
      giSheet: '#2563eb',
      msTube40: '#f59e0b',
      msTube50: '#d946ef',
      magnetColor: '#ef4444'
    },
    dark: {
      bg: '#050505',
      gridBorder: '#333333',
      gridFill: '#111111',
      textMain: '#ffffff',
      textSub: '#888888',
      dimLine: '#cbd5e1',
      dataCable: '#ff4d4d',
      powerCable: '#ffb84d',
      cardColor: '#059669',
      frameColor: '#444444',
      giSheet: '#2563eb',
      msTube40: '#f59e0b',
      msTube50: '#c026d3',
      magnetColor: '#dc2626'
    },
    clean: {
      bg: '#ffffff',
      gridBorder: '#1e293b',
      gridFill: '#f8fafc',
      textMain: '#0f172a',
      textSub: '#64748b',
      dimLine: '#0284c7',
      dataCable: '#dc2626',
      powerCable: '#d97706',
      cardColor: '#059669',
      frameColor: '#94a3b8',
      giSheet: '#2563eb',
      msTube40: '#d97706',
      msTube50: '#c026d3',
      magnetColor: '#b91c1c'
    }
  };

  const currentTheme = themeStyles[themeMode];

  // PDF Export Handler (Captures Pre-rendered Views for 100% Complete 4-Page PDF)
  const handlePDFExport = async () => {
    setIsExporting(true);

    await exportMultiPageTechnicalDrawingPDF(
      {
        filename: `${props.brandName.replace(/\s+/g, '_')}_Complete_Drawing_P${props.pitch}_${props.totalWidthM}x${props.totalHeightM}m.pdf`,
        projectInfo: {
          brandName: props.brandName,
          sceneName: props.sceneName,
          pitch: props.pitch,
          widthCols: props.widthCols,
          heightRows: props.heightRows,
          totalWidthM: props.totalWidthM,
          totalHeightM: props.totalHeightM,
          resW: props.resW,
          resH: props.resH,
          totalUnits: props.totalUnits,
          processor: props.processor,
          powerSupply: props.powerSupply,
          totalWeightKg: props.totalWeightKg,
          powerMaxW: props.powerMaxW,
          receivingCardQty: props.receivingCardQty,
          receivingCardModel: props.receivingCardModel,
          structureSpec: structureSpecText
        }
      },
      [
        { title: '01: Front Elevation', elementId: 'export-view-front' },
        { title: props.isSigmaCabinet ? '02: Top View (74.0mm Cabinet)' : '02: Top View (80mm Section)', elementId: 'export-view-top' },
        { title: props.isSigmaCabinet ? '03: Side View (74.0mm Cabinet)' : '03: Side View (80mm Section)', elementId: 'export-view-side' },
        { title: '04: Data Signal Wiring Diagram', elementId: 'export-view-data' },
        { title: '05: Power Distribution Diagram', elementId: 'export-view-power' },
        ...(props.isSigmaCabinet ? [{ title: '06: 640x480 Cabinet Mechanical & Rear Mounting Drawing', elementId: 'export-view-cabinet-spec' }] : [])
      ]
    );

    setIsExporting(false);
  };

  // DXF CAD Export Handler
  const handleDXFExport = () => {
    downloadDXFFile({
      brandName: props.brandName,
      sceneName: props.sceneName,
      pitch: props.pitch,
      widthCols: props.widthCols,
      heightRows: props.heightRows,
      unitWidthMm: unitWidthMm,
      unitHeightMm: unitHeightMm,
      totalWidthM: props.totalWidthM,
      totalHeightM: props.totalHeightM,
      resW: props.resW,
      resH: props.resH,
      totalUnits: props.totalUnits,
      isSigmaCabinet: props.isSigmaCabinet,
      cabinetModuleCols: props.isSigmaCabinet ? subCols : undefined,
      cabinetModuleRows: props.isSigmaCabinet ? subRows : undefined,
      structureLabel: props.isSigmaCabinet ? `Sigma 640x480 Cabinet 74mm Depth (57mm Body) - 4-Dia9.0 (580x432) / 4-M8 (580x408)` : undefined
    });
  };

  // ----------------------------------------------------------------------
  // VIEW RENDERERS (Reusable for UI & PDF Export)
  // ----------------------------------------------------------------------

  // 01: FRONT ELEVATION
  const renderFrontViewContent = (theme: typeof currentTheme, showDims: boolean, showHuman: boolean) => (
    <div style={{ position: 'relative', width: '100%', maxWidth: '850px', margin: '30px auto' }}>
      {/* Top Dimension Line (Width) */}
      {showDims && (
        <div style={{ position: 'absolute', top: '-40px', left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: '0.8rem', color: theme.dimLine, fontWeight: 'bold', marginBottom: '2px' }}>
            W: {formatLengthWithUnit(Number(props.totalWidthM))} ({totalWidthMm} mm) - {props.resW} px
          </div>
          <div style={{ width: '100%', borderBottom: `1.5px dashed ${theme.dimLine}`, position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, top: '-5px', width: '2px', height: '10px', background: theme.dimLine }} />
            <div style={{ position: 'absolute', right: 0, top: '-5px', width: '2px', height: '10px', background: theme.dimLine }} />
          </div>
        </div>
      )}

      {/* Right Dimension Line (Height) */}
      {showDims && (
        <div style={{ position: 'absolute', right: '-130px', top: 0, bottom: 0, width: '110px', display: 'flex', alignItems: 'center' }}>
          <div style={{ height: '100%', borderRight: `1.5px dashed ${theme.dimLine}`, position: 'relative', marginRight: '10px' }}>
            <div style={{ position: 'absolute', top: 0, right: '-5px', width: '10px', height: '2px', background: theme.dimLine }} />
            <div style={{ position: 'absolute', bottom: 0, right: '-5px', width: '10px', height: '2px', background: theme.dimLine }} />
          </div>
          <div style={{ fontSize: '0.8rem', color: theme.dimLine, fontWeight: 'bold', whiteSpace: 'nowrap' }}>
            H: {formatLengthWithUnit(Number(props.totalHeightM))} <br/>
            ({totalHeightMm} mm) <br/>
            {props.resH} px
          </div>
        </div>
      )}

      {/* Screen Grid Container */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: `repeat(${props.widthCols}, 1fr)`,
        width: '100%',
        aspectRatio: `${props.totalWidthM} / ${props.totalHeightM}`,
        background: theme.gridFill,
        border: `2px solid ${theme.textMain}`,
        boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
        position: 'relative'
      }}>
        {Array.from({ length: props.totalUnits }).map((_, idx) => {
          return (
            <div 
              key={idx} 
              style={{ 
                borderRight: props.isSigmaCabinet ? `1.5px solid ${theme.gridBorder}` : `1px dashed ${theme.gridBorder}`, 
                borderBottom: props.isSigmaCabinet ? `1.5px solid ${theme.gridBorder}` : `1px dashed ${theme.gridBorder}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {props.isSigmaCabinet && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'grid',
                  gridTemplateColumns: `repeat(${subCols}, 1fr)`,
                  gridTemplateRows: `repeat(${subRows}, 1fr)`,
                  pointerEvents: 'none'
                }}>
                  {Array.from({ length: subCols * subRows }).map((_, mIdx) => (
                    <div key={mIdx} style={{ borderRight: `1px dashed ${theme.gridBorder}`, borderBottom: `1px dashed ${theme.gridBorder}`, opacity: 0.45 }} />
                  ))}
                </div>
              )}
              {props.widthCols <= 18 && (
                <span style={{
                  fontSize: isUltraDenseGrid ? '0.42rem' : (isDenseGrid ? '0.5rem' : '0.6rem'),
                  color: theme.textSub,
                  position: 'relative',
                  zIndex: 1,
                  fontWeight: props.isSigmaCabinet ? 'bold' : 'normal',
                  whiteSpace: 'nowrap',
                  lineHeight: 1.1
                }}>
                  {unitWidthMm}x{unitHeightMm}
                </span>
              )}
              {props.isSigmaCabinet && !isDenseGrid && (
                <span style={{ fontSize: '0.46rem', color: theme.dimLine, position: 'relative', zIndex: 1, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
                  {subCols * subRows}× {modUnitW}x{modUnitH}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {showHuman && (
        <div style={{ position: 'absolute', left: '-50px', bottom: '0px', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0.6 }}>
          <svg width="24" height="60" viewBox="0 0 24 60" fill="none" stroke={theme.textSub} strokeWidth="1.5">
            <circle cx="12" cy="8" r="6" />
            <line x1="12" y1="14" x2="12" y2="36" />
            <line x1="4" y1="20" x2="20" y2="20" />
            <line x1="12" y1="36" x2="6" y2="58" />
            <line x1="12" y1="36" x2="18" y2="58" />
          </svg>
          <span style={{ fontSize: '0.65rem', color: theme.textSub }}>Human (1.75m)</span>
        </div>
      )}
    </div>
  );

  // 02: TOP VIEW (74.0mm Cabinet Section for Sigma 640x480, or 80mm Structure Section)
  const renderTopViewContent = (theme: typeof currentTheme) => {
    if (props.isSigmaCabinet) {
      const cabSpan = 500 / props.widthCols;
      // True-to-scale slim 74.0mm depth (57.0mm body + 17.0mm front module), clamped for legibility on wide walls
      const totalDepthPx = Math.max(8, Math.min(24, (74 / Math.max(totalWidthMm, 640)) * 500));
      const bodyDepthPx = totalDepthPx * (57 / 74);
      const modDepthPx = totalDepthPx - bodyDepthPx;
      const topY = 122;
      const modY = topY + bodyDepthPx;
      const botY = topY + totalDepthPx;
      const midY = topY + totalDepthPx / 2;

      return (
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '30px auto', width: '100%', maxWidth: '820px' }}>
          <svg viewBox="0 0 760 295" style={{ width: '100%', height: 'auto', background: 'transparent' }}>
            <defs>
              <marker id={`arrowTopSig_${theme.bg.replace('#','')}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill={theme.textMain} />
              </marker>
            </defs>

            {/* 1. 57.0mm Cabinet Frame Body (Rear Section) */}
            <rect x="120" y={topY} width="500" height={bodyDepthPx} fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.2" />
            {Array.from({ length: props.widthCols }).map((_, c) => {
              const cx = 120 + c * cabSpan;
              return (
                <g key={c}>
                  {/* Cabinet joint divider */}
                  {c > 0 && <line x1={cx} y1={topY} x2={cx} y2={botY} stroke={theme.gridBorder} strokeWidth="1.1" />}
                  {/* Top center recessed latch */}
                  <line x1={cx + cabSpan * 0.4} y1={topY} x2={cx + cabSpan * 0.6} y2={topY} stroke={theme.gridBorder} strokeWidth="1.8" />
                </g>
              );
            })}

            {/* 2. 17.0mm Front LED Modules (320x160mm) */}
            <rect x="120" y={modY} width="500" height={modDepthPx} fill="#1e3a5f" stroke={theme.gridBorder} strokeWidth="1" />
            {Array.from({ length: props.widthCols * subCols }).map((_, m) => {
              const mx = 120 + m * (500 / (props.widthCols * subCols));
              return <line key={m} x1={mx} y1={modY} x2={mx} y2={botY} stroke={theme.gridBorder} strokeWidth="0.6" strokeDasharray="1.5,1" />;
            })}

            {/* Total Width Dimension Line */}
            <line x1="120" y1="68" x2="620" y2="68" stroke={theme.gridBorder} strokeWidth="1.4" />
            <line x1="120" y1="58" x2="120" y2="78" stroke={theme.gridBorder} strokeWidth="1.4" />
            <line x1="620" y1="58" x2="620" y2="78" stroke={theme.gridBorder} strokeWidth="1.4" />
            <text x="370" y="58" fill={theme.gridBorder} fontSize="14.5" fontWeight="bold" textAnchor="middle">
              {totalWidthMm} mm ({props.totalWidthM} m) — {props.widthCols} × {unitWidthMm}mm Cabinets
            </text>

            {/* 57.0mm Body Depth Line (Right) */}
            <line x1="622" y1={topY} x2="640" y2={topY} stroke={theme.textSub} strokeWidth="0.9" strokeDasharray="2,2" />
            <line x1="622" y1={modY} x2="640" y2={modY} stroke={theme.textSub} strokeWidth="0.9" strokeDasharray="2,2" />
            <line x1="636" y1={topY} x2="636" y2={modY} stroke={theme.textSub} strokeWidth="1.4" />
            <line x1="632" y1={topY} x2="640" y2={topY} stroke={theme.textSub} strokeWidth="1.3" />
            <line x1="632" y1={modY} x2="640" y2={modY} stroke={theme.textSub} strokeWidth="1.3" />
            <text x="646" y={topY + bodyDepthPx / 2 + 4} fill={theme.textMain} fontSize="11" fontWeight="bold">57.0 mm Body</text>

            {/* 74.0mm Total Depth Line (Left) */}
            <line x1="100" y1={topY} x2="118" y2={topY} stroke={theme.gridBorder} strokeWidth="0.9" strokeDasharray="2,2" />
            <line x1="100" y1={botY} x2="118" y2={botY} stroke={theme.gridBorder} strokeWidth="0.9" strokeDasharray="2,2" />
            <line x1="104" y1={topY} x2="104" y2={botY} stroke={theme.gridBorder} strokeWidth="1.4" />
            <line x1="100" y1={topY} x2="108" y2={topY} stroke={theme.gridBorder} strokeWidth="1.3" />
            <line x1="100" y1={botY} x2="108" y2={botY} stroke={theme.gridBorder} strokeWidth="1.3" />
            <text x="94" y={midY + 1} fill={theme.gridBorder} fontSize="11.5" fontWeight="bold" textAnchor="end">74.0 mm</text>
            <text x="94" y={midY + 13} fill={theme.textSub} fontSize="9.5" textAnchor="end">Total Depth</text>

            {/* Clean Leader Callouts */}
            <line x1="230" y1="194" x2="230" y2={botY + 2} stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowTopSig_${theme.bg.replace('#','')})`} />
            <text x="230" y="211" textAnchor="middle" fill={theme.textMain} fontSize="12.5" fontWeight="500">
              P{props.pitch} LED Modules ({modUnitW}×{modUnitH}mm · 17mm)
            </text>

            <line x1="510" y1="230" x2="510" y2={topY + bodyDepthPx / 2} stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowTopSig_${theme.bg.replace('#','')})`} />
            <text x="510" y="247" textAnchor="middle" fill={theme.textMain} fontSize="12.5" fontWeight="500">
              57.0mm Cabinet Body (4-Ø9.0 / 4-M8 Rear Mount)
            </text>

            <text x="370" y="280" fill={theme.textSub} fontSize="11.5" textAnchor="middle" fontWeight="bold">
              02: TOP VIEW — 640×480mm CABINET PROFILE (74.0mm TOTAL DEPTH / 57.0mm BODY)
            </text>
          </svg>
        </div>
      );
    }

    return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '30px auto', width: '100%', maxWidth: '820px' }}>
      <svg viewBox="0 0 760 400" style={{ width: '100%', height: 'auto', background: 'transparent' }}>
        <defs>
          <pattern id={`msTubeHatchTop_${theme.bg.replace('#','')}`} width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="6" stroke={theme.textMain} strokeWidth="0.8" opacity="0.5" />
          </pattern>
          <marker id={`arrowTop_${theme.bg.replace('#','')}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={theme.textMain} />
          </marker>
        </defs>

        {/* 1. MS Tube 50x25mm (Rear Layer) */}
        <rect x="120" y="140" width="500" height="8" fill={`url(#msTubeHatchTop_${theme.bg.replace('#','')})`} stroke={theme.textMain} strokeWidth="1" />

        {/* 2. MS Tube 40x20mm (Subframe Layer) */}
        <rect x="120" y="148" width="500" height="6" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1" />
        {Array.from({ length: props.widthCols + 1 }).map((_, i) => (
          <line key={i} x1={120 + i * (500 / props.widthCols)} y1="148" x2={120 + i * (500 / props.widthCols)} y2="154" stroke={theme.textMain} strokeWidth="0.8" />
        ))}

        {/* 3. GI Sheet 2mm */}
        <rect x="120" y="154" width="500" height="2" fill="#2563eb" stroke="#38bdf8" strokeWidth="0.8" />

        {/* 4. Module Magnet Stud Pins (GI Sheet Side Mount) */}
        {Array.from({ length: props.widthCols * 2 }).map((_, m) => {
          const studX = 120 + (m + 0.5) * (500 / (props.widthCols * 2));
          return (
            <g key={m} transform={`translate(${studX}, 156)`}>
              <rect x="-2.5" y="0" width="5" height="3" fill={theme.magnetColor} stroke="#fff" strokeWidth="0.4" />
              <line x1="0" y1="3" x2="0" y2="6" stroke={theme.textMain} strokeWidth="1" />
            </g>
          );
        })}

        {/* 5. LED Modules */}
        <rect x="120" y="162" width="500" height="8" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1" />
        {Array.from({ length: props.widthCols }).map((_, c) => (
          <g key={c}>
            <line x1={120 + c * (500 / props.widthCols)} y1="162" x2={120 + c * (500 / props.widthCols)} y2="170" stroke={theme.textMain} strokeWidth="1" />
            <text x={120 + (c + 0.5) * (500 / props.widthCols)} y="180" fill={theme.textMain} fontSize="8" textAnchor="middle" fontWeight="bold">
              C{c + 1}
            </text>
          </g>
        ))}

        {/* Width Dimension Line */}
        <line x1="120" y1="90" x2="620" y2="90" stroke="#22c55e" strokeWidth="1.5" />
        <line x1="120" y1="80" x2="120" y2="100" stroke="#22c55e" strokeWidth="1.5" />
        <line x1="620" y1="80" x2="620" y2="100" stroke="#22c55e" strokeWidth="1.5" />
        <line x1="113" y1="97" x2="127" y2="83" stroke="#22c55e" strokeWidth="2" />
        <line x1="613" y1="97" x2="627" y2="83" stroke="#22c55e" strokeWidth="2" />
        <text x="370" y="80" fill="#22c55e" fontSize="15" fontWeight="bold" textAnchor="middle">
          {totalWidthMm} mm ({props.totalWidthM} m)
        </text>

        {/* 80mm Depth Line */}
        <line x1="635" y1="140" x2="635" y2="170" stroke="#38bdf8" strokeWidth="1.5" />
        <line x1="628" y1="140" x2="642" y2="140" stroke="#38bdf8" strokeWidth="1.5" />
        <line x1="628" y1="170" x2="642" y2="170" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="648" y="158" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="start">
          80 mm Depth
        </text>

        {/* Stepped Leader Callouts */}
        <line x1="160" y1="215" x2="160" y2="171" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowTop_${theme.bg.replace('#','')})`} />
        <text x="160" y="232" textAnchor="middle" fill={theme.textMain} fontSize="12.5" fontWeight="500">
          {props.isSigmaCabinet
            ? `P${props.pitch} LED Module (${modUnitW}x${modUnitH}mm)`
            : `P${props.pitch} LED Module (${unitWidthMm}x${unitHeightMm}mm)`}
        </text>

        <line x1="300" y1="255" x2="300" y2="157" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowTop_${theme.bg.replace('#','')})`} />
        <text x="300" y="272" textAnchor="middle" fill={theme.textMain} fontSize="12.5" fontWeight="500">
          {props.isSigmaCabinet
            ? `Sigma Mild Steel Cabinet (${unitWidthMm}x${unitHeightMm}mm)`
            : 'Laser Cut GI Sheet 2mm'}
        </text>

        <line x1="440" y1="295" x2="440" y2="152" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowTop_${theme.bg.replace('#','')})`} />
        <text x="440" y="312" textAnchor="middle" fill={theme.textMain} fontSize="12.5" fontWeight="500">
          MS Tube 40x20mm
        </text>

        <line x1="570" y1="335" x2="570" y2="145" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowTop_${theme.bg.replace('#','')})`} />
        <text x="570" y="352" textAnchor="middle" fill={theme.textMain} fontSize="12.5" fontWeight="500">
          MS Tube 50x25mm
        </text>

        <text x="370" y="385" fill={theme.textSub} fontSize="12" textAnchor="middle" fontWeight="bold">
          02: TOP VIEW - TOTAL {props.widthCols} {isCabinetMode ? 'CABINET' : 'MODULE'} COLUMNS ({totalWidthMm} mm)
        </text>
      </svg>
    </div>
    );
  };

  // 03: SIDE VIEW (74.0mm Cabinet Section for Sigma 640x480, or 80mm Structure Section)
  const renderSideViewContent = (theme: typeof currentTheme) => {
    if (props.isSigmaCabinet) {
      const cabH = 380 / props.heightRows;
      // True-to-scale slim 74.0mm depth (57.0mm body + 17.0mm front module), clamped for legibility
      const sideTotalDepthPx = Math.max(10, Math.min(26, (74 / Math.max(totalHeightMm, 480)) * 380));
      const sideBodyDepthPx = sideTotalDepthPx * (57 / 74);
      const sideModDepthPx = sideTotalDepthPx - sideBodyDepthPx;
      const bodyX = 446;
      const modX = bodyX + sideBodyDepthPx;
      const frontX = bodyX + sideTotalDepthPx;
      const bodyMidX = bodyX + sideBodyDepthPx / 2;
      const portW = Math.max(4, Math.min(9, sideBodyDepthPx * 0.45));

      return (
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '30px auto', width: '100%', maxWidth: '750px' }}>
          <svg viewBox="0 0 700 490" style={{ width: '100%', height: 'auto', background: 'transparent' }}>
            <defs>
              <marker id={`arrowSideSig_${theme.bg.replace('#','')}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill={theme.textMain} />
              </marker>
            </defs>

            {/* Top Depth Dimensions: 74.0mm Total & 57.0mm Body */}
            <line x1={bodyX} y1="22" x2={frontX} y2="22" stroke={theme.gridBorder} strokeWidth="1.4" />
            <line x1={bodyX} y1="16" x2={bodyX} y2="54" stroke={theme.gridBorder} strokeWidth="0.9" strokeDasharray="3,2" />
            <line x1={frontX} y1="16" x2={frontX} y2="54" stroke={theme.gridBorder} strokeWidth="0.9" strokeDasharray="3,2" />
            <text x={bodyX + sideTotalDepthPx / 2} y="15" fill={theme.gridBorder} fontSize="11.5" fontWeight="bold" textAnchor="middle">74.0 mm</text>

            <line x1={bodyX} y1="42" x2={modX} y2="42" stroke={theme.textSub} strokeWidth="1.4" />
            <line x1={modX} y1="36" x2={modX} y2="54" stroke={theme.textSub} strokeWidth="0.9" strokeDasharray="2,2" />
            <text x={bodyX - 8} y="45" fill={theme.textMain} fontSize="10" fontWeight="bold" textAnchor="end">57.0 mm Body</text>

            {/* Top Locating Pin */}
            <rect x={bodyMidX - 2} y="51" width="4" height="5" rx="0.8" fill={theme.textSub} />

            {/* 57.0mm Cabinet Body (Rear) */}
            <rect x={bodyX} y="56" width={sideBodyDepthPx} height="380" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.2" />
            {/* 17.0mm Front LED Modules */}
            <rect x={modX} y="56" width={sideModDepthPx} height="380" fill={theme.bg} stroke={theme.gridBorder} strokeWidth="1.1" />

            {/* Per-cabinet joints, 3x160mm module divisions, side lock holes */}
            {Array.from({ length: props.heightRows }).map((_, r) => {
              const cy = 56 + r * cabH;
              const midY = cy + cabH / 2;
              return (
                <g key={r}>
                  {r > 0 && <line x1={bodyX} y1={cy} x2={frontX} y2={cy} stroke={theme.gridBorder} strokeWidth="1.2" />}
                  {/* Module subdivisions inside each cabinet */}
                  {Array.from({ length: subRows - 1 }).map((_, sr) => {
                    const modLineY = cy + (sr + 1) * (cabH / subRows);
                    return <line key={sr} x1={modX} y1={modLineY} x2={frontX} y2={modLineY} stroke={theme.gridBorder} strokeWidth="0.6" strokeDasharray="1.5,1" />;
                  })}
                  {/* Side Signal Port recess (clean monochrome CAD outline) */}
                  <rect x={bodyMidX - portW / 2} y={midY - Math.min(10, cabH * 0.12)} width={portW} height={Math.min(20, cabH * 0.24)} rx="1" fill="none" stroke={theme.textSub} strokeWidth="1" />
                  {/* Top & Bottom Side Alignment / Lock Holes */}
                  <circle cx={bodyMidX} cy={cy + cabH * 0.16} r="1.6" fill="none" stroke={theme.textSub} strokeWidth="0.9" />
                  <circle cx={bodyMidX} cy={cy + cabH * 0.84} r="1.6" fill="none" stroke={theme.textSub} strokeWidth="0.9" />
                </g>
              );
            })}

            {/* Clean, Widely Spaced Leader Callouts (Zero Overlap at Any Row Count) */}
            <line x1="370" y1="130" x2={modX + sideModDepthPx / 2} y2="130" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowSideSig_${theme.bg.replace('#','')})`} />
            <text x="360" y="134" textAnchor="end" fill={theme.textMain} fontSize="13.5" fontWeight="500">
              P{props.pitch} Front LED Modules ({modUnitW}×{modUnitH}mm · 17mm)
            </text>

            <line x1="370" y1="246" x2={bodyX - 1} y2="246" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowSideSig_${theme.bg.replace('#','')})`} />
            <text x="360" y="250" textAnchor="end" fill={theme.textMain} fontSize="13.5" fontWeight="500">
              57.0mm Cabinet Body (Rear 4-Ø9.0 / 4-M8)
            </text>

            <line x1="370" y1="365" x2={bodyMidX - 2} y2={56 + (props.heightRows - 1) * cabH + cabH * 0.84} stroke={theme.textSub} strokeWidth="1" markerEnd={`url(#arrowSideSig_${theme.bg.replace('#','')})`} />
            <text x="360" y="369" textAnchor="end" fill={theme.textSub} fontSize="13" fontWeight="500">
              Side Alignment &amp; Quick-Lock Holes
            </text>

            {/* Height Dimension Line */}
            <line x1={frontX + 26} y1="56" x2={frontX + 26} y2="436" stroke={theme.gridBorder} strokeWidth="1.4" />
            <line x1={frontX + 18} y1="56" x2={frontX + 34} y2="56" stroke={theme.gridBorder} strokeWidth="1.4" />
            <line x1={frontX + 18} y1="436" x2={frontX + 34} y2="436" stroke={theme.gridBorder} strokeWidth="1.4" />
            <text x={frontX + 46} y="246" fill={theme.gridBorder} fontSize="14" fontWeight="bold" transform={`rotate(90 ${frontX + 46} 246)`} textAnchor="middle">
              {totalHeightMm} mm ({props.heightRows} × {unitHeightMm}mm Cabinets)
            </text>

            <text x="350" y="472" fill={theme.textSub} fontSize="11.5" textAnchor="middle" fontWeight="bold">
              03: SIDE VIEW — 74.0mm TOTAL DEPTH (57.0mm CABINET BODY + 17.0mm MODULE)
            </text>
          </svg>
        </div>
      );
    }

    return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '30px auto', width: '100%', maxWidth: '750px' }}>
      <svg viewBox="0 0 700 480" style={{ width: '100%', height: 'auto', background: 'transparent' }}>
        <defs>
          <pattern id={`msTubeHatchSide_${theme.bg.replace('#','')}`} width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="6" stroke={theme.textMain} strokeWidth="0.8" opacity="0.5" />
          </pattern>
          <marker id={`arrowSide_${theme.bg.replace('#','')}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={theme.textMain} />
          </marker>
        </defs>

        {/* 1. MS Tube 50x25mm */}
        <rect x="440" y="30" width="8" height="400" fill={`url(#msTubeHatchSide_${theme.bg.replace('#','')})`} stroke={theme.textMain} strokeWidth="1" />

        {/* 2. MS Tube 40x20mm */}
        <rect x="448" y="30" width="6" height="400" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1" />
        {Array.from({ length: Math.min(props.heightRows + 1, 10) }).map((_, i) => (
          <line key={i} x1="448" y1={30 + i * (400 / Math.min(props.heightRows, 9))} x2="454" y2={30 + i * (400 / Math.min(props.heightRows, 9))} stroke={theme.textMain} strokeWidth="0.8" />
        ))}

        {/* 3. GI Sheet 2mm */}
        <rect x="454" y="30" width="2" fill="#2563eb" height="400" stroke="#38bdf8" strokeWidth="0.8" />

        {/* 4. Module Magnet Stud Pins */}
        {Array.from({ length: props.heightRows * 2 }).map((_, m) => {
          const studY = 30 + (m + 0.5) * (400 / (props.heightRows * 2));
          return (
            <g key={m} transform={`translate(456, ${studY})`}>
              <rect x="0" y="-2" width="3" height="4" fill={theme.magnetColor} stroke="#fff" strokeWidth="0.4" />
              <line x1="3" y1="0" x2="6" y2="0" stroke={theme.textMain} strokeWidth="1" />
            </g>
          );
        })}

        {/* 5. LED Modules */}
        <rect x="462" y="30" width="8" height="400" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1" />
        {Array.from({ length: props.heightRows }).map((_, r) => {
          const modY = 30 + r * (400 / props.heightRows);
          return (
            <g key={r}>
              <line x1="462" y1={modY} x2="470" y2={modY} stroke={theme.textMain} strokeWidth="1" />
            </g>
          );
        })}

        {/* Leader Lines */}
        <line x1="390" y1="100" x2="465" y2="100" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowSide_${theme.bg.replace('#','')})`} />
        <text x="380" y="104" textAnchor="end" fill={theme.textMain} fontSize="15" fontWeight="500">
          {props.isSigmaCabinet ? `P${props.pitch} LED Module (${modUnitW}x${modUnitH}mm)` : `P${props.pitch} Pixel LED Module`}
        </text>

        <line x1="390" y1="180" x2="455" y2="180" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowSide_${theme.bg.replace('#','')})`} />
        <text x="380" y="184" textAnchor="end" fill={theme.textMain} fontSize="15" fontWeight="500">
          {props.isSigmaCabinet ? `Sigma Mild Steel Cabinet (${unitWidthMm}x${unitHeightMm}mm)` : 'Laser Cut GI Sheet 2mm'}
        </text>

        <line x1="390" y1="260" x2="450" y2="260" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowSide_${theme.bg.replace('#','')})`} />
        <text x="380" y="264" textAnchor="end" fill={theme.textMain} fontSize="15" fontWeight="500">
          MS Tube 40x20mm
        </text>

        <line x1="390" y1="340" x2="442" y2="340" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowSide_${theme.bg.replace('#','')})`} />
        <text x="380" y="344" textAnchor="end" fill={theme.textMain} fontSize="15" fontWeight="500">
          MS Tube 50x25mm
        </text>

        {/* Height Dimension Line */}
        <line x1="495" y1="30" x2="495" y2="430" stroke="#22c55e" strokeWidth="1.5" />
        <line x1="487" y1="30" x2="503" y2="30" stroke="#22c55e" strokeWidth="1.5" />
        <line x1="487" y1="430" x2="503" y2="430" stroke="#22c55e" strokeWidth="1.5" />
        <line x1="489" y1="37" x2="501" y2="23" stroke="#22c55e" strokeWidth="2" />
        <line x1="489" y1="437" x2="501" y2="423" stroke="#22c55e" strokeWidth="2" />
        <text x="512" y="230" fill="#22c55e" fontSize="15" fontWeight="bold" transform="rotate(90 512 230)" textAnchor="middle">
          {totalHeightMm} mm (Exact {props.heightRows} {isCabinetMode ? 'Cabinets' : 'Modules'})
        </text>

        {/* 80mm Depth Callout */}
        <line x1="440" y1="450" x2="470" y2="450" stroke="#38bdf8" strokeWidth="1.5" />
        <line x1="440" y1="443" x2="440" y2="457" stroke="#38bdf8" strokeWidth="1.5" />
        <line x1="470" y1="443" x2="470" y2="457" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="455" y="470" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle">
          80 mm Depth
        </text>
      </svg>
    </div>
    );
  };

  // 04: DATA SIGNAL WIRING DIAGRAM (COLOR-CODED ZONES)
  const renderDataWiringContent = (theme: typeof currentTheme) => {
    const modResW = Math.round((props.unitW * 1000) / parseFloat(props.pitch));
    const modResH = Math.round((props.unitH * 1000) / parseFloat(props.pitch));

    const cardMaxW = props.receivingCardMaxW || 512;
    const cardMaxH = props.receivingCardMaxH || 512;

    const maxColsPerRC = Math.max(1, Math.floor(cardMaxW / modResW));
    const maxRowsPerRC = Math.max(1, Math.floor(cardMaxH / modResH));

    const rcColsCount = Math.ceil(props.widthCols / maxColsPerRC);
    const rcRowsCount = Math.ceil(props.heightRows / maxRowsPerRC);
    const totalRC = isCabinetMode ? props.totalUnits : (rcColsCount * rcRowsCount);

    // Equal / balanced distribution of columns and rows across receiving card blocks
    const colBlockSizes: number[] = [];
    const baseCols = Math.floor(props.widthCols / rcColsCount);
    let remCols = props.widthCols % rcColsCount;
    for (let c = 0; c < rcColsCount; c++) {
      const size = baseCols + (remCols > 0 ? 1 : 0);
      if (remCols > 0) remCols--;
      colBlockSizes.push(size);
    }

    const rowBlockSizes: number[] = [];
    const baseRows = Math.floor(props.heightRows / rcRowsCount);
    let remRows = props.heightRows % rcRowsCount;
    for (let r = 0; r < rcRowsCount; r++) {
      const size = baseRows + (remRows > 0 ? 1 : 0);
      if (remRows > 0) remRows--;
      rowBlockSizes.push(size);
    }

    const rcStartIndices = new Set<number>();
    const rcIndexMap = new Map<number, number>();
    const moduleZoneMap = new Map<number, number>();

    if (isCabinetMode) {
      for (let i = 0; i < props.totalUnits; i++) {
        rcStartIndices.add(i);
        rcIndexMap.set(i, i + 1);
        moduleZoneMap.set(i, i);
      }
    } else {
      let rcCounter = 1;
      let startRow = 0;

      for (let rBlock = 0; rBlock < rcRowsCount; rBlock++) {
        const blockH = rowBlockSizes[rBlock];
        let startCol = 0;

        for (let cBlock = 0; cBlock < rcColsCount; cBlock++) {
          const blockW = colBlockSizes[cBlock];
          const rcZoneIdx = rcCounter - 1;
          const firstIdx = startRow * props.widthCols + startCol;

          if (firstIdx < props.totalUnits) {
            rcStartIndices.add(firstIdx);
            rcIndexMap.set(firstIdx, rcCounter++);
          }

          for (let r = 0; r < blockH; r++) {
            for (let c = 0; c < blockW; c++) {
              const idx = (startRow + r) * props.widthCols + (startCol + c);
              moduleZoneMap.set(idx, rcZoneIdx);
            }
          }

          startCol += blockW;
        }

        startRow += blockH;
      }
    }

    const rcModelName = props.receivingCardModel || 'Novastar';

    // Unified Clean Blueprint Palette for Receiving Card Coverage Areas
    const dataZoneColors = isCabinetMode
      ? [
          { bg: 'rgba(56, 189, 248, 0.14)', border: theme.gridBorder, badge: '#0284c7' },
          { bg: 'rgba(56, 189, 248, 0.08)', border: theme.gridBorder, badge: '#0369a1' }
        ]
      : [
          { bg: 'rgba(56, 189, 248, 0.16)', border: '#38bdf8', badge: '#0284c7' },
          { bg: 'rgba(14, 165, 233, 0.10)', border: '#0ea5e9', badge: '#0369a1' },
          { bg: 'rgba(148, 163, 184, 0.14)', border: '#64748b', badge: '#334155' },
          { bg: 'rgba(56, 189, 248, 0.22)', border: '#7dd3fc', badge: '#0c4a6e' }
        ];

    return (
      <div style={{ position: 'relative', width: '100%', maxWidth: '850px', margin: '30px auto' }}>
        {/* Header Banner */}
        <div style={{ textAlign: 'center', marginBottom: '15px', color: theme.gridBorder, fontWeight: 'bold', fontSize: '0.82rem' }}>
          {isCabinetMode
            ? `04: DATA SIGNAL WIRING DIAGRAM | RECEIVING CARDS (${rcModelName}): ${totalRC} CARDS (1 PER ${unitWidthMm}x${unitHeightMm}mm CABINET${props.isSigmaCabinet ? ` / ${subCols * subRows} MODULES` : ''})`
            : `04: DATA SIGNAL WIRING DIAGRAM | RECEIVING CARDS (${rcModelName} - ${cardMaxW}x${cardMaxH}px LIMIT): ${totalRC} EQUAL ZONES`}
        </div>

        {/* Screen Module Rear Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: `repeat(${props.widthCols}, 1fr)`,
          width: '100%',
          aspectRatio: `${props.totalWidthM} / ${props.totalHeightM}`,
          background: theme.gridFill,
          border: `2px solid ${theme.textMain}`,
          boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
          position: 'relative'
        }}>
          {Array.from({ length: props.totalUnits }).map((_, idx) => {
            // Determine RC Zone for this module
            const rcZoneIdx = isCabinetMode ? idx : (moduleZoneMap.get(idx) ?? 0);
            const zoneColor = dataZoneColors[rcZoneIdx % dataZoneColors.length];

            const isRCStart = rcStartIndices.has(idx);
            const rcNum = rcIndexMap.get(idx);

            return (
              <div 
                key={idx} 
                style={{ 
                  background: zoneColor.bg,
                  borderRight: `1px solid ${zoneColor.border}`, 
                  borderBottom: `1px solid ${zoneColor.border}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: isDenseGrid ? '2px' : '4px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {isRCStart ? (
                  <div style={{ 
                    width: '92%', 
                    height: isDenseGrid ? '78%' : '70%', 
                    background: zoneColor.badge, 
                    borderRadius: isDenseGrid ? '3px' : '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: isUltraDenseGrid ? '0.46rem' : (isDenseGrid ? '0.54rem' : '0.62rem'),
                    fontWeight: 'bold',
                    lineHeight: 1.1,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.4)',
                    border: isDenseGrid ? '1px solid #fff' : '1.5px solid #fff',
                    padding: '1px 2px'
                  }}>
                    <span>RC-{rcNum}</span>
                    {!isDenseGrid && (
                      <span style={{ fontSize: '0.44rem', opacity: 0.95, marginTop: '1px' }}>
                        {props.isSigmaCabinet ? `${subCols * subRows} MODS` : (isCabinetMode ? 'CAT6→' : 'FEED')}
                      </span>
                    )}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0.9 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', marginTop: '2px' }}>
                      <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: zoneColor.border }} />
                      <span style={{ fontSize: isDenseGrid ? '0.4rem' : '0.45rem', color: zoneColor.border, fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                        {isDenseGrid ? '→' : 'CAT6 LOOP→'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 05: POWER DISTRIBUTION & DB-TO-SCREEN ELECTRICAL CABLING FLOW
  const renderPowerWiringContent = (theme: typeof currentTheme) => {
    const powerMaxNum = Number(props.powerMaxW) || 0;
    const amps1PhNum = powerMaxNum / 230;
    const amps3PhNum = powerMaxNum / (Math.sqrt(3) * 400);
    const amps1Ph = amps1PhNum.toFixed(1);
    const amps3Ph = amps3PhNum.toFixed(1);

    // Standard IEC MCB & Copper Cable Sizing (1.25x continuous load factor)
    const pickBreaker = (amps: number) => {
      const req = Math.max(10, amps * 1.25);
      const sizes = [10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250];
      return sizes.find(s => s >= req) || Math.ceil(req / 50) * 50;
    };
    const pickCable = (breakerA: number) => {
      if (breakerA <= 16) return '2.5mm²';
      if (breakerA <= 25) return '4.0mm²';
      if (breakerA <= 32) return '6.0mm²';
      if (breakerA <= 50) return '10mm²';
      if (breakerA <= 63) return '16mm²';
      if (breakerA <= 100) return '25mm²';
      return '35mm²';
    };

    const mcb1Ph = pickBreaker(amps1PhNum);
    const mcb3Ph = pickBreaker(amps3PhNum);
    const cable1Ph = pickCable(mcb1Ph);
    const cable3Ph = pickCable(mcb3Ph);

    // Branch 16A MCB Circuits from DB to Screen (max ~2400W / ~10.4A per 16A MCB)
    const totalCircuits = Math.max(1, Math.ceil(powerMaxNum / 2400));
    const drawnCircuits = Math.min(8, Math.min(props.widthCols, totalCircuits));
    const wattsPerCircuit = Math.round(powerMaxNum / totalCircuits);
    const ampsPerCircuit = (wattsPerCircuit / 230).toFixed(1);
    const phaseLabels = ['L1 (R)', 'L2 (Y)', 'L3 (B)'];

    // Build PSU 2D Zones: 1 PSU per cabinet for fixed cabinets (Sigma/GOB), or physical cable reach for raw modules
    const psuZoneMap = new Map<number, { psuNum: number; zoneIdx: number; isCenter: boolean }>();
    const isOnePsuPerCabinet = isCabinetMode && !props.isRental;
    let totalPSU = 0;

    if (isOnePsuPerCabinet) {
      for (let i = 0; i < props.totalUnits; i++) {
        psuZoneMap.set(i, {
          psuNum: i + 1,
          zoneIdx: i,
          isCenter: true
        });
      }
      totalPSU = props.totalUnits;
    } else {
      const psuColsCount = Math.ceil(props.widthCols / 3);
      let psuCounter = 1;

      for (let cBlock = 0; cBlock < psuColsCount; cBlock++) {
        const startCol = cBlock * 3;
        const blockW = Math.min(3, props.widthCols - startCol);
        const maxRowsForBlock = Math.min(6, Math.floor(10 / blockW));
        const psuRowsCount = Math.ceil(props.heightRows / maxRowsForBlock);

        for (let rBlock = 0; rBlock < psuRowsCount; rBlock++) {
          const startRow = rBlock * maxRowsForBlock;
          const blockH = Math.min(maxRowsForBlock, props.heightRows - startRow);
          const psuNum = psuCounter++;

          // Center module in this 2D PSU block
          const centerColInBlock = Math.floor(blockW / 2);
          const centerRowInBlock = Math.floor(blockH / 2);
          const centerIdx = (startRow + centerRowInBlock) * props.widthCols + (startCol + centerColInBlock);

          for (let r = 0; r < blockH; r++) {
            for (let c = 0; c < blockW; c++) {
              const idx = (startRow + r) * props.widthCols + (startCol + c);
              psuZoneMap.set(idx, {
                psuNum,
                zoneIdx: psuNum - 1,
                isCenter: idx === centerIdx
              });
            }
          }
        }
      }
      totalPSU = psuCounter - 1;
    }

    // Unified Clean Blueprint Palette for Power Supply Coverage Areas
    const powerZoneColors = isOnePsuPerCabinet
      ? [
          { bg: 'rgba(148, 163, 184, 0.16)', border: theme.gridBorder, badge: '#1e3a5f' },
          { bg: 'rgba(56, 189, 248, 0.10)', border: theme.gridBorder, badge: '#0f172a' }
        ]
      : [
          { bg: 'rgba(56, 189, 248, 0.16)', border: '#38bdf8', badge: '#0369a1' },
          { bg: 'rgba(148, 163, 184, 0.14)', border: '#64748b', badge: '#334155' },
          { bg: 'rgba(14, 165, 233, 0.12)', border: '#0ea5e9', badge: '#0c4a6e' },
          { bg: 'rgba(100, 116, 139, 0.18)', border: '#94a3b8', badge: '#1e293b' }
        ];

    // DB SVG layout calculations
    const dbMcbAreaStartX = 425;
    const dbMcbAreaWidth = 400;
    const mcbSlotW = dbMcbAreaWidth / drawnCircuits;
    const mcbBoxW = Math.min(54, Math.max(36, mcbSlotW - 8));

    return (
      <div style={{ position: 'relative', width: '100%', maxWidth: '850px', margin: '20px auto' }}>
        {/* Header Banner with Both 1-Phase & 3-Phase Amps */}
        <div style={{ textAlign: 'center', marginBottom: '12px', color: theme.gridBorder, fontWeight: 'bold', fontSize: '0.8rem', lineHeight: 1.4 }}>
          <div>
            05: ELECTRICAL POWER CABLING &amp; DB-TO-SCREEN FLOW | {totalPSU} PSUs | MAX LOAD: {props.powerMaxW}W
          </div>
          <div style={{ color: theme.textMain, fontSize: '0.76rem', marginTop: '2px' }}>
            SINGLE-PHASE (230V): {amps1Ph}A (Rec. {mcb1Ph}A MCB) &nbsp;|&nbsp; 3-PHASE (400V): {amps3Ph}A / PHASE (Rec. {mcb3Ph}A TPN) &nbsp;|&nbsp; {totalCircuits} × 16A BRANCH CIRCUITS
          </div>
        </div>

        {/* Screen Module / Cabinet Rear Power Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: `repeat(${props.widthCols}, 1fr)`,
          width: '100%',
          aspectRatio: `${props.totalWidthM} / ${props.totalHeightM}`,
          background: theme.gridFill,
          border: `2px solid ${theme.textMain}`,
          boxShadow: '0 8px 20px rgba(0,0,0,0.25)',
          position: 'relative'
        }}>
          {Array.from({ length: props.totalUnits }).map((_, idx) => {
            const psuInfo = psuZoneMap.get(idx) || { psuNum: 1, zoneIdx: 0, isCenter: false };
            const zoneColor = powerZoneColors[psuInfo.zoneIdx % powerZoneColors.length];

            return (
              <div 
                key={idx} 
                style={{ 
                  background: zoneColor.bg,
                  borderRight: `1px solid ${zoneColor.border}`, 
                  borderBottom: `1px solid ${zoneColor.border}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: isDenseGrid ? '2px' : '4px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {psuInfo.isCenter ? (
                  <div style={{ 
                    width: '92%', 
                    height: isDenseGrid ? '78%' : '68%', 
                    background: zoneColor.badge, 
                    borderRadius: isDenseGrid ? '3px' : '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: isUltraDenseGrid ? '0.44rem' : (isDenseGrid ? '0.52rem' : '0.62rem'),
                    fontWeight: 'bold',
                    lineHeight: 1.1,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
                    border: isDenseGrid ? '1px solid #fff' : '1.5px solid #fff',
                    padding: '1px 2px'
                  }}>
                    <span>{isUltraDenseGrid ? `P-${psuInfo.psuNum}` : `PSU-${psuInfo.psuNum}`}</span>
                    {!isDenseGrid && (
                      <span style={{ fontSize: '0.44rem', opacity: 0.95, marginTop: '1px' }}>
                        {props.isSigmaCabinet ? '220V IN→OUT' : '60A (5V DC)'}
                      </span>
                    )}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0.9 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', marginTop: '2px' }}>
                      <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: zoneColor.border }} />
                      <span style={{ fontSize: isDenseGrid ? '0.4rem' : '0.45rem', color: zoneColor.border, fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                        {isDenseGrid ? '→' : '5V DC→'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* DB-TO-SCREEN ELECTRICAL CABLING FLOW SCHEMATIC (Connected Directly Under Screen) */}
        <svg viewBox="0 0 850 275" style={{ width: '100%', height: 'auto', display: 'block', marginTop: '2px' }}>
          <defs>
            <marker id={`pwrArr_${theme.bg.replace('#','')}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill={theme.gridBorder} />
            </marker>
          </defs>

          {/* Feed Brackets & Upward AC Riser Lines from DB MCBs → Screen Bottom 220V Input */}
          {Array.from({ length: drawnCircuits }).map((_, i) => {
            const segW = 850 / drawnCircuits;
            const segX1 = i * segW + 6;
            const segX2 = (i + 1) * segW - 6;
            const feedX = i * segW + segW / 2;
            const mcbCenterX = dbMcbAreaStartX + i * mcbSlotW + mcbSlotW / 2;
            // Staggered horizontal bus Y so cables never overlap
            const turnY = 50 + (i % 4) * 11;

            return (
              <g key={`feed_${i}`}>
                {/* Screen bottom zone feed bracket */}
                <line x1={segX1} y1="10" x2={segX2} y2="10" stroke={theme.textSub} strokeWidth="1" strokeDasharray="3,2" />
                <line x1={segX1} y1="6" x2={segX1} y2="10" stroke={theme.textSub} strokeWidth="1" />
                <line x1={segX2} y1="6" x2={segX2} y2="10" stroke={theme.textSub} strokeWidth="1" />

                {/* Orthogonal Cabling Path: MCB Top (y=154) -> turnY -> feedX -> Screen Bottom (y=12) */}
                <polyline
                  points={`${mcbCenterX},154 ${mcbCenterX},${turnY} ${feedX},${turnY} ${feedX},12`}
                  fill="none"
                  stroke={theme.gridBorder}
                  strokeWidth="1.5"
                  markerEnd={`url(#pwrArr_${theme.bg.replace('#','')})`}
                />

                {/* Circuit Feed Label */}
                <rect x={feedX - 38} y="17" width="76" height="15" rx="2" fill={theme.bg} stroke={theme.gridBorder} strokeWidth="0.8" />
                <text x={feedX} y="27.5" fill={theme.textMain} fontSize="8" fontWeight="bold" textAnchor="middle">
                  FEED-{i + 1} ({ampsPerCircuit}A)
                </text>
              </g>
            );
          })}

          {/* Riser Conduit Spec Label */}
          <text x="200" y="96" fill={theme.textSub} fontSize="9.5" fontWeight="bold" textAnchor="middle">
            {totalCircuits} × 3-Core 2.5mm² AC Cables (DB → Screen 220V In)
          </text>
          <text x="200" y="109" fill={theme.textSub} fontSize="8.5" textAnchor="middle">
            {props.isSigmaCabinet ? 'Cabinet Loop: 220V Input (Bottom) → 220V Output (Top)' : 'Screen Internal Loop: AC Bus to 60A 5V DC PSUs'}
          </text>

          {/* ======================== LEFT BOX: INCOMING MAINS SUPPLY (1-PHASE & 3-PHASE) ======================== */}
          <rect x="8" y="122" width="240" height="122" rx="5" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.4" />
          <rect x="8" y="122" width="240" height="22" rx="4" fill={theme.bg} stroke={theme.textMain} strokeWidth="1.2" />
          <text x="128" y="136.5" fill={theme.gridBorder} fontSize="9.5" fontWeight="bold" textAnchor="middle">
            INCOMING MAINS SUPPLY
          </text>

          {/* Single-Phase Block */}
          <text x="18" y="160" fill={theme.gridBorder} fontSize="9" fontWeight="bold">SINGLE-PHASE (1Ø · 230V AC)</text>
          <text x="18" y="173" fill={theme.textMain} fontSize="9.5" fontWeight="bold">Load: {amps1Ph} A  |  Main: {mcb1Ph}A MCB</text>
          <text x="18" y="185" fill={theme.textSub} fontSize="8.3">Feeder Cable: 3-Core × {cable1Ph} Cu</text>

          <line x1="18" y1="194" x2="238" y2="194" stroke={theme.textSub} strokeWidth="0.6" strokeDasharray="3,2" />

          {/* 3-Phase Block */}
          <text x="18" y="209" fill={theme.gridBorder} fontSize="9" fontWeight="bold">3-PHASE (3Ø · 400V AC BALANCED)</text>
          <text x="18" y="222" fill={theme.textMain} fontSize="9.5" fontWeight="bold">Load: {amps3Ph} A / Phase  |  {mcb3Ph}A TPN</text>
          <text x="18" y="234" fill={theme.textSub} fontSize="8.3">Feeder Cable: 5-Core × {cable3Ph} Cu (R-Y-B-N-E)</text>

          {/* Main Feeder Arrow from Incoming Supply -> LED Power DB */}
          <line x1="248" y1="184" x2="294" y2="184" stroke={theme.gridBorder} strokeWidth="2.2" markerEnd={`url(#pwrArr_${theme.bg.replace('#','')})`} />
          <text x="271" y="176" fill={theme.textMain} fontSize="8" fontWeight="bold" textAnchor="middle">MAIN</text>
          <text x="271" y="198" fill={theme.textSub} fontSize="7.5" textAnchor="middle">FEED</text>

          {/* ======================== RIGHT BOX: LED POWER DB (DISTRIBUTION BOARD) ======================== */}
          <rect x="298" y="122" width="544" height="122" rx="5" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.5" />
          <rect x="298" y="122" width="544" height="22" rx="4" fill={theme.bg} stroke={theme.textMain} strokeWidth="1.2" />
          <text x="570" y="136.5" fill={theme.gridBorder} fontSize="9.5" fontWeight="bold" textAnchor="middle">
            LED ELECTRICAL POWER DB (DISTRIBUTION BOARD) — {totalCircuits} × 16A OUTGOING CIRCUITS
          </text>

          {/* Main Isolator + 30mA RCCB inside DB */}
          <rect x="310" y="154" width="96" height="58" rx="3" fill={theme.bg} stroke={theme.gridBorder} strokeWidth="1.2" />
          <text x="358" y="169" fill={theme.textMain} fontSize="8.5" fontWeight="bold" textAnchor="middle">MAIN ISOLATOR</text>
          <text x="358" y="182" fill={theme.gridBorder} fontSize="8" fontWeight="bold" textAnchor="middle">+ 30mA RCCB</text>
          <text x="358" y="195" fill={theme.textSub} fontSize="7.5" textAnchor="middle">1Ø:{mcb1Ph}A / 3Ø:{mcb3Ph}A</text>
          <text x="358" y="206" fill={theme.textSub} fontSize="7.2" textAnchor="middle">Surge Protector</text>

          {/* Internal DB Copper Busbar feeding all Branch MCBs */}
          <line x1="406" y1="184" x2={dbMcbAreaStartX + (drawnCircuits - 1) * mcbSlotW + mcbSlotW / 2} y2="184" stroke={theme.textMain} strokeWidth="1.8" />

          {/* Branch 16A MCBs inside DB */}
          {Array.from({ length: drawnCircuits }).map((_, i) => {
            const mcbCenterX = dbMcbAreaStartX + i * mcbSlotW + mcbSlotW / 2;
            const boxX = mcbCenterX - mcbBoxW / 2;
            return (
              <g key={`mcb_${i}`}>
                <rect x={boxX} y="154" width={mcbBoxW} height="58" rx="3" fill={theme.bg} stroke={theme.textMain} strokeWidth="1.1" />
                <text x={mcbCenterX} y="168" fill={theme.textMain} fontSize="8" fontWeight="bold" textAnchor="middle">
                  MCB-{i + 1}
                </text>
                <text x={mcbCenterX} y="181" fill={theme.gridBorder} fontSize="8" fontWeight="bold" textAnchor="middle">
                  16A
                </text>
                <text x={mcbCenterX} y="193" fill={theme.textSub} fontSize="7" textAnchor="middle">
                  {phaseLabels[i % 3]}
                </text>
                <text x={mcbCenterX} y="205" fill={theme.textSub} fontSize="6.8" textAnchor="middle">
                  {wattsPerCircuit}W
                </text>
              </g>
            );
          })}

          {/* Dedicated PE Earth Busbar at bottom of DB */}
          <line x1="310" y1="228" x2="830" y2="228" stroke={theme.textSub} strokeWidth="1.2" strokeDasharray="5,3" />
          <text x="570" y="239" fill={theme.textSub} fontSize="8.2" fontWeight="bold" textAnchor="middle">
            PE EARTH BUSBAR — DEDICATED 4.0mm² EARTH GROUNDING WIRE CONNECTED TO LED SCREEN METAL STRUCTURE
          </text>

          {/* Bottom Flow Caption */}
          <text x="425" y="264" fill={theme.textSub} fontSize="9.5" fontWeight="bold" textAnchor="middle">
            POWER FLOW: INCOMING MAINS → MAIN ISOLATOR &amp; RCCB → {totalCircuits}× 16A MCBs → 3C 2.5mm² CABLES → LED SCREEN 220V INPUT
          </text>
        </svg>
      </div>
    );
  };

  // 06: 640x480mm SINGLE CABINET MECHANICAL & REAR MOUNTING DRAWING (Clean Monochrome + Blueprint Accent CAD)
  const renderCabinetDetailContent = (theme: typeof currentTheme) => {
    const dimC = theme.gridBorder;
    const subDimC = theme.textSub;
    return (
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '15px auto', width: '100%', maxWidth: '850px' }}>
        <div style={{ textAlign: 'center', marginBottom: '10px', color: dimC, fontWeight: 'bold', fontSize: '0.82rem' }}>
          06: 640×480mm CABINET MECHANICAL &amp; REAR MOUNTING SPEC | 74.0mm DEPTH (57.0mm BODY) | 4-Ø9.0 (580×432mm) &amp; 4-M8 (580×408mm)
        </div>
        <svg viewBox="0 0 880 470" style={{ width: '100%', height: 'auto', background: 'transparent' }}>
          {/* ======================== LEFT: TOP EDGE VIEW (220V OUTPUT & SIGNAL PORT) ======================== */}
          <g transform="translate(65, 26)">
            <rect x="0" y="0" width="256" height="28" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.4" />
            {/* 220V output */}
            <rect x="20" y="6" width="26" height="16" rx="1.5" fill="none" stroke={theme.textMain} strokeWidth="1.1" />
            <circle cx="33" cy="14" r="3" fill="none" stroke={theme.textSub} strokeWidth="1" />
            <line x1="33" y1="22" x2="33" y2="40" stroke={dimC} strokeWidth="0.9" />
            <text x="16" y="51" fill={theme.textMain} fontSize="9.5" fontWeight="bold">220V output</text>
            {/* Center latch notch */}
            <path d="M 105 28 L 112 18 L 144 18 L 151 28" fill="none" stroke={theme.textSub} strokeWidth="1" />
            {/* Signal port */}
            <rect x="212" y="6" width="22" height="16" rx="1.5" fill="none" stroke={theme.textMain} strokeWidth="1.1" />
            <line x1="223" y1="22" x2="223" y2="40" stroke={dimC} strokeWidth="0.9" />
            <text x="200" y="51" fill={theme.textMain} fontSize="9.5" fontWeight="bold">signal port</text>
            {/* Alignment holes */}
            <circle cx="8" cy="14" r="3" fill="none" stroke={theme.textSub} strokeWidth="0.9" />
            <circle cx="248" cy="14" r="3" fill="none" stroke={theme.textSub} strokeWidth="0.9" />
          </g>

          {/* ======================== LEFT: FRONT VIEW (640x480 = 2x320 x 3x160 MODULES) ======================== */}
          <g transform="translate(65, 110)">
            {/* Top 320.0 | 320.0 Dimensions */}
            <line x1="0" y1="-16" x2="256" y2="-16" stroke={dimC} strokeWidth="1" />
            <line x1="0" y1="-22" x2="0" y2="-4" stroke={dimC} strokeWidth="0.9" />
            <line x1="128" y1="-22" x2="128" y2="-4" stroke={dimC} strokeWidth="0.9" />
            <line x1="256" y1="-22" x2="256" y2="-4" stroke={dimC} strokeWidth="0.9" />
            <text x="64" y="-20" fill={dimC} fontSize="10" fontWeight="bold" textAnchor="middle">320.0</text>
            <text x="192" y="-20" fill={dimC} fontSize="10" fontWeight="bold" textAnchor="middle">320.0</text>

            {/* Left 160.0 | 160.0 | 160.0 Dimensions */}
            <line x1="-18" y1="0" x2="-18" y2="192" stroke={dimC} strokeWidth="1" />
            <line x1="-24" y1="0" x2="-4" y2="0" stroke={dimC} strokeWidth="0.9" />
            <line x1="-24" y1="64" x2="-4" y2="64" stroke={dimC} strokeWidth="0.9" />
            <line x1="-24" y1="128" x2="-4" y2="128" stroke={dimC} strokeWidth="0.9" />
            <line x1="-24" y1="192" x2="-4" y2="192" stroke={dimC} strokeWidth="0.9" />
            <text x="-26" y="32" fill={dimC} fontSize="9.5" fontWeight="bold" textAnchor="middle" transform="rotate(-90 -26 32)">160.0</text>
            <text x="-26" y="96" fill={dimC} fontSize="9.5" fontWeight="bold" textAnchor="middle" transform="rotate(-90 -26 96)">160.0</text>
            <text x="-26" y="160" fill={dimC} fontSize="9.5" fontWeight="bold" textAnchor="middle" transform="rotate(-90 -26 160)">160.0</text>

            {/* Top locating pins */}
            <rect x="6" y="-5" width="5" height="5" fill={theme.textSub} />
            <rect x="245" y="-5" width="5" height="5" fill={theme.textSub} />

            {/* Outer 640x480 Cabinet Front */}
            <rect x="0" y="0" width="256" height="192" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.6" />
            {/* 2x3 Module Grid */}
            <line x1="128" y1="0" x2="128" y2="192" stroke={theme.gridBorder} strokeWidth="1.1" />
            <line x1="0" y1="64" x2="256" y2="64" stroke={theme.gridBorder} strokeWidth="1.1" />
            <line x1="0" y1="128" x2="256" y2="128" stroke={theme.gridBorder} strokeWidth="1.1" />
            {[0, 1].map(c => [0, 1, 2].map(r => (
              <text key={`${c}_${r}`} x={c * 128 + 64} y={r * 64 + 35} fill={theme.textSub} fontSize="9" textAnchor="middle">
                320×160
              </text>
            )))}
            <text x="128" y="208" fill={theme.textSub} fontSize="9.5" fontWeight="bold" textAnchor="middle">FRONT VIEW (6 × 320×160mm MODULES)</text>
          </g>

          {/* ======================== LEFT: BOTTOM EDGE VIEW (220V INPUT, HANDLE & SIGNAL PORT) ======================== */}
          <g transform="translate(65, 355)">
            <rect x="0" y="0" width="256" height="28" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.4" />
            {/* 220V input */}
            <rect x="20" y="6" width="26" height="16" rx="1.5" fill="none" stroke={theme.textMain} strokeWidth="1.1" />
            <line x1="33" y1="6" x2="33" y2="-12" stroke={dimC} strokeWidth="0.9" />
            <text x="16" y="-16" fill={theme.textMain} fontSize="9.5" fontWeight="bold">220V input</text>
            {/* Carry Handle */}
            <rect x="102" y="8" width="52" height="14" rx="2" fill="none" stroke={theme.textMain} strokeWidth="1.2" />
            <line x1="110" y1="15" x2="146" y2="15" stroke={theme.textSub} strokeWidth="1.5" />
            <text x="128" y="42" fill={theme.textSub} fontSize="8.5" textAnchor="middle">BOTTOM VIEW (CARRY HANDLE)</text>
            {/* Signal port */}
            <rect x="212" y="6" width="22" height="16" rx="1.5" fill="none" stroke={theme.textMain} strokeWidth="1.1" />
            <line x1="223" y1="6" x2="223" y2="-12" stroke={dimC} strokeWidth="0.9" />
            <text x="200" y="-16" fill={theme.textMain} fontSize="9.5" fontWeight="bold">signal port</text>
          </g>

          {/* ======================== CENTER: SIDE PROFILE VIEW (74.0mm TOTAL / 57.0mm BODY) ======================== */}
          <g transform="translate(402, 110)">
            {/* 74.0mm Total Depth Dimension */}
            <line x1="0" y1="-34" x2="30" y2="-34" stroke={dimC} strokeWidth="1.2" />
            <line x1="0" y1="-38" x2="0" y2="-4" stroke={dimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <line x1="30" y1="-38" x2="30" y2="-4" stroke={dimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <text x="15" y="-38" fill={dimC} fontSize="10" fontWeight="bold" textAnchor="middle">74.0</text>

            {/* 57.0mm Cabinet Body Dimension */}
            <line x1="7" y1="-16" x2="30" y2="-16" stroke={subDimC} strokeWidth="1.2" />
            <line x1="7" y1="-20" x2="7" y2="-4" stroke={subDimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <text x="19" y="-20" fill={theme.textMain} fontSize="9.5" fontWeight="bold" textAnchor="middle">57.0</text>

            {/* Top locating pin */}
            <rect x="14" y="-5" width="5" height="5" fill={theme.textSub} />

            {/* Front 17mm Module */}
            <rect x="0" y="0" width="7" height="192" fill={theme.bg} stroke={theme.gridBorder} strokeWidth="1.1" />
            {/* 57mm Cabinet Body */}
            <rect x="7" y="0" width="23" height="192" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.5" />
            {/* Side Signal Port (center) */}
            <rect x="13" y="84" width="10" height="24" rx="1.5" fill="none" stroke={dimC} strokeWidth="1.2" />
            <line x1="-8" y1="96" x2="13" y2="96" stroke={dimC} strokeWidth="0.9" />
            <text x="-12" y="99" fill={theme.textMain} fontSize="9.5" fontWeight="bold" textAnchor="end">signal port</text>
            {/* Top & bottom side lock holes */}
            <circle cx="18" cy="26" r="2.2" fill="none" stroke={theme.textSub} strokeWidth="1" />
            <circle cx="18" cy="34" r="2.2" fill="none" stroke={theme.textSub} strokeWidth="1" />
            <circle cx="18" cy="158" r="2.2" fill="none" stroke={theme.textSub} strokeWidth="1" />
            <circle cx="18" cy="166" r="2.2" fill="none" stroke={theme.textSub} strokeWidth="1" />

            <text x="15" y="210" fill={theme.textSub} fontSize="9.5" fontWeight="bold" textAnchor="middle">SIDE VIEW</text>
          </g>

          {/* ======================== RIGHT: REAR VIEW (640x480 + 4-Ø9.0 @ 580x432 & 4-M8 @ 580x408) ======================== */}
          <g transform="translate(540, 110)">
            {/* 640.0 Outer Width Dimension */}
            <line x1="0" y1="-34" x2="256" y2="-34" stroke={dimC} strokeWidth="1.1" />
            <line x1="0" y1="-38" x2="0" y2="-4" stroke={dimC} strokeWidth="0.8" />
            <line x1="256" y1="-38" x2="256" y2="-4" stroke={dimC} strokeWidth="0.8" />
            <text x="128" y="-38" fill={dimC} fontSize="10.5" fontWeight="bold" textAnchor="middle">640.0</text>

            {/* 580.0 Horizontal Mounting Pitch Dimension (inset 30mm = 12px) */}
            <line x1="12" y1="-16" x2="244" y2="-16" stroke={subDimC} strokeWidth="1.1" />
            <line x1="12" y1="-20" x2="12" y2="10" stroke={subDimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <line x1="244" y1="-20" x2="244" y2="10" stroke={subDimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <text x="128" y="-20" fill={theme.textMain} fontSize="10" fontWeight="bold" textAnchor="middle">580.0</text>

            {/* 479.9 / 480.0 Outer Height Dimension (Left of Rear View) */}
            <line x1="-16" y1="0" x2="-16" y2="192" stroke={dimC} strokeWidth="1.1" />
            <line x1="-22" y1="0" x2="-4" y2="0" stroke={dimC} strokeWidth="0.8" />
            <line x1="-22" y1="192" x2="-4" y2="192" stroke={dimC} strokeWidth="0.8" />
            <text x="-24" y="96" fill={dimC} fontSize="10" fontWeight="bold" textAnchor="middle" transform="rotate(-90 -24 96)">479.9 (480.0)</text>

            {/* 408.0 Vertical Pitch for 4-M8 (inset 36mm = 14.4px) */}
            <line x1="274" y1="14.4" x2="274" y2="177.6" stroke={subDimC} strokeWidth="1.1" />
            <line x1="246" y1="14.4" x2="280" y2="14.4" stroke={subDimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <line x1="246" y1="177.6" x2="280" y2="177.6" stroke={subDimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <text x="285" y="96" fill={theme.textMain} fontSize="9.5" fontWeight="bold" textAnchor="middle" transform="rotate(-90 285 96)">408.0 (M8)</text>

            {/* 432.0 Vertical Pitch for 4-Ø9.0 (inset 24mm = 9.6px) */}
            <line x1="302" y1="9.6" x2="302" y2="182.4" stroke={dimC} strokeWidth="1.1" />
            <line x1="246" y1="9.6" x2="308" y2="9.6" stroke={dimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <line x1="246" y1="182.4" x2="308" y2="182.4" stroke={dimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <text x="313" y="96" fill={dimC} fontSize="9.5" fontWeight="bold" textAnchor="middle" transform="rotate(-90 313 96)">432.0 (Ø9.0)</text>

            {/* Outer Rear Cabinet Frame */}
            <rect x="0" y="0" width="256" height="192" rx="4" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.6" />
            {/* Inner Structural Perimeter */}
            <rect x="10" y="4" width="236" height="184" rx="2" fill="none" stroke={theme.gridBorder} strokeWidth="0.9" opacity="0.6" />

            {/* Diagonal X-Rib Structural Reinforcement */}
            <line x1="24" y1="8" x2="246" y2="174" stroke={theme.textSub} strokeWidth="1.1" />
            <line x1="10" y1="22" x2="232" y2="188" stroke={theme.textSub} strokeWidth="1.1" />
            <line x1="232" y1="8" x2="10" y2="174" stroke={theme.textSub} strokeWidth="1.1" />
            <line x1="246" y1="22" x2="24" y2="188" stroke={theme.textSub} strokeWidth="1.1" />

            {/* Left & Right Heat-Sink Cooling Louvers */}
            {[0, 1, 2, 3, 4].map(i => (
              <g key={i}>
                <line x1={16 + i * 4.5} y1={52 + i * 5} x2={16 + i * 4.5} y2={140 - i * 5} stroke={theme.textSub} strokeWidth="1" opacity="0.7" />
                <line x1={240 - i * 4.5} y1={52 + i * 5} x2={240 - i * 4.5} y2={140 - i * 5} stroke={theme.textSub} strokeWidth="1" opacity="0.7" />
              </g>
            ))}

            {/* Center Crosshair Axes */}
            <line x1="-6" y1="96" x2="262" y2="96" stroke={theme.textSub} strokeWidth="0.75" strokeDasharray="6,3,2,3" opacity="0.7" />
            <line x1="128" y1="-6" x2="128" y2="198" stroke={theme.textSub} strokeWidth="0.75" strokeDasharray="6,3,2,3" opacity="0.7" />

            {/* 4-Ø9.0 Corner Wall-Mount Holes */}
            {[
              [12, 9.6], [244, 9.6], [12, 182.4], [244, 182.4]
            ].map(([hx, hy], idx) => (
              <circle key={`d9_${idx}`} cx={hx} cy={hy} r="3.6" fill="none" stroke={dimC} strokeWidth="1.5" />
            ))}

            {/* 4-M8 Corner Threaded Holes */}
            {[
              [17, 16], [239, 16], [17, 176], [239, 176]
            ].map(([hx, hy], idx) => (
              <circle key={`m8_${idx}`} cx={hx} cy={hy} r="2.8" fill="none" stroke={theme.textMain} strokeWidth="1.3" />
            ))}

            {/* Hole Callout Leaders (Cleanly Spaced Above Rear View, Zero Overlap with Side View) */}
            <polyline points="12,9.6 -10,-62 -76,-62" fill="none" stroke={dimC} strokeWidth="1" />
            <text x="-76" y="-66" fill={dimC} fontSize="9.5" fontWeight="bold">4-Ø9.0 (580×432)</text>

            <polyline points="17,16 -4,-44 -76,-44" fill="none" stroke={subDimC} strokeWidth="1" />
            <text x="-76" y="-48" fill={theme.textMain} fontSize="9.5" fontWeight="bold">4-M8 (580×408)</text>

            <text x="128" y="214" fill={theme.textSub} fontSize="9.5" fontWeight="bold" textAnchor="middle">REAR VIEW — WALL MOUNTING HOLE PATTERN</text>
          </g>

          {/* Bottom Summary Spec Strip */}
          <rect x="40" y="422" width="800" height="36" rx="4" fill={theme.gridFill} stroke={theme.gridBorder} strokeWidth="1" />
          <text x="440" y="437" fill={theme.textMain} fontSize="10" fontWeight="bold" textAnchor="middle">
            CABINET: 640.0 × 480.0 × 74.0 mm (57.0 mm BODY)  |  MODULES: 6 × 320.0 × 160.0 mm  |  MOUNTING: 4-Ø9.0 (580×432) &amp; 4-M8 (580×408)
          </text>
          <text x="440" y="451" fill={theme.textSub} fontSize="9.2" textAnchor="middle">
            PORTS: 220V AC INPUT (BOTTOM-LEFT) · 220V AC OUTPUT (TOP-LEFT) · SIGNAL PORTS RJ45 (TOP-RIGHT, BOTTOM-RIGHT &amp; SIDE-CENTER)
          </text>
        </svg>
      </div>
    );
  };

  // Render Title Block Footer
  const renderTitleBlock = (theme: typeof currentTheme) => (
    <div style={{ 
      width: '100%', 
      maxWidth: '850px', 
      marginTop: '25px', 
      border: `1.5px solid ${theme.textMain}`, 
      background: theme.gridFill,
      padding: '12px 18px',
      display: 'grid',
      gridTemplateColumns: '2fr 2fr 1.5fr',
      gap: '15px',
      fontSize: '0.75rem',
      color: theme.textMain
    }}>
      <div>
        <div style={{ fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px', color: theme.textMain }}>HAWAII LED BLUEPRINT</div>
        <div style={{ color: theme.textSub }}>Model: {props.brandName} ({props.sceneName})</div>
        <div style={{ color: theme.textSub }}>Pitch: P{props.pitch} mm | Grid: {props.widthCols} Cols x {props.heightRows} Rows</div>
        <div style={{ color: theme.textSub }}>Box Outer Size: {totalWidthMm + 2} x {totalHeightMm + 2} x {props.isSigmaCabinet ? '74.0mm (57mm Body)' : '80mm'}</div>
      </div>
      <div>
        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>ELECTRICAL & STRUCTURE</div>
        <div style={{ color: theme.textSub }}>Controller: {props.processor}</div>
        <div style={{ color: theme.textSub }}>Power: {props.powerMaxW}W Max | 1Ø (230V): {(Number(props.powerMaxW) / 230).toFixed(1)}A | 3Ø (400V): {(Number(props.powerMaxW) / (Math.sqrt(3) * 400)).toFixed(1)}A/ph</div>
        <div style={{ color: theme.textSub }}>Receiver Cards: {props.receivingCardQty} Units {props.receivingCardModel ? `(${props.receivingCardModel})` : ''}</div>
        <div style={{ color: theme.textSub }}>Frame: {props.isSigmaCabinet ? `640x480 Cabinet (74mm Depth · 4-Ø9.0 @ 580x432 / 4-M8 @ 580x408)` : 'GI Sheet 2mm + MS Tube 40x20 & 50x25mm'}</div>
      </div>
      <div style={{ borderLeft: `1px solid ${theme.gridBorder}`, paddingLeft: '12px' }}>
        <div style={{ fontWeight: 'bold' }}>DRAWING NO: 4618</div>
        <div style={{ color: theme.textSub }}>Date: 13/07/2026</div>
        <div style={{ color: theme.textSub }}>Status: APPROVED PRODUCTION SPEC</div>
      </div>
    </div>
  );

  return (
    <div style={{ width: '100%', background: currentTheme.bg, padding: '24px', borderRadius: '12px', minHeight: '650px' }}>
      
      {/* ------------------------------------------------------------------ */}
      {/* TOP STUDIO TOOLBAR & CONTROLS */}
      {/* ------------------------------------------------------------------ */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '24px', paddingBottom: '16px', borderBottom: `1px solid ${currentTheme.gridBorder}` }}>
        
        {/* View Mode Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', background: currentTheme.gridFill, padding: '4px', borderRadius: '8px', border: `1px solid ${currentTheme.gridBorder}` }}>
          {[
            { id: 'front', label: '01: Front View' },
            { id: 'top', label: props.isSigmaCabinet ? '02: Top View (74mm Cabinet)' : '02: Top View (80mm Section)' },
            { id: 'side', label: props.isSigmaCabinet ? '03: Side View (74mm Cabinet)' : '03: Side View (80mm Section)' },
            { id: 'data', label: '04: Data Signal Wiring' },
            { id: 'power', label: '05: Power Cabling' },
            ...(props.isSigmaCabinet ? [{ id: 'cabinet_spec', label: '06: 640×480 Rear & Mounting' }] : [])
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setViewMode(tab.id as ViewMode)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.8rem',
                fontWeight: effectiveViewMode === tab.id ? 'bold' : 'normal',
                background: effectiveViewMode === tab.id ? currentTheme.textMain : 'transparent',
                color: effectiveViewMode === tab.id ? currentTheme.bg : currentTheme.textSub,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Actions & Theme Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          
          {/* Theme Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: currentTheme.gridFill, padding: '3px', borderRadius: '6px', border: `1px solid ${currentTheme.gridBorder}` }}>
            {(['blueprint', 'dark', 'clean'] as ThemeMode[]).map((t) => (
              <button
                key={t}
                onClick={() => setThemeMode(t)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '4px',
                  border: 'none',
                  fontSize: '0.75rem',
                  textTransform: 'capitalize',
                  background: themeMode === t ? currentTheme.textMain : 'transparent',
                  color: themeMode === t ? currentTheme.bg : currentTheme.textSub,
                  cursor: 'pointer'
                }}
              >
                {t}
              </button>
            ))}
          </div>

          {/* DXF Exporter */}
          <button
            onClick={handleDXFExport}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '6px',
              border: `1px solid ${currentTheme.gridBorder}`,
              background: currentTheme.gridFill,
              color: currentTheme.textMain,
              fontSize: '0.8rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <FileText size={15} />
            AutoCAD DXF
          </button>

          {/* PDF Exporter */}
          <button
            onClick={handlePDFExport}
            disabled={isExporting}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              background: '#2563eb',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: '600',
              cursor: isExporting ? 'wait' : 'pointer',
              boxShadow: '0 4px 12px rgba(37,99,235,0.3)'
            }}
          >
            <Download size={15} />
            {isExporting ? 'Generating PDF...' : 'Download PDF Drawing'}
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* INTERACTIVE UI DRAWING CANVAS AREA */}
      {/* ------------------------------------------------------------------ */}
      <div id="technical-drawing-canvas-area" style={{ width: '100%', background: currentTheme.bg, padding: '20px', borderRadius: '8px' }}>
        
        {effectiveViewMode === 'front' && renderFrontViewContent(currentTheme, showDimensions, showHumanScale)}
        {effectiveViewMode === 'top' && renderTopViewContent(currentTheme)}
        {effectiveViewMode === 'side' && renderSideViewContent(currentTheme)}
        {effectiveViewMode === 'data' && renderDataWiringContent(currentTheme)}
        {effectiveViewMode === 'power' && renderPowerWiringContent(currentTheme)}
        {effectiveViewMode === 'cabinet_spec' && props.isSigmaCabinet && renderCabinetDetailContent(currentTheme)}

        {/* CAD Title Block */}
        {renderTitleBlock(currentTheme)}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* HIDDEN OFFSCREEN EXPORT CONTAINER (Drawing only — PDF adds its own Engineering Title Block) */}
      {/* ------------------------------------------------------------------ */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0, width: '1020px', pointerEvents: 'none' }}>
        <div id="export-view-front" style={{ width: '980px', background: currentTheme.bg, padding: '44px 150px 24px 36px', boxSizing: 'border-box' }}>
          {renderFrontViewContent(currentTheme, true, false)}
        </div>

        <div id="export-view-top" style={{ width: '850px', background: currentTheme.bg, padding: '24px', boxSizing: 'border-box' }}>
          {renderTopViewContent(currentTheme)}
        </div>

        <div id="export-view-side" style={{ width: '850px', background: currentTheme.bg, padding: '24px', boxSizing: 'border-box' }}>
          {renderSideViewContent(currentTheme)}
        </div>

        <div id="export-view-data" style={{ width: '850px', background: currentTheme.bg, padding: '24px', boxSizing: 'border-box' }}>
          {renderDataWiringContent(currentTheme)}
        </div>

        <div id="export-view-power" style={{ width: '850px', background: currentTheme.bg, padding: '24px', boxSizing: 'border-box' }}>
          {renderPowerWiringContent(currentTheme)}
        </div>

        {props.isSigmaCabinet && (
          <div id="export-view-cabinet-spec" style={{ width: '880px', background: currentTheme.bg, padding: '20px', boxSizing: 'border-box' }}>
            {renderCabinetDetailContent(currentTheme)}
          </div>
        )}
      </div>

    </div>
  );
};
