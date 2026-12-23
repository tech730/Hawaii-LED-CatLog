import React, { useState, useEffect } from 'react';
import { Zap, Maximize, LayoutGrid, ArrowLeft, Printer, Settings, FileText } from 'lucide-react';
import { ScreenDrawingStudio } from '../components/ScreenDrawingStudio';

const SCENES = [
  { id: 'indoor', name: 'Indoor LED Screen', type: 'module' },
  { id: 'outdoor', name: 'Outdoor LED Screen', type: 'module' },
  { id: 'rental', name: 'Rental Cabinet', type: 'cabinet' },
  { id: 'cob', name: 'COB (Indoor)', type: 'module' },
  { id: 'gob', name: 'GOB (Indoor)', type: 'module' },
  { id: 'gob_cabinet', name: 'GOB Cabinet Indoor', type: 'cabinet' },
  { id: 'sigma_cabinet', name: 'Sigma Cabinet Indoor (640x480)', type: 'cabinet' }
];

const BRANDS = [
  { id: 'hawaii', name: 'Hawaii LED', desc: 'Premium Official Range', img: '/images/hawaii-simulator.jpg' },
  { id: 'lampro', name: 'LAMPRO', desc: 'High Performance', img: '/images/JPG/Artboard 12-100.jpg' },
  { id: 'dahua', name: 'Dahua', desc: 'Security & Commercial', img: '/images/JPG/Artboard 5-100.jpg' },
  { id: 'custom', name: 'Customize LED', desc: 'Built to Spec', img: '/images/hawaii-simulator.jpg' },
];

const PITCH_SETS = {
  indoor: ['1.2', '1.5', '1.86', '2.0', '2.5', '3.0', '4.0'],
  outdoor: ['2.5', '3.0', '4.0', '5.9', '6.0', '6.6', '8.0', '10.0'],
  rental: ['1.9', '2.6', '3.9'],
  cob: ['1.2', '1.5', '1.86', '2.0', '2.5', '3.0', '4.0'],
  gob: ['1.2', '1.5', '1.86', '2.0', '2.5', '3.0', '4.0'],
  gob_cabinet: ['1.25', '1.53'],
  sigma_cabinet: ['1.86', '2.0', '2.5', '3.0', '4.0']
};

const CONTROL_SYSTEMS = [
  { 
    id: 'novastar', 
    name: 'Novastar', 
    group: 'High-Quality',
    models: [
      { id: 'tb20', name: 'Taurus TB20', ports: 2, capacity: 1300000, desc: 'Multimedia Player' },
      { id: 'tb40', name: 'Taurus TB40', ports: 2, capacity: 1300000, desc: 'Multimedia Player' },
      { id: 'tb60', name: 'Taurus TB60', ports: 4, capacity: 2300000, desc: 'High-End Player' },
      { id: 'tu40pro', name: 'TU40 Pro', ports: 4, capacity: 2600000, desc: 'Specialized Controller' },
      { id: 'vx600', name: 'VX600', ports: 6, capacity: 3900000, desc: 'All-in-One Controller' },
      { id: 'vx1000', name: 'VX1000', ports: 10, capacity: 6500000, desc: 'Professional Controller' },
      { id: 'vx2000pro', name: 'VX2000 Pro', ports: 20, capacity: 13000000, desc: 'Ultra-Professional Controller' },
      { id: 'h2_32', name: 'H2 (32 Port)', ports: 32, capacity: 20800000, desc: 'Modular Splicing Processor' },
      { id: 'h2_40', name: 'H2 (40 Port)', ports: 40, capacity: 26000000, desc: 'Modular Splicing Processor' },
      { id: 'h5', name: 'H5 Video Wall Processor', ports: 56, capacity: 36400000, desc: 'Modular Splicing Processor' },
      { id: 'h9', name: 'H9 Video Wall Processor', ports: 80, capacity: 65000000, desc: 'Modular Splicing Processor' },
    ]
  },
  {
    id: 'colorlight',
    name: 'Colorlight',
    group: 'High-Quality',
    models: [
      { id: 'x2s', name: 'X2s', ports: 2, capacity: 1300000, desc: 'Professional Controller' },
      { id: 'x4s', name: 'X4s', ports: 4, capacity: 2600000, desc: 'Professional Controller' },
      { id: 'x6', name: 'X6', ports: 6, capacity: 3900000, desc: 'Professional Controller' },
      { id: 'x8', name: 'X8', ports: 8, capacity: 5200000, desc: 'High-End Controller' },
      { id: 'x16', name: 'X16', ports: 16, capacity: 10000000, desc: 'Flagship Controller' },
      { id: 'z6', name: 'Z6', ports: 10, capacity: 6500000, desc: 'Broadcast Grade' },
    ]
  },
  {
    id: 'huidu',
    name: 'Huidu',
    group: 'Mid-Range',
    models: [
      { id: 'a3', name: 'A3', ports: 1, capacity: 650000, desc: 'Multimedia Player' },
      { id: 'a4', name: 'A4', ports: 2, capacity: 1300000, desc: 'Multimedia Player' },
      { id: 'a6', name: 'A6', ports: 4, capacity: 2300000, desc: 'Multimedia Player' },
      { id: 'vp1240', name: 'VP1240', ports: 4, capacity: 2600000, desc: 'Video Processor' },
      { id: 'vp1640', name: 'VP1640', ports: 6, capacity: 3900000, desc: 'Video Processor' },
    ]
  },
  {
    id: 'onbon',
    name: 'Onbon / BX',
    group: 'Mid-Range',
    models: [
      { id: 'y1', name: 'BX-Y1', ports: 2, capacity: 1300000, desc: 'Commercial Player' },
      { id: 'y3', name: 'BX-Y3', ports: 4, capacity: 2600000, desc: 'Commercial Player' },
      { id: 'y5', name: 'BX-Y5', ports: 8, capacity: 5200000, desc: 'High-End Player' },
    ]
  },
  {
    id: 'oem',
    name: 'Generic OEM',
    group: 'Low-Quality',
    models: [
      { id: 's1', name: 'Sender Box S1', ports: 1, capacity: 650000, desc: 'Basic Sender' },
      { id: 's2', name: 'Sender Box S2', ports: 2, capacity: 1300000, desc: 'Standard Sender' },
    ]
  },
];

const POWER_SUPPLIES = [
  { id: 'p1', name: 'Mean Well (Taiwan)', desc: 'Ultra Reliable' },
  { id: 'p2', name: 'Zhongdian', desc: 'Standard Grade' },
  { id: 'p3', name: 'G-Energy', desc: 'High Efficiency' },
  { id: 'p4', name: 'Chuanglian', desc: 'Value Grade' },
];

const RECEIVING_CARDS = [
  { id: 'mrv416n', model: 'Novastar MRV416N', capacity: 262144, maxW: 512, maxH: 512, spec: '512x512 Pixels (Advanced PWM)' },
  { id: 'mrv416', model: 'Novastar MRV416', capacity: 196608, maxW: 512, maxH: 384, spec: '512x384 Pixels (Standard)' },
  { id: 'mrv336', model: 'Novastar MRV336', capacity: 131072, maxW: 512, maxH: 256, spec: '512x256 Pixels (Classic)' },
  { id: 'dh7516', model: 'Novastar DH7516', capacity: 262144, maxW: 512, maxH: 512, spec: '512x512 Pixels (16-Port HUB75)' },
  { id: 'a5splus', model: 'Novastar A5s Plus', capacity: 262144, maxW: 512, maxH: 512, spec: '512x512 Pixels (Armor Series)' },
  { id: 'colorlight', model: 'Colorlight i9 Plus', capacity: 262144, maxW: 512, maxH: 512, spec: '512x512 Pixels (Colorlight)' },
  { id: 'huidu', model: 'Huidu R512T', capacity: 131072, maxW: 512, maxH: 256, spec: '512x256 Pixels (Huidu)' }
];

const Dashboard: React.FC = () => {
  // Local Config State
  const [activeSceneId, setActiveSceneId] = useState(SCENES[0].id);
  const [activeBrand, setActiveBrand] = useState(BRANDS[0]);
  const [activePitch, setActivePitch] = useState('2.5');
  const [widthCols, setWidthCols] = useState(5);
  const [heightRows, setHeightRows] = useState(3);
  const [activeControlBrand, setActiveControlBrand] = useState(CONTROL_SYSTEMS[0]);
  const [activeProcessor, setActiveProcessor] = useState(CONTROL_SYSTEMS[0].models[5]); // Default VX1000
  const [activeCard, setActiveCard] = useState(RECEIVING_CARDS[0]); // Default Novastar MRV416N
  const [activePower, setActivePower] = useState(POWER_SUPPLIES[0]);
  const [showResults, setShowResults] = useState(false);
  const [simulatorTab, setSimulatorTab] = useState<'visualizer' | 'drawing'>('visualizer');

  // Report Customization State
  const [customParams, setCustomParams] = useState<any[]>([]);
  const [customBOM, setCustomBOM] = useState<any[]>([]);
  const [isReportCustomized, setIsReportCustomized] = useState(false);

  // Measurement & Sizing State
  type MeasurementUnit = 'm' | 'ft' | 'in' | 'mm';
  type SizingMode = 'module_count' | 'dimensions' | 'target_area';
  type ModuleOrientation = 'horizontal' | 'vertical';

  const [measurementUnit, setMeasurementUnit] = useState<MeasurementUnit>('m');
  const [sizingMode, setSizingMode] = useState<SizingMode>('module_count');
  const [moduleOrientation, setModuleOrientation] = useState<ModuleOrientation>('horizontal');
  const [targetWidthInput, setTargetWidthInput] = useState<string>('1.6');
  const [targetHeightInput, setTargetHeightInput] = useState<string>('0.48');
  const [targetAreaInput, setTargetAreaInput] = useState<string>('0.77');
  const [targetRatio, setTargetRatio] = useState<string>('16:9');

  const M_TO_FT = 3.28084;
  const M_TO_IN = 39.3701;
  const M_TO_MM = 1000;
  const SQM_TO_SQFT = 10.7639;

  const convertLengthToMeters = (val: number, unit: MeasurementUnit): number => {
    if (unit === 'ft') return val / M_TO_FT;
    if (unit === 'in') return val / M_TO_IN;
    if (unit === 'mm') return val / M_TO_MM;
    return val;
  };

  const convertMetersToUnit = (meters: number, unit: MeasurementUnit): number => {
    if (unit === 'ft') return meters * M_TO_FT;
    if (unit === 'in') return meters * M_TO_IN;
    if (unit === 'mm') return meters * M_TO_MM;
    return meters;
  };

  const convertAreaToSqm = (val: number, unit: MeasurementUnit): number => {
    if (unit === 'ft' || unit === 'in') return val / SQM_TO_SQFT;
    return val;
  };

  const convertSqmToUnit = (sqm: number, unit: MeasurementUnit): number => {
    if (unit === 'ft' || unit === 'in') return sqm * SQM_TO_SQFT;
    return sqm;
  };

  const formatLengthWithUnit = (meters: number, unit: MeasurementUnit): string => {
    if (unit === 'ft') return `${(meters * M_TO_FT).toFixed(2)} ft`;
    if (unit === 'in') return `${(meters * M_TO_IN).toFixed(1)} in`;
    if (unit === 'mm') return `${Math.round(meters * M_TO_MM)} mm`;
    return `${meters.toFixed(2)} m`;
  };

  const formatAreaWithUnit = (sqm: number, unit: MeasurementUnit): string => {
    if (unit === 'ft' || unit === 'in') return `${(sqm * SQM_TO_SQFT).toFixed(2)} sq ft`;
    return `${sqm.toFixed(2)} m²`;
  };

  const handleDimensionsChange = (twStr: string, thStr: string, unit: MeasurementUnit, uW: number, uH: number) => {
    setTargetWidthInput(twStr);
    setTargetHeightInput(thStr);
    const wNum = parseFloat(twStr);
    const hNum = parseFloat(thStr);
    if (!isNaN(wNum) && !isNaN(hNum) && wNum > 0 && hNum > 0) {
      const wM = convertLengthToMeters(wNum, unit);
      const hM = convertLengthToMeters(hNum, unit);
      const cols = Math.max(1, Math.round(wM / uW));
      const rows = Math.max(1, Math.round(hM / uH));
      setWidthCols(cols);
      setHeightRows(rows);
    }
  };

  const handleTargetAreaChange = (areaStr: string, ratioStr: string, unit: MeasurementUnit, uW: number, uH: number) => {
    setTargetAreaInput(areaStr);
    setTargetRatio(ratioStr);
    const areaNum = parseFloat(areaStr);
    if (!isNaN(areaNum) && areaNum > 0) {
      const sqm = convertAreaToSqm(areaNum, unit);
      let ratioVal = 16 / 9;
      if (ratioStr === '4:3') ratioVal = 4 / 3;
      else if (ratioStr === '21:9') ratioVal = 21 / 9;
      else if (ratioStr === '8:3') ratioVal = 8 / 3;
      else if (ratioStr === '1:1') ratioVal = 1;

      const targetW = Math.sqrt(sqm * ratioVal);
      const targetH = targetW / ratioVal;

      const cols = Math.max(1, Math.round(targetW / uW));
      const rows = Math.max(1, Math.round(targetH / uH));
      setWidthCols(cols);
      setHeightRows(rows);
    }
  };

  const handleUnitChange = (newUnit: MeasurementUnit) => {
    if (newUnit === measurementUnit) return;
    const curWMeters = parseFloat(totalWidth);
    const curHMeters = parseFloat(totalHeight);
    const curAreaSqm = parseFloat(totalArea);

    setTargetWidthInput(convertMetersToUnit(curWMeters, newUnit).toFixed(2));
    setTargetHeightInput(convertMetersToUnit(curHMeters, newUnit).toFixed(2));
    setTargetAreaInput(convertSqmToUnit(curAreaSqm, newUnit).toFixed(2));
    setMeasurementUnit(newUnit);
  };

  const activeScene = SCENES.find(s => s.id === activeSceneId) || SCENES[0];
  const availablePitches = PITCH_SETS[activeSceneId as keyof typeof PITCH_SETS] || PITCH_SETS.indoor;

  // Handle Scene Change: Reset pitch if not available in new scene
  useEffect(() => {
    if (!availablePitches.includes(activePitch)) {
      setActivePitch(availablePitches[0]);
    }
  }, [activeSceneId, availablePitches, activePitch]);

  // Derived Specs
  const isOutdoor = activeSceneId === 'outdoor';

  // Brand-Specific Specs
  let brightnessRange = '600-800';
  let viewingAngle = '140°(H)/140°(V)';
  let refreshRate = '3840';
  let grayscale = '12-bit to 14-bit';

  if (activeBrand.id === 'hawaii') {
    brightnessRange = isOutdoor ? '5000-6000' : '800-1000';
    viewingAngle = '140°(H)/140°(V)';
    refreshRate = '7680';
    grayscale = '14-bit to 16-bit';
  } else if (activeBrand.id === 'dahua') {
    brightnessRange = isOutdoor ? '4000-5000' : '600-800';
    viewingAngle = '160°(H)/160°(V)';
    refreshRate = '3840';
    grayscale = '12-bit to 14-bit';
  } else if (activeBrand.id === 'lampro') {
    brightnessRange = isOutdoor ? '4000-5000' : '450-500'; // User requested Lampro indoor 450-500
    viewingAngle = '140°(H)/140°(V)';
    refreshRate = '3840';
    grayscale = '12-bit to 14-bit';
  } else {
    // Custom
    brightnessRange = isOutdoor ? '4000-5000' : '600-800';
    viewingAngle = '160°(H)/160°(V)';
    refreshRate = '3840';
    grayscale = '12-bit to 14-bit';
  }

  // Physical specs
  const isRental = activeSceneId === 'rental';
  const isGobCabinet = activeSceneId === 'gob_cabinet';
  const isSigmaCabinet = activeSceneId === 'sigma_cabinet';
  const isCabinetScene = isRental || isGobCabinet || isSigmaCabinet;

  // Base horizontal/vertical unit dimensions for current scene
  const horizUnitW = isRental ? 0.5 : (isSigmaCabinet ? 0.64 : (isGobCabinet ? 0.6 : 0.32));
  const horizUnitH = isRental ? 0.5 : (isSigmaCabinet ? 0.48 : (isGobCabinet ? 0.3375 : 0.16));
  const vertUnitW = isRental ? 0.5 : horizUnitH;
  const vertUnitH = isRental ? 0.5 : horizUnitW;

  const unitW = moduleOrientation === 'vertical' ? vertUnitW : horizUnitW;
  const unitH = moduleOrientation === 'vertical' ? vertUnitH : horizUnitH;
  const sigmaModCols = moduleOrientation === 'vertical' ? 3 : 2;
  const sigmaModRows = moduleOrientation === 'vertical' ? 2 : 3;
  const sigmaModulesPerCabinet = 6; // 640x480mm cabinet holds 2x3 = 6 pcs of 320x160mm modules
  
  const totalWidth = (widthCols * unitW).toFixed(2);
  const totalHeight = (heightRows * unitH).toFixed(2);
  const totalArea = (widthCols * unitW * heightRows * unitH).toFixed(2);
  const totalUnits = widthCols * heightRows;
  const totalSigmaModules = totalUnits * sigmaModulesPerCabinet;
  
  // Power & Weight
  let totalWeight = "";
  if (isRental) {
    totalWeight = (totalUnits * 7.6).toFixed(1);
  } else if (isSigmaCabinet) {
    const weightPerSqm = 12; // Sigma Series spec: 12 kg/sqm (Mild Steel Cabinet)
    totalWeight = (parseFloat(totalArea) * weightPerSqm).toFixed(1);
  } else {
    const weightPerSqm = 25; // User specified 25sqm weight (likely means 25kg/sqm)
    totalWeight = (parseFloat(totalArea) * weightPerSqm).toFixed(1);
  }
  const maxPowerPerSqm = isSigmaCabinet ? 440 : (isGobCabinet ? 325 : (isOutdoor ? 800 : 600));
  const typPowerPerSqm = isSigmaCabinet ? 150 : (isGobCabinet ? 160 : (isOutdoor ? 260 : 200));
  const powerMax = (parseFloat(totalArea) * maxPowerPerSqm).toFixed(0);
  const powerTyp = (parseFloat(totalArea) * typPowerPerSqm).toFixed(0);
  const ampsMax = (Number(powerMax) / 230).toFixed(1); // Single-Phase 230V AC
  const ampsAvg = (Number(powerTyp) / 230).toFixed(1);
  const amps3PhMax = (Number(powerMax) / (Math.sqrt(3) * 400)).toFixed(1); // 3-Phase 400V AC per phase
  const amps3PhAvg = (Number(powerTyp) / (Math.sqrt(3) * 400)).toFixed(1);
  const branchMcbsNeeded = Math.max(1, Math.ceil(Number(powerMax) / 2400));
  
  const heatTyp = (Number(powerTyp) * 3.41).toFixed(0);
  const heatMax = (Number(powerMax) * 3.41).toFixed(0);

  // Power Supply / Distribution BOM logic
  let powerSupplyQty = 0;
  let powerSupplyLabel = 'Power Supply';
  let powerSupplyModel = `${activePower.name} 5V 40A/60A`;
  let powerSupplySpec = activePower.desc;

  if (isRental) {
    powerSupplyQty = Math.ceil(totalUnits / 16); 
    powerSupplyLabel = 'Main Power Cable';
    powerSupplyModel = '16A Power Line';
    powerSupplySpec = '1 Cable per 16 Cabinets';
  } else if (isSigmaCabinet) {
    powerSupplyQty = totalUnits;
    powerSupplyModel = `${activePower.name} 5V 40A/60A`;
    powerSupplySpec = '1 per 640x480mm Cabinet (AC 110V/220V ±10%, 50–60Hz)';
  } else if (isGobCabinet) {
    powerSupplyQty = totalUnits;
    powerSupplyModel = activePower.name;
    powerSupplySpec = 'AC100~240V (50/60Hz)';
  } else {
    // 320x160 modules physical reach: Max 3 cols wide (320mm x 3 = 960mm max), Max 6 rows high (160mm x 6 = 960mm max), Max 10 modules per 60A PSU
    let qty = 0;
    const psuColsCount = Math.ceil(widthCols / 3);
    for (let cBlock = 0; cBlock < psuColsCount; cBlock++) {
      const blockW = Math.min(3, widthCols - cBlock * 3);
      const maxRowsForBlock = Math.min(6, Math.floor(10 / blockW));
      const psuRowsInBlock = Math.ceil(heightRows / maxRowsForBlock);
      qty += psuRowsInBlock;
    }
    powerSupplyQty = Math.max(1, qty);
  }

  // Resolution & Control Ports
  const resW = Math.round((widthCols * unitW * 1000) / parseFloat(activePitch));
  const resH = Math.round((heightRows * unitH * 1000) / parseFloat(activePitch));
  const totalPixels = resW * resH;

  // Receiver Card 512x512 Pixel Width & Height Limit Calculations
  const modResW = Math.round((unitW * 1000) / parseFloat(activePitch));
  const modResH = Math.round((unitH * 1000) / parseFloat(activePitch));

  const cardMaxW = activeCard.maxW || 512;
  const cardMaxH = activeCard.maxH || 512;

  const maxColsPerRC = Math.max(1, Math.floor(cardMaxW / modResW)); // e.g. 512 / 128 = 4 cols max
  const maxRowsPerRC = Math.max(1, Math.floor(cardMaxH / modResH)); // e.g. 512 / 64 = 8 rows max

  const rcColsNeeded = Math.ceil(widthCols / maxColsPerRC);
  const rcRowsNeeded = Math.ceil(heightRows / maxRowsPerRC);

  const receivingCardQty = isCabinetScene ? totalUnits : (rcColsNeeded * rcRowsNeeded);
  const getDefaultParams = () => [
    { id: '1', group: 'p1', category: 'Technology / Scene', label: 'Scene', value: activeScene.name, unit: '-' },
    { id: '2', group: 'p1', category: 'Pixel Pitch', label: 'Pitch', value: `P${activePitch}`, unit: 'mm' },
    { id: '3', group: 'p1', category: isCabinetScene ? 'Cabinet Size' : 'Unit Size', label: isCabinetScene ? 'Cabinet' : 'Unit', value: `${Number((unitW * 1000).toFixed(1))} x ${Number((unitH * 1000).toFixed(1))}`, unit: 'mm' },
    { id: '4', group: 'p1', category: 'Quantity', label: 'Total Pcs', value: `${widthCols} x ${heightRows} (${totalUnits})`, unit: isCabinetScene ? 'Cabinets' : 'Modules' },
    ...(isSigmaCabinet ? [
      { id: '4a', group: 'p1', category: 'Suitable LED Module', label: 'Module Fit', value: `${moduleOrientation === 'vertical' ? '160 x 320' : '320 x 160'} (${totalSigmaModules} Pcs, 6/Cabinet)`, unit: 'mm' },
      { id: '4b', group: 'p1', category: 'Cabinet Depth / Body', label: 'Depth', value: '74.0 mm Total (57.0 mm Body)', unit: 'mm' },
      { id: '4c', group: 'p1', category: 'Rear Mounting Holes', label: 'Mounting', value: '4-Ø9.0 (580×432mm) / 4-M8 (580×408mm)', unit: 'mm' },
      { id: '4d', group: 'p1', category: 'Cabinet Ports & IP', label: 'Interface', value: '220V In/Out · Top/Bottom/Side Signal · IP31/IP41', unit: 'Indoor' },
    ] : []),
    { id: '5', group: 'p2', category: 'Display Dimensions', label: 'Dimensions (W x H)', value: `${formatLengthWithUnit(parseFloat(totalWidth), measurementUnit)} x ${formatLengthWithUnit(parseFloat(totalHeight), measurementUnit)}`, unit: measurementUnit },
    { id: '6', group: 'p2', category: 'Display Area', label: 'Total Area', value: formatAreaWithUnit(parseFloat(totalArea), measurementUnit), unit: measurementUnit === 'ft' || measurementUnit === 'in' ? 'sq ft' : 'm²' },
    { id: '7', group: 'p2', category: 'Resolution', label: 'Total Pixels', value: `${resW} x ${resH}`, unit: 'Pixels' },
    { id: '8', group: 'p2', category: 'Brightness', label: 'Max Brightness', value: brightnessRange, unit: 'nits' },
    { id: '9', group: 'p2', category: 'Viewing Angle', label: 'Angle', value: viewingAngle, unit: 'H/V' },
    { id: '10', group: 'p2', category: 'Refresh', label: 'Frequency', value: refreshRate, unit: 'Hz' },
    { id: '11', group: 'p2', category: 'Grayscale', label: 'Bit Depth', value: grayscale, unit: 'bit' },
    { id: '12', group: 'p2', category: 'Heat', label: 'Heat Output', value: `${heatTyp} / ${heatMax}`, unit: 'BTU/h' },
    { id: '13', group: 'p2', category: 'Single-Phase Load (230V)', label: '1-Phase Amps', value: `${ampsMax} A (Max) / ${ampsAvg} A (Avg)`, unit: '1Ø 230V' },
    { id: '14', group: 'p2', category: '3-Phase Load (400V)', label: '3-Phase Amps', value: `${amps3PhMax} A/ph (Max) / ${amps3PhAvg} A/ph (Avg)`, unit: '3Ø 400V' },
  ];

  const panelSpec = isRental
    ? '500x500mm'
    : (isSigmaCabinet
      ? (moduleOrientation === 'vertical' ? '480x640mm' : '640x480mm')
      : (isGobCabinet
        ? (moduleOrientation === 'vertical' ? '337.5x600mm' : '600x337.5mm')
        : (moduleOrientation === 'vertical' ? '160x320mm' : '320x160mm')));
  const panelTypeStr = isRental ? 'Rental' : (isSigmaCabinet ? 'Sigma Indoor Cabinet' : (isGobCabinet ? 'GOB Cabinet' : (isOutdoor ? 'Outdoor' : 'Indoor')));

  const receivingCardModelStr = isGobCabinet ? 'Novastar' : activeCard.model;
  const receivingCardSpecStr = isSigmaCabinet
    ? `1 per ${panelSpec} Cabinet (Drives 6x 320x160mm Modules)`
    : (isGobCabinet ? '1 per Cabinet' : `${activeCard.spec} (80% Safety Load limit)`);

  const getDefaultBOM = () => isSigmaCabinet ? [
    { id: 'b0', item: 'Sigma Indoor Cabinet', model: `Sigma 640x480 Cabinet (${panelSpec} × 74mm)`, qty: totalUnits, spec: '74mm Total Depth (57mm Body), Front Magnetic, 4-Ø9.0 (580×432) / 4-M8 (580×408), IP31/IP41' },
    { id: 'b1', item: 'LED Module (320x160mm)', model: `${activeBrand.name} P${activePitch} Indoor SMD`, qty: totalSigmaModules, spec: `${moduleOrientation === 'vertical' ? '160x320mm' : '320x160mm'} Module (6 Pcs per ${panelSpec} Cabinet)` },
    { id: 'b2', item: 'Receiving Card', model: receivingCardModelStr, qty: receivingCardQty, spec: receivingCardSpecStr },
    { id: 'b3', item: 'Controller', model: `${activeControlBrand.name} ${activeProcessor.name}`, qty: 1, spec: `${activeProcessor.ports} Ports / ${activeProcessor.capacity.toLocaleString()} Pixels` },
    { id: 'b4', item: powerSupplyLabel, model: powerSupplyModel, qty: powerSupplyQty, spec: powerSupplySpec },
    { id: 'b5', item: 'Module 5V Power Cable', model: '5V DC Power Cable Splitter', qty: Math.ceil(totalSigmaModules / 2), spec: '1 DC Cable per 2 LED Modules (3 per Cabinet)' },
    { id: 'b6', item: 'Receiving Card Power Cable', model: '5V DC Receiver Power Cable', qty: receivingCardQty, spec: '1 Power Cable per Receiving Card' },
    { id: 'b7', item: 'Cat6 Signal Cable (RC Loop)', model: 'Cat6 Ethernet Patch Cord', qty: receivingCardQty, spec: 'Top/Bottom/Side Signal Port Loop (1 per Cabinet)' },
    { id: 'b8', item: '16-Pin Data Flat Cable', model: 'HUB75 Data Ribbon Cable', qty: totalSigmaModules, spec: '1 Flat Cable per LED Module (6 per Cabinet)' },
    { id: 'b9', item: '220V AC Power Loop Cable', model: 'AC 220V Input → Output Link Cable', qty: totalUnits, spec: 'Cabinet-to-Cabinet 220V Input (Bottom) to Output (Top) Loop' },
    { id: 'b11', item: 'Wall Mounting Bolts & Kit', model: 'M8 / Ø9mm Anchor & Bracket Set', qty: totalUnits * 4, spec: '4× M8 (580×408mm) & 4× Ø9.0 (580×432mm) per Cabinet' },
    { id: 'b12', item: 'Wall Mounting Sub-Frame', model: 'Slim Wall Mount Steel Frame', qty: `${Math.ceil((widthCols + 1) * parseFloat(totalHeight))} m`, spec: 'Aligned to 580mm (H) × 408/432mm (V) Cabinet Mounting Pitch' },
    { id: 'b13', item: 'Module Magnets', model: 'M4 Magnet Stud Pillars', qty: totalSigmaModules * 6, spec: '6 Magnets per 320x160mm LED Module (36 per Cabinet)' },
    { id: 'b14', item: 'Electrical Power DB', model: `Isolator + 30mA RCCB + ${branchMcbsNeeded}× 16A MCB`, qty: 1, spec: `DB-to-Screen Feed: ${branchMcbsNeeded}× 3C 2.5mm² AC Circuits + PE Earth` },
    { id: 'b15', item: 'Total Weight', model: 'Calculated Structural Load (12 kg/m²)', qty: 1, spec: `~ ${totalWeight} kg` },
    { id: 'b16', item: 'Power Consumption', model: 'Max / Avg Electrical Load (<440 W/m²)', qty: 1, spec: `${powerMax}W Max / ${powerTyp}W Avg | 1-Phase (230V): ${ampsMax}A | 3-Phase (400V): ${amps3PhMax}A/ph` },
  ] : [
    { id: 'b1', item: 'LED Module', model: `${activeBrand.name} P${activePitch} ${panelTypeStr}`, qty: totalUnits, spec: `${panelSpec} Panel` },
    { id: 'b2', item: 'Receiving Card', model: receivingCardModelStr, qty: receivingCardQty, spec: receivingCardSpecStr },
    { id: 'b3', item: 'Controller', model: `${activeControlBrand.name} ${activeProcessor.name}`, qty: 1, spec: `${activeProcessor.ports} Ports / ${activeProcessor.capacity.toLocaleString()} Pixels` },
    { id: 'b4', item: powerSupplyLabel, model: powerSupplyModel, qty: powerSupplyQty, spec: powerSupplySpec },
    { id: 'b5', item: 'Module 5V Power Cable', model: '5V DC Power Cable Splitter', qty: Math.ceil(totalUnits / 2), spec: '1 DC Cable per 2 LED Modules' },
    { id: 'b6', item: 'Receiving Card Power Cable', model: '5V DC Receiver Power Cable', qty: receivingCardQty, spec: '1 Power Cable per Receiving Card' },
    { id: 'b7', item: 'Cat6 Signal Cable (RC Loop)', model: 'Cat6 Ethernet Patch Cord', qty: receivingCardQty, spec: '1 Cat6 Cable per Receiving Card (RC to RC Loop)' },
    { id: 'b8', item: '16-Pin Data Flat Cable', model: 'HUB75 Data Ribbon Cable', qty: totalUnits, spec: '1 Flat Cable per LED Module (Module Signal Feed)' },
    { id: 'b9', item: 'PSU Loop AC Power Cable', model: '3-Core 2.5mm² Power Cable', qty: `${powerSupplyQty} m`, spec: '1 Meter per Power Supply (AC Mains Line)' },
    { id: 'b10', item: 'Laser Cut GI Sheet', model: 'GI Sheet 2mm Thickness', qty: 1, spec: `${(Math.round(widthCols * unitW * 1000) + 2)}x${(Math.round(heightRows * unitH * 1000) + 2)}mm (${formatAreaWithUnit(parseFloat(totalArea), measurementUnit)})` },
    { id: 'b11', item: 'MS Tube 40x20mm', model: 'Mild Steel Tubing Sub-Frame', qty: `${Math.ceil((widthCols + 1) * parseFloat(totalHeight))} m`, spec: '20mm Depth Structural Sub-Assembly' },
    { id: 'b12', item: 'MS Tube 50x25mm', model: 'Mild Steel Main Tube Frame', qty: `${Math.ceil((widthCols / 2 + 1) * parseFloat(totalHeight))} m`, spec: '25mm Depth Main Structure (80mm Total)' },
    { id: 'b13', item: 'Module Magnets', model: 'M4 Magnet Stud Pillars', qty: totalUnits * 6, spec: '6 Magnets per LED Module' },
    { id: 'b14', item: 'Electrical Power DB', model: `Isolator + 30mA RCCB + ${branchMcbsNeeded}× 16A MCB`, qty: 1, spec: `DB-to-Screen Feed: ${branchMcbsNeeded}× 3C 2.5mm² AC Circuits + PE Earth` },
    { id: 'b15', item: 'Total Weight', model: 'Calculated Structural Load', qty: 1, spec: `~ ${totalWeight} kg` },
    { id: 'b16', item: 'Power Consumption', model: 'Max / Avg Electrical Load', qty: 1, spec: `${powerMax}W Max / ${powerTyp}W Avg | 1-Phase (230V): ${ampsMax}A | 3-Phase (400V): ${amps3PhMax}A/ph` },
  ];

  const portsRequired = Math.ceil(totalPixels / 650000);
  const isOverCapacity = (totalPixels > activeProcessor.capacity) || (portsRequired > activeProcessor.ports);

  // Sync customizations when config changes (only if not manually overridden)
  useEffect(() => {
    if (!isReportCustomized) {
      setCustomParams(getDefaultParams());
      setCustomBOM(getDefaultBOM());
    }
  }, [activeSceneId, activeBrand, activePitch, widthCols, heightRows, activeProcessor, activePower, activeCard, measurementUnit, moduleOrientation, isReportCustomized]);
  const SimulatorVisual = (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: '400px' }}>
      
      {/* The LED Wall */}
      <div style={{ 
        position: 'relative',
        display: 'grid', 
        gridTemplateColumns: `repeat(${widthCols}, 1fr)`, 
        width: '100%',
        maxWidth: `${widthCols * (isRental ? 35 : (isSigmaCabinet || isGobCabinet ? 55 : 40))}px`,
        aspectRatio: `${totalWidth} / ${totalHeight}`,
        background: `url("/images/indoor/Hawaii Sigma Indoor P2.5-01--01-01.jpg") center/cover`,
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        zIndex: 10,
        border: '1px solid #1e293b'
      }}>
        {Array.from({ length: totalUnits }).map((_, i) => (
          <div key={i} style={{ 
            width: '100%', height: '100%', 
            borderRight: isSigmaCabinet ? '1.5px solid rgba(255,255,255,0.65)' : '1px dashed rgba(255,255,255,0.3)',
            borderBottom: isSigmaCabinet ? '1.5px solid rgba(255,255,255,0.65)' : '1px dashed rgba(255,255,255,0.3)',
            display: isSigmaCabinet ? 'grid' : 'block',
            gridTemplateColumns: isSigmaCabinet ? `repeat(${sigmaModCols}, 1fr)` : undefined,
            gridTemplateRows: isSigmaCabinet ? `repeat(${sigmaModRows}, 1fr)` : undefined
          }}>
            {isSigmaCabinet && Array.from({ length: sigmaModulesPerCabinet }).map((_, mIdx) => (
              <div key={mIdx} style={{ borderRight: '1px dashed rgba(255,255,255,0.25)', borderBottom: '1px dashed rgba(255,255,255,0.25)' }} />
            ))}
          </div>
        ))}

        {/* Dimension Guides: Top (Width) */}
        <div style={{ position: 'absolute', top: '-40px', left: 0, right: 0, height: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: '#475569', marginBottom: '4px', fontWeight: 'bold' }}>{formatLengthWithUnit(parseFloat(totalWidth), measurementUnit)} ({resW}px)</div>
          <div style={{ width: '100%', borderBottom: '1px dashed #94a3b8', position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, top: '-4px', width: '1px', height: '8px', background: '#94a3b8' }} />
            <div style={{ position: 'absolute', right: 0, top: '-4px', width: '1px', height: '8px', background: '#94a3b8' }} />
          </div>
        </div>

        {/* Dimension Guides: Right (Height) */}
        <div style={{ position: 'absolute', right: '-110px', top: 0, bottom: 0, width: '90px', display: 'flex', alignItems: 'center' }}>
          <div style={{ height: '100%', borderRight: '1px dashed #94a3b8', position: 'relative', marginRight: '8px' }}>
            <div style={{ position: 'absolute', top: 0, right: '-4px', width: '8px', height: '1px', background: '#94a3b8' }} />
            <div style={{ position: 'absolute', bottom: 0, right: '-4px', width: '8px', height: '1px', background: '#94a3b8' }} />
          </div>
          <div style={{ fontSize: '0.75rem', color: '#475569', whiteSpace: 'nowrap', fontWeight: 'bold' }}>
            {formatLengthWithUnit(parseFloat(totalHeight), measurementUnit)} <br/>({resH}px)
          </div>
        </div>
      </div>

    </div>
  );

  // --------------------------------------------------------------------------
  // RENDER: RESULTS VIEW
  // --------------------------------------------------------------------------
  if (showResults) {
    return (
      <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto', background: '#fff', minHeight: '100vh' }}>
        <div className="no-print results-header-mobile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <button onClick={() => setShowResults(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
              <ArrowLeft size={24} />
            </button>
            <h1 style={{ fontSize: '1.8rem', color: '#0f172a' }}>System Configuration Results</h1>
          </div>
          <div className="hud-stats-inner" style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => window.print()}><Printer size={16}/> Print Report</button>
            <button className="btn-primary" style={{ background: '#0f172a' }}>Finalize Quote</button>
          </div>
        </div>

        {/* Print Header (Visible only when printing) */}
        <div className="print-only" style={{ display: 'none', marginBottom: '30px', textAlign: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '20px' }}>
          <h1 style={{ fontSize: '2.4rem', color: '#0f172a', margin: 0 }}>System Configuration Report</h1>
          <p style={{ color: '#64748b', marginTop: '8px' }}>{activeBrand.name} LED Solution | {new Date().toLocaleDateString()}</p>
        </div>

        {/* Parameters Section */}
        <div style={{ marginBottom: '45px' }}>
          <div style={{ background: '#0f172a', color: '#fff', padding: '11px 19px', fontWeight: 'bold', fontSize: '0.9rem' }}>Technical Parameters</div>
          <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
            <tbody>
              {/* Parameter Group 1: Product Details */}
              {customParams.filter(p => p.group === 'p1').map((p, idx) => (
                <tr key={p.id}>
                  {idx === 0 && (
                    <td rowSpan={customParams.filter(x => x.group === 'p1').length} style={{ width: '20%', border: '1px solid #e2e8f0', padding: '13px', background: '#f8fafc', fontWeight: 'bold', fontSize: '0.85rem' }}>Product Details</td>
                  )}
                  <td style={{ width: '40%', border: '1px solid #e2e8f0', padding: '11px 19px', fontSize: '0.85rem' }}>{p.category || p.label}</td>
                  <td style={{ width: '20%', border: '1px solid #e2e8f0', padding: '11px 19px', fontWeight: 'bold', fontSize: '0.85rem' }}>{p.value}</td>
                  <td style={{ width: '20%', border: '1px solid #e2e8f0', padding: '11px 19px', color: '#64748b', fontSize: '0.85rem' }}>{p.unit}</td>
                </tr>
              ))}

              {/* Parameter Group 2: Display Performance */}
              {customParams.filter(p => p.group === 'p2').map((p, idx) => (
                <tr key={p.id}>
                  {idx === 0 && (
                    <td rowSpan={customParams.filter(x => x.group === 'p2').length} style={{ border: '1px solid #e2e8f0', padding: '13px', background: '#f8fafc', fontWeight: 'bold', fontSize: '0.85rem' }}>Display Performance</td>
                  )}
                  <td style={{ border: '1px solid #e2e8f0', padding: '11px 19px', fontSize: '0.85rem' }}>{p.category || p.label}</td>
                  <td style={{ border: '1px solid #e2e8f0', padding: '11px 19px', fontWeight: 'bold', fontSize: '0.85rem' }}>{p.value}</td>
                  <td style={{ border: '1px solid #e2e8f0', padding: '11px 19px', color: '#64748b', fontSize: '0.85rem' }}>{p.unit}</td>
                </tr>
              ))}

              {/* Fallback for un-grouped custom items */}
              {customParams.filter(p => p.group !== 'p1' && p.group !== 'p2').map((p, idx) => (
                <tr key={p.id}>
                  {idx === 0 && (
                    <td rowSpan={customParams.filter(x => x.group !== 'p1' && x.group !== 'p2').length} style={{ border: '1px solid #e2e8f0', padding: '13px', background: '#f8fafc', fontWeight: 'bold', fontSize: '0.85rem' }}>Additional Specs</td>
                  )}
                  <td style={{ border: '1px solid #e2e8f0', padding: '11px 19px', fontSize: '0.85rem' }}>{p.label}</td>
                  <td style={{ border: '1px solid #e2e8f0', padding: '11px 19px', fontWeight: 'bold', fontSize: '0.85rem' }}>{p.value}</td>
                  <td style={{ border: '1px solid #e2e8f0', padding: '11px 19px', color: '#64748b', fontSize: '0.85rem' }}>{p.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

        {/* Materials Section */}
        <div style={{ marginBottom: '45px' }}>
          <div style={{ background: '#0f172a', color: '#fff', padding: '11px 19px', fontWeight: 'bold', fontSize: '0.9rem' }}>Materials BOM</div>
          <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #e2e8f0', minWidth: '600px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', color: '#475569', fontSize: '0.85rem', textAlign: 'left' }}>
                <th style={{ padding: '11px 19px', borderBottom: '1px solid #e2e8f0' }}>Product Type</th>
                <th style={{ padding: '11px 19px', borderBottom: '1px solid #e2e8f0' }}>Model</th>
                <th style={{ padding: '11px 19px', borderBottom: '1px solid #e2e8f0' }}>Qty / Unit</th>
                <th style={{ padding: '11px 19px', borderBottom: '1px solid #e2e8f0' }}>Technical Specs</th>
              </tr>
            </thead>
            <tbody>
              {customBOM.map(b => (
                <tr key={b.id}>
                  <td style={{ padding: '11px 19px', borderBottom: '1px solid #e2e8f0', fontSize: '0.85rem' }}>{b.item}</td>
                  <td style={{ padding: '11px 19px', borderBottom: '1px solid #e2e8f0', fontWeight: '600', fontSize: '0.85rem' }}>{b.model}</td>
                  <td style={{ padding: '11px 19px', borderBottom: '1px solid #e2e8f0', fontSize: '0.85rem' }}>{b.qty}</td>
                  <td style={{ padding: '11px 19px', borderBottom: '1px solid #e2e8f0', fontSize: '0.8rem', color: '#475569' }}>{b.spec}</td>
                </tr>
              ))}
            </tbody>
          </table>
         </div>
        </div>

        {/* Wall Visualizer & CAD Technical Drawing Studio inclusion for Print/Results */}
        <div style={{ marginTop: '40px' }}>
          <div style={{ background: '#0f172a', color: '#fff', padding: '12px 20px', fontWeight: 'bold' }}>Configuration Visual</div>
          <div style={{ background: '#f8fafc', padding: '40px 20px', border: '1px solid #e2e8f0', borderTop: 'none', overflow: 'hidden' }}>
            {SimulatorVisual}
          </div>
        </div>

        {/* Technical Drawing Blueprint & PDF Studio */}
        <div className="no-print" style={{ marginTop: '30px' }}>
          <ScreenDrawingStudio
            brandName={activeBrand.name}
            sceneName={activeScene.name}
            pitch={activePitch}
            widthCols={widthCols}
            heightRows={heightRows}
            unitW={unitW}
            unitH={unitH}
            totalWidthM={totalWidth}
            totalHeightM={totalHeight}
            totalArea={totalArea}
            resW={resW}
            resH={resH}
            totalUnits={totalUnits}
            isRental={isRental}
            isCabinet={isCabinetScene}
            isSigmaCabinet={isSigmaCabinet}
            cabinetModuleCols={sigmaModCols}
            cabinetModuleRows={sigmaModRows}
            processor={`${activeControlBrand.name} ${activeProcessor.name}`}
            powerSupply={powerSupplyModel}
            totalWeightKg={totalWeight}
            powerMaxW={powerMax}
            receivingCardQty={receivingCardQty}
            receivingCardModel={receivingCardModelStr}
            receivingCardMaxW={cardMaxW}
            receivingCardMaxH={cardMaxH}
            powerSupplyQty={powerSupplyQty}
            measurementUnit={measurementUnit}
          />
        </div>

        {/* Official Catalog Download */}
        <div className="no-print" style={{ marginTop: '40px', padding: '24px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0, color: '#1e3a8a', fontSize: '1.2rem' }}>{activeBrand.name} Technical Catalog</h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: '#3b82f6' }}>Download the official PDF documentation, certifications, and detailed spec sheets.</p>
          </div>
          <a href={`/pdfs/${activeBrand.id}-catalog.pdf`} target="_blank" rel="noopener noreferrer" style={{ background: '#1d4ed8', color: '#fff', padding: '12px 24px', textDecoration: 'none', borderRadius: '6px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Printer size={16}/> Download PDF
          </a>
        </div>

      </div>
    );
  }

  // --------------------------------------------------------------------------
  // RENDER: MAIN CONFIGURATOR VIEW
  // --------------------------------------------------------------------------
  return (
    <div style={{ background: '#f1f5f9', minHeight: '100vh' }}>
      
      {/* Main App Header */}
      <header className="header-mobile" style={{ background: '#0f172a', padding: '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
        <div className="header-mobile" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img src="/images/LOGO.png" alt="Hawaii LED Logo" style={{ height: '40px', width: 'auto' }} />
          <div className="no-print" style={{ height: '24px', width: '1px', background: 'rgba(255,255,255,0.2)' }} />
          <span style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 'bold', letterSpacing: '0.025em', textAlign: 'center' }}>CONFIGURATOR PRO</span>
        </div>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <Settings size={20} color="#94a3b8" style={{ cursor: 'pointer' }} />
        </div>
      </header>

      <div className="mobile-p-20" style={{ padding: '40px 20px', maxWidth: '1600px', margin: '0 auto' }}>
        
        {/* HUD / Data Summary Bar */}
        <div className="glass-card hud-stats-bar" style={{ padding: '20px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', borderLeft: '4px solid #0f172a', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem' }}>{activeBrand.name} Configurator</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{activeScene.name} | P{activePitch} | {brightnessRange} nits</p>
        </div>
        <div className="hud-stats-inner" style={{ display: 'flex', gap: '30px', textAlign: 'right', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}><Maximize size={12} style={{marginRight:'4px'}}/>RESOLUTION</div>
            <div style={{ fontWeight: '700', fontSize: '1.2rem', color: 'var(--primary)' }}>{resW} x {resH}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}><LayoutGrid size={12} style={{marginRight:'4px'}}/>AREA / QTY</div>
            <div style={{ fontWeight: '700', fontSize: '1.2rem' }}>{formatAreaWithUnit(parseFloat(totalArea), measurementUnit)} / {totalUnits} {isCabinetScene ? 'Cabs' : 'Pcs'}</div>
            {isSigmaCabinet && (
              <div style={{ fontSize: '0.7rem', color: '#0369a1', marginTop: '2px', fontWeight: '600' }}>{totalSigmaModules} × 320x160mm Mods</div>
            )}
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}><Zap size={12} style={{marginRight:'4px'}}/>POWER (Max/Avg)</div>
            <div style={{ fontWeight: '700', fontSize: '1.2rem' }}>{powerMax}W / {powerTyp}W</div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '2px', fontWeight: '600' }}>
              1Ø (230V): {ampsMax}A · 3Ø (400V): {amps3PhMax}A/ph
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}><LayoutGrid size={12} style={{marginRight:'4px'}}/>PORTS REQ</div>
            <div style={{ fontWeight: '700', fontSize: '1.2rem', color: isOverCapacity ? '#ef4444' : 'inherit' }}>{portsRequired} Cat6</div>
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>WEIGHT</div>
            <div style={{ fontWeight: '700', fontSize: '1.2rem' }}>{totalWeight} kg</div>
          </div>
          <button 
            className="btn-outline" 
            style={{ height: '40px', padding: '0 18px', borderRadius: '4px', fontWeight: 'bold', border: isOverCapacity ? '2px solid #ef4444' : '1px solid #cbd5e1' }} 
            onClick={() => setShowResults(true)}
          >
            View Results
          </button>
          <button 
            style={{ height: '40px', padding: '0 18px', borderRadius: '4px', fontWeight: 'bold', background: '#0284c7', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }} 
            onClick={() => {
              setSimulatorTab('drawing');
            }}
          >
            <FileText size={16} /> CAD Drawing Studio
          </button>
        </div>
      </div>

      {/* Main 5-Panel Layout */}
      <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '15px', marginBottom: '24px' }}>
        
        {/* Panel 1: Select Scene */}
        <div className="glass-card" style={{ padding: '15px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '12px', color: 'var(--primary)', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>1: Select Scene</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {SCENES.map(scene => (
              <button 
                key={scene.id}
                onClick={() => setActiveSceneId(scene.id)}
                style={{
                  padding: '8px 12px',
                  textAlign: 'left',
                  background: activeSceneId === scene.id ? '#eff6ff' : 'transparent',
                  border: `1px solid ${activeSceneId === scene.id ? '#3b82f6' : '#e2e8f0'}`,
                  borderRadius: '4px',
                  cursor: 'pointer',
                  color: activeSceneId === scene.id ? '#1e40af' : '#475569',
                  fontSize: '0.9rem'
                }}
              >
                {scene.name}
              </button>
            ))}
          </div>
        </div>

        {/* Panel 2: Brand & Pitch */}
        <div className="glass-card" style={{ padding: '15px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '12px', color: 'var(--primary)', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>2: Brand & Pitch</h3>
          <div style={{ marginBottom: '12px' }}>
             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
              {BRANDS.map(brand => (
                <button
                  key={brand.id}
                  onClick={() => setActiveBrand(brand)}
                  style={{
                    padding: '6px',
                    fontSize: '0.8rem',
                    background: activeBrand.id === brand.id ? '#3b82f6' : '#f1f5f9',
                    color: activeBrand.id === brand.id ? '#fff' : '#334155',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  {brand.name}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {availablePitches.map(pitch => (
              <button
                key={pitch}
                onClick={() => setActivePitch(pitch)}
                style={{
                  padding: '4px 10px',
                  fontSize: '0.85rem',
                  background: activePitch === pitch ? '#10b981' : 'transparent',
                  color: activePitch === pitch ? '#fff' : '#475569',
                  border: `1px solid ${activePitch === pitch ? '#10b981' : '#cbd5e1'}`,
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                P{pitch}
              </button>
            ))}
          </div>

          {/* Module / Cabinet Orientation Control */}
          {!isRental && (
            <div style={{ marginTop: '12px' }}>
              <label style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', marginBottom: '4px', fontWeight: '600' }}>
                {isCabinetScene ? 'CABINET ORIENTATION' : 'MODULE ORIENTATION'}
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                <button
                  onClick={() => {
                    setModuleOrientation('horizontal');
                    if (sizingMode === 'dimensions') handleDimensionsChange(targetWidthInput, targetHeightInput, measurementUnit, horizUnitW, horizUnitH);
                    else if (sizingMode === 'target_area') handleTargetAreaChange(targetAreaInput, targetRatio, measurementUnit, horizUnitW, horizUnitH);
                  }}
                  style={{
                    padding: '5px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    background: moduleOrientation === 'horizontal' ? '#0f172a' : '#f1f5f9',
                    color: moduleOrientation === 'horizontal' ? '#fff' : '#475569',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  ↔ {Number((horizUnitW * 1000).toFixed(1))}x{Number((horizUnitH * 1000).toFixed(1))}mm
                </button>
                <button
                  onClick={() => {
                    setModuleOrientation('vertical');
                    if (sizingMode === 'dimensions') handleDimensionsChange(targetWidthInput, targetHeightInput, measurementUnit, vertUnitW, vertUnitH);
                    else if (sizingMode === 'target_area') handleTargetAreaChange(targetAreaInput, targetRatio, measurementUnit, vertUnitW, vertUnitH);
                  }}
                  style={{
                    padding: '5px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    background: moduleOrientation === 'vertical' ? '#0f172a' : '#f1f5f9',
                    color: moduleOrientation === 'vertical' ? '#fff' : '#475569',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  ↕ {Number((vertUnitW * 1000).toFixed(1))}x{Number((vertUnitH * 1000).toFixed(1))}mm
                </button>
              </div>
              {isSigmaCabinet && (
                <div style={{ marginTop: '6px', fontSize: '0.7rem', color: '#0369a1', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '4px', padding: '5px 7px', fontWeight: '500' }}>
                  74mm Depth (57mm Body) · 6× 320×160mm Modules/Cab ({totalSigmaModules} Total) · 4-Ø9.0 (580×432) & 4-M8 (580×408)
                </div>
              )}
            </div>
          )}
        </div>

        {/* Panel 3: Size & Measurement Type */}
        <div className="glass-card" style={{ padding: '15px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '10px', color: 'var(--primary)', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>3: Screen Size</span>
            <span style={{ fontSize: '0.7rem', textTransform: 'none', color: '#64748b' }}>
              {formatLengthWithUnit(parseFloat(totalWidth), measurementUnit)} x {formatLengthWithUnit(parseFloat(totalHeight), measurementUnit)}
            </span>
          </h3>

          {/* Mode Selector Tabs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px', marginBottom: '10px' }}>
            <button
              onClick={() => setSizingMode('module_count')}
              style={{
                padding: '5px 2px',
                fontSize: '0.7rem',
                fontWeight: '600',
                background: sizingMode === 'module_count' ? '#0f172a' : '#f1f5f9',
                color: sizingMode === 'module_count' ? '#fff' : '#475569',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Grid Count
            </button>
            <button
              onClick={() => {
                setSizingMode('dimensions');
                handleDimensionsChange(targetWidthInput, targetHeightInput, measurementUnit, unitW, unitH);
              }}
              style={{
                padding: '5px 2px',
                fontSize: '0.7rem',
                fontWeight: '600',
                background: sizingMode === 'dimensions' ? '#0f172a' : '#f1f5f9',
                color: sizingMode === 'dimensions' ? '#fff' : '#475569',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Dimensions
            </button>
            <button
              onClick={() => {
                setSizingMode('target_area');
                handleTargetAreaChange(targetAreaInput, targetRatio, measurementUnit, unitW, unitH);
              }}
              style={{
                padding: '5px 2px',
                fontSize: '0.7rem',
                fontWeight: '600',
                background: sizingMode === 'target_area' ? '#0f172a' : '#f1f5f9',
                color: sizingMode === 'target_area' ? '#fff' : '#475569',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Target Area
            </button>
          </div>

          {/* Unit Switcher */}
          <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '0.7rem', color: '#64748b', marginRight: '4px', fontWeight: 'bold' }}>Unit:</span>
            {(['m', 'ft', 'in', 'mm'] as MeasurementUnit[]).map(unit => (
              <button
                key={unit}
                onClick={() => handleUnitChange(unit)}
                style={{
                  padding: '3px 8px',
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  background: measurementUnit === unit ? '#0284c7' : '#f1f5f9',
                  color: measurementUnit === unit ? '#fff' : '#475569',
                  border: `1px solid ${measurementUnit === unit ? '#0284c7' : '#cbd5e1'}`,
                  borderRadius: '3px',
                  cursor: 'pointer'
                }}
              >
                {unit}
              </button>
            ))}
          </div>

          {/* Sizing Mode Body */}
          {sizingMode === 'module_count' && (
            <>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>
                  {isCabinetScene ? 'CABINET' : 'MODULE'} COLUMNS (W)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', marginTop: '4px' }}>
                  <button onClick={() => setWidthCols(Math.max(1, widthCols - 1))} style={{ width: '30px', height: '30px', border: '1px solid #cbd5e1', cursor: 'pointer', borderRadius: '4px 0 0 4px' }}>-</button>
                  <input
                    type="number"
                    value={widthCols}
                    onChange={(e) => setWidthCols(Math.max(1, parseInt(e.target.value) || 1))}
                    style={{ width: '50px', height: '30px', textAlign: 'center', fontWeight: 'bold', border: '1px solid #cbd5e1', borderLeft: 'none', borderRight: 'none', background: '#fff', outline: 'none' }}
                  />
                  <button onClick={() => setWidthCols(widthCols + 1)} style={{ width: '30px', height: '30px', border: '1px solid #cbd5e1', cursor: 'pointer', borderRadius: '0 4px 4px 0' }}>+</button>
                  <span style={{ fontSize: '0.75rem', color: '#334155', marginLeft: '10px', fontWeight: '500' }}>
                    = {formatLengthWithUnit(parseFloat(totalWidth), measurementUnit)}
                  </span>
                </div>
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>
                  {isCabinetScene ? 'CABINET' : 'MODULE'} ROWS (H)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', marginTop: '4px' }}>
                  <button onClick={() => setHeightRows(Math.max(1, heightRows - 1))} style={{ width: '30px', height: '30px', border: '1px solid #cbd5e1', cursor: 'pointer', borderRadius: '4px 0 0 4px' }}>-</button>
                  <input
                    type="number"
                    value={heightRows}
                    onChange={(e) => setHeightRows(Math.max(1, parseInt(e.target.value) || 1))}
                    style={{ width: '50px', height: '30px', textAlign: 'center', fontWeight: 'bold', border: '1px solid #cbd5e1', borderLeft: 'none', borderRight: 'none', background: '#fff', outline: 'none' }}
                  />
                  <button onClick={() => setHeightRows(heightRows + 1)} style={{ width: '30px', height: '30px', border: '1px solid #cbd5e1', cursor: 'pointer', borderRadius: '0 4px 4px 0' }}>+</button>
                  <span style={{ fontSize: '0.75rem', color: '#334155', marginLeft: '10px', fontWeight: '500' }}>
                    = {formatLengthWithUnit(parseFloat(totalHeight), measurementUnit)}
                  </span>
                </div>
              </div>
            </>
          )}

          {sizingMode === 'dimensions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '0.7rem', color: '#64748b' }}>TARGET WIDTH ({measurementUnit})</label>
                <input
                  type="number"
                  step="0.1"
                  value={targetWidthInput}
                  onChange={(e) => handleDimensionsChange(e.target.value, targetHeightInput, measurementUnit, unitW, unitH)}
                  style={{ width: '100%', padding: '6px 8px', fontSize: '0.85rem', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: '#64748b' }}>TARGET HEIGHT ({measurementUnit})</label>
                <input
                  type="number"
                  step="0.1"
                  value={targetHeightInput}
                  onChange={(e) => handleDimensionsChange(targetWidthInput, e.target.value, measurementUnit, unitW, unitH)}
                  style={{ width: '100%', padding: '6px 8px', fontSize: '0.85rem', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none' }}
                />
              </div>
              <div style={{ background: '#f8fafc', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0', fontSize: '0.75rem', marginTop: '4px' }}>
                <div style={{ color: '#0284c7', fontWeight: 'bold' }}>⚡ Grid Achieved: {widthCols} x {heightRows} ({totalUnits} Pcs)</div>
                <div style={{ color: '#475569' }}>Size: {formatLengthWithUnit(parseFloat(totalWidth), measurementUnit)} x {formatLengthWithUnit(parseFloat(totalHeight), measurementUnit)}</div>
              </div>
            </div>
          )}

          {sizingMode === 'target_area' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '0.7rem', color: '#64748b' }}>
                  TARGET AREA ({measurementUnit === 'ft' || measurementUnit === 'in' ? 'sq ft' : 'm²'})
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={targetAreaInput}
                  onChange={(e) => handleTargetAreaChange(e.target.value, targetRatio, measurementUnit, unitW, unitH)}
                  style={{ width: '100%', padding: '6px 8px', fontSize: '0.85rem', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: '#64748b' }}>ASPECT RATIO</label>
                <select
                  value={targetRatio}
                  onChange={(e) => handleTargetAreaChange(targetAreaInput, e.target.value, measurementUnit, unitW, unitH)}
                  style={{ width: '100%', padding: '6px 8px', fontSize: '0.85rem', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', background: '#fff' }}
                >
                  <option value="16:9">16 : 9 (Widescreen HD)</option>
                  <option value="4:3">4 : 3 (Standard)</option>
                  <option value="21:9">21 : 9 (Ultrawide)</option>
                  <option value="8:3">8 : 3 (Banner Screen)</option>
                  <option value="1:1">1 : 1 (Square)</option>
                </select>
              </div>
              <div style={{ background: '#f8fafc', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0', fontSize: '0.75rem', marginTop: '4px' }}>
                <div style={{ color: '#0284c7', fontWeight: 'bold' }}>⚡ Grid Achieved: {widthCols} x {heightRows} ({totalUnits} Pcs)</div>
                <div style={{ color: '#475569' }}>Area: {formatAreaWithUnit(parseFloat(totalArea), measurementUnit)}</div>
              </div>
            </div>
          )}
        </div>

        {/* Panel 4: Control System */}
        <div className="glass-card" style={{ padding: '15px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '8px', color: 'var(--primary)', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>4: Control System</h3>
          <div style={{ marginBottom: '8px', fontSize: '0.75rem', fontWeight: '600', color: isOverCapacity ? '#ef4444' : '#64748b', background: isOverCapacity ? '#fef2f2' : 'transparent', padding: '4px', borderRadius: '4px' }}>
             Required: ~ {portsRequired} Cat6 Port(s)
             {isOverCapacity && <div style={{ fontSize: '0.65rem' }}>⚠️ Upgrade Controller</div>}
          </div>
          
          {/* Brand Switcher */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '4px', marginBottom: '8px' }}>
            {CONTROL_SYSTEMS.map(brand => (
              <button key={brand.id} onClick={() => { setActiveControlBrand(brand); setActiveProcessor(brand.models[0]); }} style={{
                padding: '4px',
                fontSize: '0.75rem',
                background: activeControlBrand.id === brand.id ? '#3b82f6' : '#f1f5f9',
                color: activeControlBrand.id === brand.id ? '#fff' : '#475569',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}>
                {brand.name}
              </button>
            ))}
          </div>

          {/* Model Switcher */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '180px', overflowY: 'auto', paddingRight: '4px' }}>
            {activeControlBrand.models.map(m => (
              <button key={m.id} onClick={() => setActiveProcessor(m)} style={{
                padding: '6px 8px',
                textAlign: 'left',
                background: activeProcessor.id === m.id ? '#eff6ff' : 'transparent',
                border: `1px solid ${activeProcessor.id === m.id ? '#3b82f6' : '#e2e8f0'}`,
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.8rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>{m.name}</span>
              </button>
            ))}
          </div>

          {/* Receiving Card Model Selector */}
          <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#475569', display: 'block', marginBottom: '4px' }}>Receiver Card Model:</label>
            <select
              value={activeCard.id}
              onChange={(e) => {
                const found = RECEIVING_CARDS.find(rc => rc.id === e.target.value);
                if (found) setActiveCard(found);
              }}
              style={{ width: '100%', padding: '6px 8px', fontSize: '0.8rem', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontWeight: '600' }}
            >
              {RECEIVING_CARDS.map(rc => (
                <option key={rc.id} value={rc.id}>{rc.model} ({rc.maxW}x{rc.maxH})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Panel 5: Power Supply */}
        <div className="glass-card" style={{ padding: '15px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '12px', color: 'var(--primary)', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>5: Power Supply</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {POWER_SUPPLIES.map(p => (
              <button key={p.id} onClick={() => setActivePower(p)} style={{
                padding: '6px 10px',
                textAlign: 'left',
                background: activePower.id === p.id ? '#eff6ff' : 'transparent',
                border: `1px solid ${activePower.id === p.id ? '#3b82f6' : '#e2e8f0'}`,
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.85rem'
              }}>
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Panel 6: Report Customization */}
        <div className="glass-card" style={{ padding: '15px', borderLeft: isReportCustomized ? '4px solid #f59e0b' : '4px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
            <h3 style={{ fontSize: '1rem', color: 'var(--primary)', margin: 0 }}>6: Report Editor</h3>
            <button 
              onClick={() => setIsReportCustomized(!isReportCustomized)}
              style={{ padding: '4px 8px', fontSize: '0.7rem', background: isReportCustomized ? '#f59e0b' : '#64748b', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              {isReportCustomized ? 'MANUAL MODE' : 'AUTO MODE'}
            </button>
          </div>

          {!isReportCustomized ? (
            <div style={{ fontSize: '0.75rem', color: '#64748b', background: '#f8fafc', padding: '10px', borderRadius: '4px' }}>
              Report uses automatic calculations. Click <strong>MANUAL MODE</strong> to customize rows.
            </div>
          ) : (
            <div style={{ maxHeight: '300px', overflowY: 'auto', paddingRight: '4px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '8px', color: '#0f172a' }}>Parameters</div>
              {customParams.map((p, idx) => (
                <div key={p.id} style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                  <input style={{ flex: 1, fontSize: '0.7rem', padding: '2px 4px' }} value={p.label} onChange={(e) => {
                    const newP = [...customParams];
                    newP[idx].label = e.target.value;
                    setCustomParams(newP);
                  }} />
                  <input style={{ width: '60px', fontSize: '0.7rem', padding: '2px 4px' }} value={p.value} onChange={(e) => {
                    const newP = [...customParams];
                    newP[idx].value = e.target.value;
                    setCustomParams(newP);
                  }} />
                  <button onClick={() => setCustomParams(customParams.filter((_, i) => i !== idx))} style={{ color: '#ef4444', border: 'none', background: 'none', cursor: 'pointer' }}>×</button>
                </div>
              ))}
              <button 
                onClick={() => setCustomParams([...customParams, { id: Date.now().toString(), label: 'New Param', value: 'Value', unit: '-' }])}
                style={{ width: '100%', padding: '4px', fontSize: '0.7rem', marginTop: '4px', border: '1px dashed #cbd5e1', background: 'none', cursor: 'pointer' }}
              >+ Add Param</button>

              <div style={{ fontSize: '0.8rem', fontWeight: 'bold', margin: '12px 0 8px', color: '#0f172a' }}>Materials BOM</div>
              {customBOM.map((b, idx) => (
                <div key={b.id} style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                  <input style={{ flex: 1, fontSize: '0.7rem', padding: '2px 4px' }} value={b.item} onChange={(e) => {
                    const newB = [...customBOM];
                    newB[idx].item = e.target.value;
                    setCustomBOM(newB);
                  }} />
                  <input style={{ width: '40px', fontSize: '0.7rem', padding: '2px 4px' }} value={b.qty} onChange={(e) => {
                    const newB = [...customBOM];
                    newB[idx].qty = e.target.value;
                    setCustomBOM(newB);
                  }} />
                  <button onClick={() => setCustomBOM(customBOM.filter((_, i) => i !== idx))} style={{ color: '#ef4444', border: 'none', background: 'none', cursor: 'pointer' }}>×</button>
                </div>
              ))}
              <button 
                onClick={() => setCustomBOM([...customBOM, { id: Date.now().toString(), item: 'New Item', model: 'Model Name', qty: 1, spec: 'Tech Spec' }])}
                style={{ width: '100%', padding: '4px', fontSize: '0.7rem', marginTop: '4px', border: '1px dashed #cbd5e1', background: 'none', cursor: 'pointer' }}
              >+ Add BOM Item</button>
            </div>
          )}

          <button 
            onClick={() => setShowResults(true)} 
            style={{ 
              width: '100%', 
              marginTop: '20px', 
              padding: '12px', 
              background: '#0f172a', 
              color: '#fff', 
              border: 'none', 
              borderRadius: '6px', 
              fontWeight: 'bold', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Printer size={18} /> GENERATE REPORT
          </button>
        </div>


      </div>

      {/* Advanced Simulator & Technical CAD Drawing Studio */}
      <div className="glass-card" style={{ padding: '0', background: '#f8fafc', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', minHeight: '600px', border: '1px solid #e2e8f0' }}>
        
        {/* Header toolbar for simulator & studio */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', background: '#fff', gap: '12px' }}>
          <div style={{ color: '#0f172a', fontSize: '1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={18} color="#3b82f6"/> 
              Interactive Wall Simulator
            </div>

            {/* Tab Selector */}
            <div style={{ display: 'flex', gap: '4px', background: '#f1f5f9', padding: '4px', borderRadius: '6px' }}>
              <button 
                onClick={() => setSimulatorTab('visualizer')}
                style={{ padding: '4px 12px', fontSize: '0.8rem', fontWeight: 'bold', border: 'none', borderRadius: '4px', cursor: 'pointer', background: simulatorTab === 'visualizer' ? '#0f172a' : 'transparent', color: simulatorTab === 'visualizer' ? '#fff' : '#64748b' }}
              >
                3D Visualizer
              </button>
              <button 
                onClick={() => setSimulatorTab('drawing')}
                style={{ padding: '4px 12px', fontSize: '0.8rem', fontWeight: 'bold', border: 'none', borderRadius: '4px', cursor: 'pointer', background: simulatorTab === 'drawing' ? '#0f172a' : 'transparent', color: simulatorTab === 'drawing' ? '#fff' : '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <FileText size={14} color="#38bdf8" /> CAD Drawing & PDF Studio
              </button>
            </div>
          </div>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Unit Layout: {isRental
              ? '500x500mm Rental Cabinet'
              : (isSigmaCabinet
                ? `${panelSpec} Sigma Cabinet (6× 320x160mm Modules)`
                : (isGobCabinet ? `${panelSpec} GOB Cabinet` : `${panelSpec} Module`))}
          </div>
        </div>

        {/* Canvas Area */}
        {simulatorTab === 'visualizer' ? (
          <div style={{ flex: 1, position: 'relative', padding: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {SimulatorVisual}
          </div>
        ) : (
          <div style={{ padding: '20px' }}>
            <ScreenDrawingStudio
              brandName={activeBrand.name}
              sceneName={activeScene.name}
              pitch={activePitch}
              widthCols={widthCols}
              heightRows={heightRows}
              unitW={unitW}
              unitH={unitH}
              totalWidthM={totalWidth}
              totalHeightM={totalHeight}
              totalArea={totalArea}
              resW={resW}
              resH={resH}
              totalUnits={totalUnits}
              isRental={isRental}
              isCabinet={isCabinetScene}
              isSigmaCabinet={isSigmaCabinet}
              cabinetModuleCols={sigmaModCols}
              cabinetModuleRows={sigmaModRows}
              processor={`${activeControlBrand.name} ${activeProcessor.name}`}
              powerSupply={powerSupplyModel}
              totalWeightKg={totalWeight}
              powerMaxW={powerMax}
              receivingCardQty={receivingCardQty}
              receivingCardModel={receivingCardModelStr}
              receivingCardMaxW={cardMaxW}
              receivingCardMaxH={cardMaxH}
              powerSupplyQty={powerSupplyQty}
              measurementUnit={measurementUnit}
            />
          </div>
        )}
      </div>
    </div>
  </div>
);
};

export default Dashboard;
