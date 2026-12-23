import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface PDFExportOptions {
  filename?: string;
  projectInfo: {
    brandName: string;
    sceneName: string;
    pitch: string;
    widthCols: number;
    heightRows: number;
    totalWidthM: string;
    totalHeightM: string;
    resW: number;
    resH: number;
    totalUnits: number;
    processor: string;
    powerSupply: string;
    totalWeightKg: string;
    powerMaxW: string;
    receivingCardQty?: number;
    receivingCardModel?: string;
    structureSpec?: string;
  };
}

export async function exportMultiPageTechnicalDrawingPDF(
  options: PDFExportOptions,
  viewElementIds: { title: string; elementId: string }[]
): Promise<void> {
  const { filename = 'hawaii-led-technical-drawing.pdf', projectInfo } = options;

  try {
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = pdf.internal.pageSize.getWidth(); // 297 mm
    const pdfHeight = pdf.internal.pageSize.getHeight(); // 210 mm

    let validPagesCount = 0;

    for (let pageIdx = 0; pageIdx < viewElementIds.length; pageIdx++) {
      const view = viewElementIds[pageIdx];
      const element = document.getElementById(view.elementId);

      if (!element) {
        console.warn(`Export element #${view.elementId} not found, skipping.`);
        continue;
      }

      if (validPagesCount > 0) {
        pdf.addPage('a4', 'landscape');
      }

      validPagesCount++;

      // Render view element to high resolution canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0f172a',
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');

      // 1. Draw Outer Engineering Frame & Header
      pdf.setFillColor(15, 23, 42); // #0f172a
      pdf.rect(0, 0, pdfWidth, pdfHeight, 'F');

      // Blueprint Border Lines
      pdf.setDrawColor(56, 189, 248); // Cyan border #38bdf8
      pdf.setLineWidth(0.5);
      pdf.rect(5, 5, pdfWidth - 10, pdfHeight - 10);
      pdf.rect(6, 6, pdfWidth - 12, pdfHeight - 12);

      // Header Title
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(15);
      pdf.setTextColor(255, 255, 255);
      pdf.text(`HAWAII LED ARCHITECTURAL BLUEPRINT - ${view.title.toUpperCase()}`, 12, 14);

      pdf.setFontSize(8.5);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(148, 163, 184);
      pdf.text(`Official Technical Spec Sheet | Sheet ${validPagesCount} of ${viewElementIds.length} | Generated: ${new Date().toLocaleDateString()}`, 12, 19);

      // 2. Add Captured View Image
      const imgX = 10;
      const imgY = 24;
      const maxImgWidth = 277;
      const maxImgHeight = 135;

      const imgProps = pdf.getImageProperties(imgData);
      const canvasRatio = imgProps.width / imgProps.height;
      const boxRatio = maxImgWidth / maxImgHeight;

      let renderW = maxImgWidth;
      let renderH = maxImgHeight;
      if (canvasRatio > boxRatio) {
        renderH = maxImgWidth / canvasRatio;
      } else {
        renderW = maxImgHeight * canvasRatio;
      }

      const renderX = imgX + (maxImgWidth - renderW) / 2;
      const renderY = imgY + (maxImgHeight - renderH) / 2;

      pdf.addImage(imgData, 'PNG', renderX, renderY, renderW, renderH);

      // 3. Bottom Title Block (Engineering Spec Table & Signature Box)
      const tbY = 162;
      const tbH = 42;
      const tbW = pdfWidth - 20; // 277mm

      pdf.setFillColor(30, 41, 59); // #1e293b
      pdf.rect(10, tbY, tbW, tbH, 'F');
      pdf.setDrawColor(56, 189, 248);
      pdf.rect(10, tbY, tbW, tbH, 'D');

      const col1W = 100;
      const col2W = 100;

      pdf.line(10 + col1W, tbY, 10 + col1W, tbY + tbH);
      pdf.line(10 + col1W + col2W, tbY, 10 + col1W + col2W, tbY + tbH);

      // Column 1: System Specs
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(56, 189, 248);
      pdf.text('SYSTEM SPECIFICATIONS', 14, tbY + 6);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.5);
      pdf.setTextColor(226, 232, 240);
      pdf.text(`Product / Scene: ${projectInfo.brandName} ${projectInfo.sceneName}`, 14, tbY + 12, { maxWidth: col1W - 8 });
      pdf.text(`Pixel Pitch: P${projectInfo.pitch} mm`, 14, tbY + 18, { maxWidth: col1W - 8 });
      pdf.text(`Screen Resolution: ${projectInfo.resW} x ${projectInfo.resH} Pixels`, 14, tbY + 24, { maxWidth: col1W - 8 });
      const amps1Ph = (Number(projectInfo.powerMaxW) / 230).toFixed(1);
      const amps3Ph = (Number(projectInfo.powerMaxW) / (Math.sqrt(3) * 400)).toFixed(1);
      pdf.text(`Total Dimensions: ${projectInfo.totalWidthM}m (W) x ${projectInfo.totalHeightM}m (H) | ${projectInfo.totalWeightKg} kg`, 14, tbY + 30, { maxWidth: col1W - 8 });
      pdf.text(`Cabinet/Module Count: ${projectInfo.widthCols} Cols x ${projectInfo.heightRows} Rows (${projectInfo.totalUnits} Units)`, 14, tbY + 36, { maxWidth: col1W - 8 });

      // Column 2: Electrical & Structure Specs
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(56, 189, 248);
      pdf.text('ELECTRICAL & STRUCTURE HARDWARE', 14 + col1W, tbY + 6);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.5);
      pdf.setTextColor(226, 232, 240);
      pdf.text(`Video Controller: ${projectInfo.processor}`, 14 + col1W, tbY + 12, { maxWidth: col2W - 8 });
      pdf.text(`Power Supplies: ${projectInfo.powerSupply}`, 14 + col1W, tbY + 18, { maxWidth: col2W - 8 });
      pdf.text(`Load: ${projectInfo.powerMaxW}W | 1-Ph (230V): ${amps1Ph}A | 3-Ph (400V): ${amps3Ph}A/ph`, 14 + col1W, tbY + 24, { maxWidth: col2W - 8 });
      const rcModelStr = projectInfo.receivingCardModel ? ` (${projectInfo.receivingCardModel})` : '';
      pdf.text(`Receiving Cards: ${projectInfo.receivingCardQty || 1} Cards Total${rcModelStr} | Load: 80%`, 14 + col1W, tbY + 30, { maxWidth: col2W - 8 });
      const structureText = projectInfo.structureSpec || '80mm Depth | GI Sheet 2mm + MS Tube 40x20 & 50x25mm';
      pdf.text(`Structure: ${structureText}`, 14 + col1W, tbY + 36, { maxWidth: col2W - 8 });

      // Column 3: Approval / Sign-off Title Block
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(56, 189, 248);
      pdf.text('ENGINEERING APPROVAL', 14 + col1W + col2W, tbY + 6);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.5);
      pdf.setTextColor(148, 163, 184);
      pdf.text('DRAWN BY: HAWAII LED CAD SYSTEM', 14 + col1W + col2W, tbY + 14);
      pdf.text('APPROVED BY: ___________________', 14 + col1W + col2W, tbY + 22);
      pdf.text(`SHEET: ${validPagesCount} OF ${viewElementIds.length} | SCALE: N.T.S`, 14 + col1W + col2W, tbY + 30);
      pdf.text('STATUS: FINAL PRODUCTION SPEC', 14 + col1W + col2W, tbY + 36);
    }

    // Save Multi-Page PDF
    pdf.save(filename);
  } catch (error) {
    console.error('Failed to export multi-page PDF drawing:', error);
  }
}
