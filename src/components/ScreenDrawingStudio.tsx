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
    ? `74.0mm Depth (57.0mm Body) | 640x480mm Cabinet | 4-Dia9.0 (580x432) / 4-M8 (580x408)`
    : '80mm Depth | GI Sheet 2mm + MS Tube 40x20 & 50x25mm';

  // Themes palette
  const themeStyles = {
    blueprint: {
      bg: '#0f172a',
      gridBorder: '#38bdf8',
      gridFill: '#1e293b',
      textMain: '#f8fafc',
      textSub: '#94a3b8',
      dimLine: '#22c55e',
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
      dimLine: '#10b981',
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
            <line x1="120" y1="68" x2="620" y2="68" stroke="#22c55e" strokeWidth="1.5" />
            <line x1="120" y1="58" x2="120" y2="78" stroke="#22c55e" strokeWidth="1.5" />
            <line x1="620" y1="58" x2="620" y2="78" stroke="#22c55e" strokeWidth="1.5" />
            <text x="370" y="58" fill="#22c55e" fontSize="14.5" fontWeight="bold" textAnchor="middle">
              {totalWidthMm} mm ({props.totalWidthM} m) — {props.widthCols} × {unitWidthMm}mm Cabinets
            </text>

            {/* 57.0mm Body Depth Line (Right) */}
            <line x1="622" y1={topY} x2="640" y2={topY} stroke="#f59e0b" strokeWidth="0.9" strokeDasharray="2,2" />
            <line x1="622" y1={modY} x2="640" y2={modY} stroke="#f59e0b" strokeWidth="0.9" strokeDasharray="2,2" />
            <line x1="636" y1={topY} x2="636" y2={modY} stroke="#f59e0b" strokeWidth="1.5" />
            <line x1="632" y1={topY} x2="640" y2={topY} stroke="#f59e0b" strokeWidth="1.4" />
            <line x1="632" y1={modY} x2="640" y2={modY} stroke="#f59e0b" strokeWidth="1.4" />
            <text x="646" y={topY + bodyDepthPx / 2 + 4} fill="#f59e0b" fontSize="11" fontWeight="bold">57.0 mm Body</text>

            {/* 74.0mm Total Depth Line (Left) */}
            <line x1="100" y1={topY} x2="118" y2={topY} stroke="#38bdf8" strokeWidth="0.9" strokeDasharray="2,2" />
            <line x1="100" y1={botY} x2="118" y2={botY} stroke="#38bdf8" strokeWidth="0.9" strokeDasharray="2,2" />
            <line x1="104" y1={topY} x2="104" y2={botY} stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="100" y1={topY} x2="108" y2={topY} stroke="#38bdf8" strokeWidth="1.4" />
            <line x1="100" y1={botY} x2="108" y2={botY} stroke="#38bdf8" strokeWidth="1.4" />
            <text x="94" y={midY + 1} fill="#38bdf8" fontSize="11.5" fontWeight="bold" textAnchor="end">74.0 mm</text>
            <text x="94" y={midY + 13} fill="#38bdf8" fontSize="9.5" textAnchor="end">Total Depth</text>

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
            <line x1={bodyX} y1="22" x2={frontX} y2="22" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1={bodyX} y1="16" x2={bodyX} y2="54" stroke="#38bdf8" strokeWidth="0.9" strokeDasharray="3,2" />
            <line x1={frontX} y1="16" x2={frontX} y2="54" stroke="#38bdf8" strokeWidth="0.9" strokeDasharray="3,2" />
            <text x={bodyX + sideTotalDepthPx / 2} y="15" fill="#38bdf8" fontSize="11.5" fontWeight="bold" textAnchor="middle">74.0 mm</text>

            <line x1={bodyX} y1="42" x2={modX} y2="42" stroke="#f59e0b" strokeWidth="1.5" />
            <line x1={modX} y1="36" x2={modX} y2="54" stroke="#f59e0b" strokeWidth="0.9" strokeDasharray="2,2" />
            <text x={bodyX - 6} y="45" fill="#f59e0b" fontSize="10" fontWeight="bold" textAnchor="end">57.0 mm Body</text>

            {/* Top Locating Pin */}
            <rect x={bodyMidX - 2} y="51" width="4" height="5" rx="0.8" fill={theme.textSub} />

            {/* 57.0mm Cabinet Body (Rear) */}
            <rect x={bodyX} y="56" width={sideBodyDepthPx} height="380" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.2" />
            {/* 17.0mm Front LED Modules */}
            <rect x={modX} y="56" width={sideModDepthPx} height="380" fill="#1e3a5f" stroke={theme.gridBorder} strokeWidth="1" />

            {/* Per-cabinet joints, 3x160mm module divisions, side signal ports, lock holes */}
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
                  {/* Side Signal Port (center of cabinet side wall) */}
                  <rect x={bodyMidX - portW / 2} y={midY - Math.min(10, cabH * 0.12)} width={portW} height={Math.min(20, cabH * 0.24)} rx="1" fill="none" stroke={theme.cardColor} strokeWidth="1.1" />
                  {/* Top & Bottom Side Alignment / Lock Holes */}
                  <circle cx={bodyMidX} cy={cy + cabH * 0.16} r="1.6" fill="none" stroke={theme.textSub} strokeWidth="0.9" />
                  <circle cx={bodyMidX} cy={cy + cabH * 0.84} r="1.6" fill="none" stroke={theme.textSub} strokeWidth="0.9" />
                </g>
              );
            })}

            {/* Leader Callouts */}
            <line x1="365" y1="115" x2={modX + sideModDepthPx / 2} y2="115" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowSideSig_${theme.bg.replace('#','')})`} />
            <text x="355" y="119" textAnchor="end" fill={theme.textMain} fontSize="14" fontWeight="500">
              P{props.pitch} Front LED Modules ({modUnitW}×{modUnitH}mm · 17mm)
            </text>

            <line x1="365" y1={56 + cabH * 0.5} x2={bodyMidX - portW / 2 - 1} y2={56 + cabH * 0.5} stroke={theme.cardColor} strokeWidth="1.2" markerEnd={`url(#arrowSideSig_${theme.bg.replace('#','')})`} />
            <text x="355" y={56 + cabH * 0.5 + 4} textAnchor="end" fill={theme.cardColor} fontSize="14" fontWeight="600">
              Side Signal Port (Inter-Cabinet RJ45)
            </text>

            <line x1="365" y1="305" x2={bodyX - 1} y2="305" stroke={theme.textMain} strokeWidth="1" markerEnd={`url(#arrowSideSig_${theme.bg.replace('#','')})`} />
            <text x="355" y="309" textAnchor="end" fill={theme.textMain} fontSize="14" fontWeight="500">
              57.0mm Cabinet Body (Rear 4-Ø9.0 / 4-M8)
            </text>

            <line x1="365" y1="375" x2={bodyMidX - 2} y2={56 + (props.heightRows - 1) * cabH + cabH * 0.84} stroke={theme.textSub} strokeWidth="1" markerEnd={`url(#arrowSideSig_${theme.bg.replace('#','')})`} />
            <text x="355" y="379" textAnchor="end" fill={theme.textSub} fontSize="13.5" fontWeight="500">
              Side Quick-Lock &amp; Alignment Pins
            </text>

            {/* Height Dimension Line */}
            <line x1={frontX + 26} y1="56" x2={frontX + 26} y2="436" stroke="#22c55e" strokeWidth="1.5" />
            <line x1={frontX + 18} y1="56" x2={frontX + 34} y2="56" stroke="#22c55e" strokeWidth="1.5" />
            <line x1={frontX + 18} y1="436" x2={frontX + 34} y2="436" stroke="#22c55e" strokeWidth="1.5" />
            <text x={frontX + 46} y="246" fill="#22c55e" fontSize="14.5" fontWeight="bold" transform={`rotate(90 ${frontX + 46} 246)`} textAnchor="middle">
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

    // Distinct Zone Palette for Receiving Card Coverage Areas
    const dataZoneColors = [
      { bg: 'rgba(16, 185, 129, 0.20)', border: '#10b981', badge: '#059669' }, // Emerald Green
      { bg: 'rgba(56, 189, 248, 0.20)', border: '#38bdf8', badge: '#0284c7' }, // Sky Blue
      { bg: 'rgba(168, 85, 247, 0.20)', border: '#a855f7', badge: '#7e22ce' }, // Purple
      { bg: 'rgba(245, 158, 11, 0.20)', border: '#f59e0b', badge: '#d97706' }, // Amber
      { bg: 'rgba(236, 72, 153, 0.20)', border: '#ec4899', badge: '#be185d' }, // Pink
      { bg: 'rgba(20, 184, 166, 0.20)', border: '#14b8a6', badge: '#0d9488' }, // Teal
      { bg: 'rgba(99, 102, 241, 0.20)', border: '#6366f1', badge: '#4338ca' }, // Indigo
      { bg: 'rgba(234, 179, 8, 0.20)', border: '#eab308', badge: '#ca8a04' }   // Yellow
    ];

    return (
      <div style={{ position: 'relative', width: '100%', maxWidth: '850px', margin: '30px auto' }}>
        {/* Header Banner */}
        <div style={{ textAlign: 'center', marginBottom: '15px', color: theme.dimLine, fontWeight: 'bold', fontSize: '0.82rem' }}>
          {isCabinetMode
            ? `04: DATA SIGNAL WIRING DIAGRAM | RECEIVING CARDS (${rcModelName}): ${totalRC} CARDS (1 PER ${unitWidthMm}x${unitHeightMm}mm CABINET${props.isSigmaCabinet ? ` / ${subCols * subRows} MODULES` : ''})`
            : `04: DATA SIGNAL WIRING DIAGRAM | RECEIVING CARDS (${rcModelName} - ${cardMaxW}x${cardMaxH}px LIMIT): ${totalRC} EQUAL COLOR ZONES`}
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

  // 05: POWER DISTRIBUTION DIAGRAM (COLOR-CODED 2D PSU ZONES - MAX 3 COLS WIDE x MAX 6 ROWS HIGH REACH)
  const renderPowerWiringContent = (theme: typeof currentTheme) => {
    const ampsMax = (Number(props.powerMaxW) / 230).toFixed(1);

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

    // Distinct Zone Palette for Power Supply Coverage Areas
    const powerZoneColors = [
      { bg: 'rgba(245, 158, 11, 0.22)', border: '#f59e0b', badge: '#d97706' }, // Gold / Amber
      { bg: 'rgba(239, 68, 68, 0.22)', border: '#ef4444', badge: '#dc2626' },   // Red
      { bg: 'rgba(59, 130, 246, 0.22)', border: '#3b82f6', badge: '#1d4ed8' },  // Blue
      { bg: 'rgba(34, 197, 94, 0.22)', border: '#22c55e', badge: '#15803d' },  // Green
      { bg: 'rgba(168, 85, 247, 0.22)', border: '#a855f7', badge: '#7e22ce' }, // Violet
      { bg: 'rgba(236, 72, 153, 0.22)', border: '#ec4899', badge: '#be185d' }, // Pink
      { bg: 'rgba(14, 165, 233, 0.22)', border: '#0ea5e9', badge: '#0369a1' }, // Cyan
      { bg: 'rgba(249, 115, 22, 0.22)', border: '#f97316', badge: '#c2410c' }  // Orange
    ];

    return (
      <div style={{ position: 'relative', width: '100%', maxWidth: '850px', margin: '30px auto' }}>
        {/* Header Banner */}
        <div style={{ textAlign: 'center', marginBottom: '15px', color: theme.powerCable, fontWeight: 'bold', fontSize: '0.82rem' }}>
          {isOnePsuPerCabinet
            ? `05: POWER DISTRIBUTION DIAGRAM | 5V DC PSUs (1 PER ${unitWidthMm}x${unitHeightMm}mm CABINET${props.isSigmaCabinet ? ` - ${subCols * subRows} MODS` : ''}): ${totalPSU} UNITS | AC LOAD: ~ ${ampsMax}A @ 230V (${props.powerMaxW}W MAX)`
            : `05: POWER DISTRIBUTION DIAGRAM | 60A 5V DC PSUs (MAX 3 COLS x 6 ROWS REACH): ${totalPSU} COLOR ZONES | AC MAINS LOAD: ~ ${ampsMax}A @ 230V (${props.powerMaxW}W MAX)`}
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
      </div>
    );
  };

  // 06: 640x480mm SINGLE CABINET MECHANICAL & REAR MOUNTING DRAWING (Exact CAD Blueprint)
  const renderCabinetDetailContent = (theme: typeof currentTheme) => {
    const dimC = '#38bdf8';
    const holeC = '#22c55e';
    const accentFrame = '#a855f7';
    return (
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '15px auto', width: '100%', maxWidth: '850px' }}>
        <div style={{ textAlign: 'center', marginBottom: '10px', color: theme.dimLine, fontWeight: 'bold', fontSize: '0.82rem' }}>
          06: 640×480mm CABINET MECHANICAL &amp; REAR MOUNTING SPEC | 74.0mm DEPTH (57.0mm BODY) | 4-Ø9.0 (580×432mm) &amp; 4-M8 (580×408mm)
        </div>
        <svg viewBox="0 0 860 470" style={{ width: '100%', height: 'auto', background: 'transparent' }}>
          <defs>
            <marker id={`arrCab_${theme.bg.replace('#','')}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill={dimC} />
            </marker>
          </defs>

          {/* ======================== LEFT: TOP EDGE VIEW (220V OUTPUT & SIGNAL PORT) ======================== */}
          <g transform="translate(80, 26)">
            <rect x="0" y="0" width="256" height="28" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.4" />
            {/* 220V output */}
            <rect x="20" y="6" width="26" height="16" rx="1.5" fill="none" stroke={theme.powerCable} strokeWidth="1.2" />
            <circle cx="33" cy="14" r="3" fill="none" stroke={theme.powerCable} strokeWidth="1" />
            <line x1="33" y1="22" x2="33" y2="40" stroke={theme.powerCable} strokeWidth="0.9" />
            <text x="16" y="51" fill={theme.powerCable} fontSize="9.5" fontWeight="bold">220V output</text>
            {/* Center latch notch */}
            <path d="M 105 28 L 112 18 L 144 18 L 151 28" fill="none" stroke={theme.textSub} strokeWidth="1" />
            {/* Signal port */}
            <rect x="212" y="6" width="22" height="16" rx="1.5" fill="none" stroke={theme.cardColor} strokeWidth="1.2" />
            <line x1="223" y1="22" x2="223" y2="40" stroke={theme.cardColor} strokeWidth="0.9" />
            <text x="200" y="51" fill={theme.cardColor} fontSize="9.5" fontWeight="bold">signal port</text>
            {/* Alignment holes */}
            <circle cx="8" cy="14" r="3" fill="none" stroke={theme.textSub} strokeWidth="0.9" />
            <circle cx="248" cy="14" r="3" fill="none" stroke={theme.textSub} strokeWidth="0.9" />
          </g>

          {/* ======================== LEFT: FRONT VIEW (640x480 = 2x320 x 3x160 MODULES) ======================== */}
          <g transform="translate(80, 110)">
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

            {/* Outer 640x480 Cabinet Front (scale: 0.4px/mm => 256x192) */}
            <rect x="0" y="0" width="256" height="192" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.6" />
            {/* 2x3 Module Grid */}
            <line x1="128" y1="0" x2="128" y2="192" stroke={theme.gridBorder} strokeWidth="1.2" />
            <line x1="0" y1="64" x2="256" y2="64" stroke={theme.gridBorder} strokeWidth="1.2" />
            <line x1="0" y1="128" x2="256" y2="128" stroke={theme.gridBorder} strokeWidth="1.2" />
            {[0, 1].map(c => [0, 1, 2].map(r => (
              <text key={`${c}_${r}`} x={c * 128 + 64} y={r * 64 + 35} fill={theme.textSub} fontSize="9" textAnchor="middle">
                320×160
              </text>
            )))}
            <text x="128" y="208" fill={theme.textSub} fontSize="9.5" fontWeight="bold" textAnchor="middle">FRONT VIEW (6 × 320×160mm MODULES)</text>
          </g>

          {/* ======================== LEFT: BOTTOM EDGE VIEW (220V INPUT, HANDLE & SIGNAL PORT) ======================== */}
          <g transform="translate(80, 355)">
            <rect x="0" y="0" width="256" height="28" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.4" />
            {/* 220V input */}
            <rect x="20" y="6" width="26" height="16" rx="1.5" fill="none" stroke={theme.powerCable} strokeWidth="1.2" />
            <line x1="33" y1="6" x2="33" y2="-12" stroke={theme.powerCable} strokeWidth="0.9" />
            <text x="16" y="-16" fill={theme.powerCable} fontSize="9.5" fontWeight="bold">220V input</text>
            {/* Carry Handle */}
            <rect x="102" y="8" width="52" height="14" rx="2" fill="none" stroke={theme.textMain} strokeWidth="1.2" />
            <line x1="110" y1="15" x2="146" y2="15" stroke={theme.textSub} strokeWidth="1.5" />
            <text x="128" y="42" fill={theme.textSub} fontSize="8.5" textAnchor="middle">BOTTOM VIEW (CARRY HANDLE)</text>
            {/* Signal port */}
            <rect x="212" y="6" width="22" height="16" rx="1.5" fill="none" stroke={theme.cardColor} strokeWidth="1.2" />
            <line x1="223" y1="6" x2="223" y2="-12" stroke={theme.cardColor} strokeWidth="0.9" />
            <text x="200" y="-16" fill={theme.cardColor} fontSize="9.5" fontWeight="bold">signal port</text>
          </g>

          {/* ======================== CENTER: SIDE PROFILE VIEW (74.0mm TOTAL / 57.0mm BODY) ======================== */}
          <g transform="translate(425, 110)">
            {/* 74.0mm Total Depth Dimension */}
            <line x1="0" y1="-34" x2="30" y2="-34" stroke={dimC} strokeWidth="1.2" />
            <line x1="0" y1="-38" x2="0" y2="-4" stroke={dimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <line x1="30" y1="-38" x2="30" y2="-4" stroke={dimC} strokeWidth="0.8" strokeDasharray="2,2" />
            <text x="15" y="-38" fill={dimC} fontSize="10" fontWeight="bold" textAnchor="middle">74.0</text>

            {/* 57.0mm Cabinet Body Dimension */}
            <line x1="7" y1="-16" x2="30" y2="-16" stroke="#f59e0b" strokeWidth="1.2" />
            <line x1="7" y1="-20" x2="7" y2="-4" stroke="#f59e0b" strokeWidth="0.8" strokeDasharray="2,2" />
            <text x="19" y="-20" fill="#f59e0b" fontSize="9.5" fontWeight="bold" textAnchor="middle">57.0</text>

            {/* Top locating pin */}
            <rect x="14" y="-5" width="5" height="5" fill={theme.textSub} />

            {/* Front 17mm Module */}
            <rect x="0" y="0" width="7" height="192" fill="#1e3a5f" stroke={theme.gridBorder} strokeWidth="1.1" />
            {/* 57mm Cabinet Body */}
            <rect x="7" y="0" width="23" height="192" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.5" />
            {/* Side Signal Port (center) */}
            <rect x="13" y="84" width="10" height="24" rx="1.5" fill="none" stroke={theme.cardColor} strokeWidth="1.3" />
            <line x1="-8" y1="96" x2="13" y2="96" stroke={theme.cardColor} strokeWidth="0.9" />
            <text x="-12" y="99" fill={theme.cardColor} fontSize="9.5" fontWeight="bold" textAnchor="end">signal port</text>
            {/* Top & bottom side lock holes */}
            <circle cx="18" cy="26" r="2.2" fill="none" stroke={theme.textSub} strokeWidth="1" />
            <circle cx="18" cy="34" r="2.2" fill="none" stroke={theme.textSub} strokeWidth="1" />
            <circle cx="18" cy="158" r="2.2" fill="none" stroke={theme.textSub} strokeWidth="1" />
            <circle cx="18" cy="166" r="2.2" fill="none" stroke={theme.textSub} strokeWidth="1" />

            <text x="15" y="210" fill={theme.textSub} fontSize="9.5" fontWeight="bold" textAnchor="middle">SIDE VIEW</text>
          </g>

          {/* ======================== RIGHT: REAR VIEW (640x480 + 4-Ø9.0 @ 580x432 & 4-M8 @ 580x408) ======================== */}
          <g transform="translate(520, 110)">
            {/* 640.0 Outer Width Dimension */}
            <line x1="0" y1="-34" x2="256" y2="-34" stroke={dimC} strokeWidth="1.1" />
            <line x1="0" y1="-38" x2="0" y2="-4" stroke={dimC} strokeWidth="0.8" />
            <line x1="256" y1="-38" x2="256" y2="-4" stroke={dimC} strokeWidth="0.8" />
            <text x="128" y="-38" fill={dimC} fontSize="10.5" fontWeight="bold" textAnchor="middle">640.0</text>

            {/* 580.0 Horizontal Mounting Pitch Dimension (inset 30mm = 12px) */}
            <line x1="12" y1="-16" x2="244" y2="-16" stroke={holeC} strokeWidth="1.1" />
            <line x1="12" y1="-20" x2="12" y2="10" stroke={holeC} strokeWidth="0.8" strokeDasharray="2,2" />
            <line x1="244" y1="-20" x2="244" y2="10" stroke={holeC} strokeWidth="0.8" strokeDasharray="2,2" />
            <text x="128" y="-20" fill={holeC} fontSize="10" fontWeight="bold" textAnchor="middle">580.0</text>

            {/* 479.9 / 480.0 Outer Height Dimension (Left of Rear View) */}
            <line x1="-16" y1="0" x2="-16" y2="192" stroke={dimC} strokeWidth="1.1" />
            <line x1="-22" y1="0" x2="-4" y2="0" stroke={dimC} strokeWidth="0.8" />
            <line x1="-22" y1="192" x2="-4" y2="192" stroke={dimC} strokeWidth="0.8" />
            <text x="-24" y="96" fill={dimC} fontSize="10" fontWeight="bold" textAnchor="middle" transform="rotate(-90 -24 96)">479.9 (480.0)</text>

            {/* 408.0 Vertical Pitch for 4-M8 (inset 36mm = 14.4px) */}
            <line x1="274" y1="14.4" x2="274" y2="177.6" stroke="#f59e0b" strokeWidth="1.1" />
            <line x1="246" y1="14.4" x2="280" y2="14.4" stroke="#f59e0b" strokeWidth="0.8" strokeDasharray="2,2" />
            <line x1="246" y1="177.6" x2="280" y2="177.6" stroke="#f59e0b" strokeWidth="0.8" strokeDasharray="2,2" />
            <text x="285" y="96" fill="#f59e0b" fontSize="9.5" fontWeight="bold" textAnchor="middle" transform="rotate(-90 285 96)">408.0 (M8)</text>

            {/* 432.0 Vertical Pitch for 4-Ø9.0 (inset 24mm = 9.6px) */}
            <line x1="302" y1="9.6" x2="302" y2="182.4" stroke={holeC} strokeWidth="1.1" />
            <line x1="246" y1="9.6" x2="308" y2="9.6" stroke={holeC} strokeWidth="0.8" strokeDasharray="2,2" />
            <line x1="246" y1="182.4" x2="308" y2="182.4" stroke={holeC} strokeWidth="0.8" strokeDasharray="2,2" />
            <text x="313" y="96" fill={holeC} fontSize="9.5" fontWeight="bold" textAnchor="middle" transform="rotate(-90 313 96)">432.0 (Ø9.0)</text>

            {/* Outer Rear Cabinet Frame */}
            <rect x="0" y="0" width="256" height="192" rx="4" fill={theme.gridFill} stroke={theme.textMain} strokeWidth="1.6" />
            {/* Inner Structural Perimeter */}
            <rect x="10" y="4" width="236" height="184" rx="2" fill="none" stroke={accentFrame} strokeWidth="1.1" />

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
            <line x1="-6" y1="96" x2="262" y2="96" stroke="#ef4444" strokeWidth="0.8" strokeDasharray="6,3,2,3" />
            <line x1="128" y1="-6" x2="128" y2="198" stroke="#ef4444" strokeWidth="0.8" strokeDasharray="6,3,2,3" />

            {/* 4-Ø9.0 Corner Wall-Mount Holes (at x=12, 244; y=9.6, 182.4) */}
            {[
              [12, 9.6], [244, 9.6], [12, 182.4], [244, 182.4]
            ].map(([hx, hy], idx) => (
              <circle key={`d9_${idx}`} cx={hx} cy={hy} r="3.6" fill="none" stroke={holeC} strokeWidth="1.5" />
            ))}

            {/* 4-M8 Corner Threaded Holes (at x=12, 244; y=14.4, 177.6 -> slight offset inside) */}
            {[
              [17, 16], [239, 16], [17, 176], [239, 176]
            ].map(([hx, hy], idx) => (
              <circle key={`m8_${idx}`} cx={hx} cy={hy} r="2.8" fill="none" stroke="#f59e0b" strokeWidth="1.4" />
            ))}

            {/* Hole Callout Leaders (Top-Left Corner) */}
            <polyline points="12,9.6 -10,-46 -68,-46" fill="none" stroke={holeC} strokeWidth="1" />
            <text x="-66" y="-50" fill={holeC} fontSize="10" fontWeight="bold">4-Ø9.0 (580×432)</text>

            <polyline points="17,16 -4,-28 -68,-28" fill="none" stroke="#f59e0b" strokeWidth="1" />
            <text x="-66" y="-32" fill="#f59e0b" fontSize="10" fontWeight="bold">4-M8 (580×408)</text>

            <text x="128" y="214" fill={theme.textSub} fontSize="9.5" fontWeight="bold" textAnchor="middle">REAR VIEW — WALL MOUNTING HOLE PATTERN</text>
          </g>

          {/* Bottom Summary Spec Strip */}
          <rect x="40" y="422" width="780" height="36" rx="4" fill={theme.gridFill} stroke={theme.gridBorder} strokeWidth="1" />
          <text x="430" y="437" fill={theme.textMain} fontSize="10" fontWeight="bold" textAnchor="middle">
            CABINET: 640.0 × 480.0 × 74.0 mm (57.0 mm BODY)  |  MODULES: 6 × 320.0 × 160.0 mm  |  MOUNTING: 4-Ø9.0 (580×432) &amp; 4-M8 (580×408)
          </text>
          <text x="430" y="451" fill={theme.textSub} fontSize="9.2" textAnchor="middle">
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
        <div style={{ color: theme.textSub }}>Power Supply: {props.powerSupply} ({props.powerMaxW}W Max)</div>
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
      {/* HIDDEN OFFSCREEN EXPORT CONTAINER (Pre-renders all views for complete Multi-Page PDF) */}
      {/* ------------------------------------------------------------------ */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0, width: '900px', pointerEvents: 'none' }}>
        <div id="export-view-front" style={{ width: '850px', background: currentTheme.bg, padding: '24px' }}>
          {renderFrontViewContent(currentTheme, true, false)}
          {renderTitleBlock(currentTheme)}
        </div>

        <div id="export-view-top" style={{ width: '850px', background: currentTheme.bg, padding: '24px' }}>
          {renderTopViewContent(currentTheme)}
          {renderTitleBlock(currentTheme)}
        </div>

        <div id="export-view-side" style={{ width: '850px', background: currentTheme.bg, padding: '24px' }}>
          {renderSideViewContent(currentTheme)}
          {renderTitleBlock(currentTheme)}
        </div>

        <div id="export-view-data" style={{ width: '850px', background: currentTheme.bg, padding: '24px' }}>
          {renderDataWiringContent(currentTheme)}
          {renderTitleBlock(currentTheme)}
        </div>

        <div id="export-view-power" style={{ width: '850px', background: currentTheme.bg, padding: '24px' }}>
          {renderPowerWiringContent(currentTheme)}
          {renderTitleBlock(currentTheme)}
        </div>

        {props.isSigmaCabinet && (
          <div id="export-view-cabinet-spec" style={{ width: '850px', background: currentTheme.bg, padding: '24px' }}>
            {renderCabinetDetailContent(currentTheme)}
            {renderTitleBlock(currentTheme)}
          </div>
        )}
      </div>

    </div>
  );
};
