export interface DXFExportParams {
  brandName: string;
  sceneName: string;
  pitch: string;
  widthCols: number;
  heightRows: number;
  unitWidthMm: number; // e.g. 500 or 320
  unitHeightMm: number; // e.g. 500 or 160
  totalWidthM: string;
  totalHeightM: string;
  resW: number;
  resH: number;
  totalUnits: number;
  isSigmaCabinet?: boolean;
  cabinetModuleCols?: number;
  cabinetModuleRows?: number;
  structureLabel?: string;
}

export function generateDXFContent(params: DXFExportParams): string {
  const {
    brandName,
    sceneName,
    pitch,
    widthCols,
    heightRows,
    unitWidthMm,
    unitHeightMm,
    totalWidthM,
    totalHeightM,
    resW,
    resH,
    totalUnits,
    isSigmaCabinet,
    cabinetModuleCols,
    cabinetModuleRows,
    structureLabel
  } = params;

  const totalWidthMm = widthCols * unitWidthMm;
  const totalHeightMm = heightRows * unitHeightMm;
  const depthMm = isSigmaCabinet ? 74 : 80;
  const bodyDepthMm = isSigmaCabinet ? 57 : 65;

  let dxf = `0
SECTION
2
HEADER
9
$ACADVER
1
AC1009
0
ENDSEC
0
SECTION
2
TABLES
0
TABLE
2
LAYER
70
7
0
LAYER
2
0
70
0
62
7
6
CONTINUOUS
0
LAYER
2
OUTLINE
70
0
62
5
6
CONTINUOUS
0
LAYER
2
MODULE_GRID
70
0
62
1
6
CONTINUOUS
0
LAYER
2
STRUCTURE_80MM
70
0
62
4
6
CONTINUOUS
0
LAYER
2
MOUNTING_HOLES
70
0
62
6
6
CONTINUOUS
0
LAYER
2
DIMENSIONS
70
0
62
3
6
CONTINUOUS
0
LAYER
2
TEXT
70
0
62
2
6
CONTINUOUS
0
ENDTAB
0
ENDSEC
0
SECTION
2
ENTITIES
`;

  // Helper to add rectangle polyline
  const addRect = (layer: string, x1: number, y1: number, x2: number, y2: number) => {
    dxf += `0
LINE
8
${layer}
10
${x1}
20
${y1}
30
0.0
11
${x2}
21
${y1}
31
0.0
0
LINE
8
${layer}
10
${x2}
20
${y1}
30
0.0
11
${x2}
21
${y2}
31
0.0
0
LINE
8
${layer}
10
${x2}
20
${y2}
30
0.0
11
${x1}
21
${y2}
31
0.0
0
LINE
8
${layer}
10
${x1}
20
${y2}
30
0.0
11
${x1}
21
${y1}
31
0.0
`;
  };

  // Helper to add Text
  const addText = (layer: string, x: number, y: number, height: number, text: string) => {
    dxf += `0
TEXT
8
${layer}
10
${x}
20
${y}
30
0.0
40
${height}
1
${text}
`;
  };

  // Helper to add circle
  const addCircle = (layer: string, cx: number, cy: number, radius: number) => {
    dxf += `0
CIRCLE
8
${layer}
10
${cx}
20
${cy}
30
0.0
40
${radius}
`;
  };

  // Helper to add line
  const addLine = (layer: string, x1: number, y1: number, x2: number, y2: number) => {
    dxf += `0
LINE
8
${layer}
10
${x1}
20
${y1}
30
0.0
11
${x2}
21
${y2}
31
0.0
`;
  };

  // 1. FRONT VIEW: Outer Screen Boundary
  addRect('OUTLINE', 0, 0, totalWidthMm, totalHeightMm);
  addText('TEXT', totalWidthMm / 2 - 150, -50, 40, '01: FRONT ELEVATION');

  // 2. FRONT VIEW: Module / Cabinet Grid
  const subCols = cabinetModuleCols && cabinetModuleCols > 1 ? cabinetModuleCols : 1;
  const subRows = cabinetModuleRows && cabinetModuleRows > 1 ? cabinetModuleRows : 1;

  for (let r = 0; r < heightRows; r++) {
    for (let c = 0; c < widthCols; c++) {
      const x1 = c * unitWidthMm;
      const y1 = r * unitHeightMm;
      const x2 = x1 + unitWidthMm;
      const y2 = y1 + unitHeightMm;
      addRect(subCols > 1 || subRows > 1 ? 'OUTLINE' : 'MODULE_GRID', x1, y1, x2, y2);

      // Draw inner 320x160mm module grid inside cabinet if applicable
      if (subCols > 1 || subRows > 1) {
        const modW = unitWidthMm / subCols;
        const modH = unitHeightMm / subRows;
        for (let sr = 0; sr < subRows; sr++) {
          for (let sc = 0; sc < subCols; sc++) {
            addRect('MODULE_GRID', x1 + sc * modW, y1 + sr * modH, x1 + (sc + 1) * modW, y1 + (sr + 1) * modH);
          }
        }
      }

      const label = `C${c + 1}R${r + 1}`;
      addText('TEXT', x1 + unitWidthMm / 4, y1 + unitHeightMm / 2, Math.min(unitWidthMm, unitHeightMm) * 0.1, label);
    }
  }

  // 3. TOP VIEW (74mm Cabinet or 80mm Structure Section) Positioned Above Front Elevation
  const topY1 = totalHeightMm + 250;
  const topY2 = topY1 + depthMm;
  addRect('OUTLINE', 0, topY1, totalWidthMm, topY2);
  addText('TEXT', totalWidthMm / 2 - 150, topY2 + 20, 35, isSigmaCabinet ? '02: TOP VIEW (74.0mm DEPTH / 57.0mm BODY)' : '02: TOP VIEW (80mm DEPTH)');

  if (isSigmaCabinet) {
    // 17mm LED Module Front + 57mm Cabinet Body = 74mm Total Depth
    addLine('STRUCTURE_80MM', 0, topY1 + 17, totalWidthMm, topY1 + 17);
    for (let c = 1; c < widthCols; c++) {
      addLine('OUTLINE', c * unitWidthMm, topY1, c * unitWidthMm, topY2);
    }
    // 220V output & signal port markers per cabinet
    for (let c = 0; c < widthCols; c++) {
      const cx = c * unitWidthMm;
      addRect('STRUCTURE_80MM', cx + 45, topY1 + 28, cx + 105, topY1 + 60); // 220V output
      addRect('STRUCTURE_80MM', cx + unitWidthMm - 105, topY1 + 28, cx + unitWidthMm - 45, topY1 + 60); // Signal port
    }
  } else {
    // 5-Layer Stack Lines in Top View
    addLine('STRUCTURE_80MM', 0, topY1 + 15, totalWidthMm, topY1 + 15); // LED Module Front (15mm)
    addLine('STRUCTURE_80MM', 0, topY1 + 17, totalWidthMm, topY1 + 17); // GI Sheet 2mm
    addLine('STRUCTURE_80MM', 0, topY1 + 37, totalWidthMm, topY1 + 37); // MS Tube 40x20mm
    addLine('STRUCTURE_80MM', 0, topY1 + 62, totalWidthMm, topY1 + 62); // MS Tube 50x25mm
  }

  // 4. SIDE VIEW (74mm Cabinet or 80mm Vertical Section) Positioned to Right of Front Elevation
  const sideX1 = totalWidthMm + 250;
  const sideX2 = sideX1 + depthMm;
  addRect('OUTLINE', sideX1, 0, sideX2, totalHeightMm);
  addText('TEXT', sideX1, -50, 35, isSigmaCabinet ? '03: SIDE VIEW (74.0mm DEPTH / 57.0mm BODY)' : '03: SIDE VIEW (80mm DEPTH)');

  if (isSigmaCabinet) {
    // 17mm LED Module Front + 57mm Cabinet Body = 74mm Total Depth
    addLine('STRUCTURE_80MM', sideX1 + 17, 0, sideX1 + 17, totalHeightMm);
    for (let r = 1; r < heightRows; r++) {
      addLine('OUTLINE', sideX1, r * unitHeightMm, sideX2, r * unitHeightMm);
    }
    // Side signal port in center of each cabinet
    for (let r = 0; r < heightRows; r++) {
      const cy = r * unitHeightMm + unitHeightMm / 2;
      addRect('STRUCTURE_80MM', sideX1 + 32, cy - 22, sideX1 + 58, cy + 22);
    }
  } else {
    // 5-Layer Stack Lines in Side View
    addLine('STRUCTURE_80MM', sideX1 + 15, 0, sideX1 + 15, totalHeightMm); // LED Module Front (15mm)
    addLine('STRUCTURE_80MM', sideX1 + 17, 0, sideX1 + 17, totalHeightMm); // GI Sheet 2mm
    addLine('STRUCTURE_80MM', sideX1 + 37, 0, sideX1 + 37, totalHeightMm); // MS Tube 40x20mm
    addLine('STRUCTURE_80MM', sideX1 + 62, 0, sideX1 + 62, totalHeightMm); // MS Tube 50x25mm
  }

  // 4b. REAR MOUNTING HOLE PATTERN VIEW for 640x480 Sigma Cabinet
  if (isSigmaCabinet) {
    const rearX0 = sideX2 + 350;
    addRect('OUTLINE', rearX0, 0, rearX0 + totalWidthMm, totalHeightMm);
    addText('TEXT', rearX0 + totalWidthMm / 2 - 220, -50, 35, '04: REAR MOUNTING HOLES (4-DIA9.0 @ 580x432 / 4-M8 @ 580x408)');

    const isVert = unitHeightMm > unitWidthMm;
    const holeSpanX = isVert ? 432 : 580;
    const holeSpanY_D9 = isVert ? 580 : 432;
    const holeSpanX_M8 = isVert ? 408 : 580;
    const holeSpanY_M8 = isVert ? 580 : 408;

    for (let r = 0; r < heightRows; r++) {
      for (let c = 0; c < widthCols; c++) {
        const x1 = rearX0 + c * unitWidthMm;
        const y1 = r * unitHeightMm;
        const cx = x1 + unitWidthMm / 2;
        const cy = y1 + unitHeightMm / 2;
        addRect('OUTLINE', x1, y1, x1 + unitWidthMm, y1 + unitHeightMm);
        // Diagonal X-ribs
        addLine('STRUCTURE_80MM', x1 + 35, y1 + 35, x1 + unitWidthMm - 35, y1 + unitHeightMm - 35);
        addLine('STRUCTURE_80MM', x1 + unitWidthMm - 35, y1 + 35, x1 + 35, y1 + unitHeightMm - 35);

        // 4-Ø9.0 Mounting Holes
        const dx9 = holeSpanX / 2;
        const dy9 = holeSpanY_D9 / 2;
        addCircle('MOUNTING_HOLES', cx - dx9, cy - dy9, 4.5);
        addCircle('MOUNTING_HOLES', cx + dx9, cy - dy9, 4.5);
        addCircle('MOUNTING_HOLES', cx - dx9, cy + dy9, 4.5);
        addCircle('MOUNTING_HOLES', cx + dx9, cy + dy9, 4.5);

        // 4-M8 Mounting Holes
        const dx8 = holeSpanX_M8 / 2;
        const dy8 = holeSpanY_M8 / 2;
        addCircle('MOUNTING_HOLES', cx - dx8, cy - dy8, 4.0);
        addCircle('MOUNTING_HOLES', cx + dx8, cy - dy8, 4.0);
        addCircle('MOUNTING_HOLES', cx - dx8, cy + dy8, 4.0);
        addCircle('MOUNTING_HOLES', cx + dx8, cy + dy8, 4.0);
      }
    }
  }

  // 5. Dimension Lines
  const dimOffset = 120;
  // Width Dim line top view
  addLine('DIMENSIONS', 0, topY2 + dimOffset, totalWidthMm, topY2 + dimOffset);
  addText('DIMENSIONS', totalWidthMm / 2 - 100, topY2 + dimOffset + 30, 40, `W: ${totalWidthMm} mm (${totalWidthM}m)`);

  // Height Dim line right of side view
  addLine('DIMENSIONS', sideX2 + dimOffset, 0, sideX2 + dimOffset, totalHeightMm);
  addText('DIMENSIONS', sideX2 + dimOffset + 30, totalHeightMm / 2, 40, `H: ${totalHeightMm} mm (${totalHeightM}m)`);

  // 6. Title Block
  const tbX = 0;
  const tbY = -400; // Place below screen
  const tbW = Math.max(totalWidthMm + 350, 1400);
  const tbH = 300;

  addRect('OUTLINE', tbX, tbY, tbX + tbW, tbY + tbH);
  addText('TEXT', tbX + 30, tbY + 220, 40, `HAWAII LED ARCHITECTURAL & STRUCTURAL DRAWING`);
  addText('TEXT', tbX + 30, tbY + 160, 30, `PROJECT: ${brandName} ${sceneName} (P${pitch}) | DRAWING NO: 4618`);
  addText('TEXT', tbX + 30, tbY + 100, 25, `SCREEN: ${totalWidthM}m (W) x ${totalHeightM}m (H) | DEPTH: ${depthMm}mm (${bodyDepthMm}mm Body) | RES: ${resW} x ${resH} px`);
  addText('TEXT', tbX + 30, tbY + 40, 25, `FRAME: ${structureLabel || 'GI Sheet 2mm + MS Tube 40x20 & 50x25mm'} | UNITS: ${totalUnits} Pcs (${unitWidthMm}x${unitHeightMm}mm) | DATE: 13/07/2026`);

  dxf += `0
ENDSEC
0
EOF
`;

  return dxf;
}

export function downloadDXFFile(params: DXFExportParams, filename: string = 'hawaii-led-blueprint.dxf') {
  const content = generateDXFContent(params);
  const blob = new Blob([content], { type: 'application/dxf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
