import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Player, MatchType } from '../types';
import { calculateBatting, calculateBowling, calculateFielding, ballsToOversString, parseOversToBalls } from './cricketCalculations';

export const exportPlayerPdfWithJsPdf = (player: Player, format: MatchType) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const bStats = player.stats[format].batting;
  const boStats = player.stats[format].bowling;
  const fStats = player.stats[format].fielding;

  const battCalc = calculateBatting(bStats);
  const bowlCalc = calculateBowling(boStats);
  const fieldCalc = calculateFielding(fStats);

  // Styling palette
  const PRIMARY = [15, 81, 50]; // Deep turf green
  const SECONDARY = [79, 70, 229]; // Indigo
  const TEXT_DARK = [33, 37, 41];
  const TEXT_MUTED = [108, 117, 125];
  const BG_LIGHT = [248, 249, 250];
  const BORDER_COLOR = [222, 226, 230];

  let y = 15;

  // Header Banner
  doc.setFillColor(PRIMARY[0], PRIMARY[1], PRIMARY[2]);
  doc.rect(15, y, 180, 22, 'F');

  // Title inside banner
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('CRICKET PERFORMANCE ANALYST REPORT', 20, y + 14);

  y += 28;

  // Player Basic Details Card
  doc.setFillColor(BG_LIGHT[0], BG_LIGHT[1], BG_LIGHT[2]);
  doc.rect(15, y, 180, 26, 'F');
  doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
  doc.rect(15, y, 180, 26, 'S');

  // Player info labels
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(PRIMARY[0], PRIMARY[1], PRIMARY[2]);
  doc.text(player.name.toUpperCase(), 20, y + 10);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
  doc.text('Team / Country:', 20, y + 18);
  doc.text('Primary Role:', 95, y + 18);
  doc.text('Match Format:', 145, y + 18);

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(TEXT_DARK[0], TEXT_DARK[1], TEXT_DARK[2]);
  doc.text(player.team || 'N/A', 46, y + 18);
  doc.text(player.role || 'N/A', 118, y + 18);
  doc.text(format, 169, y + 18);

  y += 34;

  // 1. Batting Analysis Section
  doc.setFillColor(PRIMARY[0], PRIMARY[1], PRIMARY[2]);
  doc.rect(15, y, 180, 6, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text('1. BATTING PERFORMANCE ANALYSIS', 18, y + 4.5);

  y += 9;

  // Batting Grid
  const battingGrid = [
    [
      { label: 'Matches Played', val: bStats.matches },
      { label: 'Total Runs', val: bStats.runs },
      { label: '100s Scored', val: bStats.hundreds },
      { label: 'Balls Faced', val: bStats.ballsFaced }
    ],
    [
      { label: 'Innings Played', val: bStats.innings },
      { label: 'Total Dismissals', val: bStats.dismissals },
      { label: '50s Scored', val: bStats.fifties },
      { label: 'Batting Average', val: battCalc.average.toFixed(2), highlight: true }
    ],
    [
      { label: 'Highest Score', val: `${bStats.highestScore}${bStats.highestScoreNotOut ? '*' : ''}` },
      { label: 'Ducks (0s)', val: bStats.zeros },
      { label: 'Boundary 4s / 6s', val: `${bStats.fours} / ${bStats.sixes}` },
      { label: 'Strike Rate', val: battCalc.strikeRate.toFixed(2), highlight: true }
    ]
  ];

  const colWidth = 45;
  const rowHeight = 8;

  battingGrid.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      const cx = 15 + (colIndex * colWidth);
      const cy = y + (rowIndex * rowHeight);
      
      // Draw grid borders
      doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
      doc.setFillColor(cell.highlight ? 240 : 255, cell.highlight ? 245 : 255, cell.highlight ? 241 : 255);
      doc.rect(cx, cy, colWidth, rowHeight, 'FD');

      // Label
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
      doc.text(cell.label, cx + 2, cy + 3);

      // Value
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(cell.highlight ? PRIMARY[0] : TEXT_DARK[0], cell.highlight ? PRIMARY[1] : TEXT_DARK[1], cell.highlight ? PRIMARY[2] : TEXT_DARK[2]);
      doc.text(String(cell.val), cx + 2, cy + 6.5);
    });
  });

  y += (battingGrid.length * rowHeight) + 10;

  // 2. Bowling Analysis Section
  doc.setFillColor(PRIMARY[0], PRIMARY[1], PRIMARY[2]);
  doc.rect(15, y, 180, 6, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text('2. BOWLING PERFORMANCE ANALYSIS', 18, y + 4.5);

  y += 9;

  // Bowling Grid
  const totalOvers = boStats.overs;
  const totalBalls = parseOversToBalls(totalOvers);

  const bowlingGrid = [
    [
      { label: 'Matches', val: boStats.matches },
      { label: 'Total Wickets', val: boStats.wickets },
      { label: 'Boundaries (4s / 6s)', val: `${boStats.foursGiven} / ${boStats.sixesGiven}` },
      { label: 'Economy Rate', val: bowlCalc.economy.toFixed(2), highlight: true }
    ],
    [
      { label: 'Innings', val: boStats.innings },
      { label: 'Runs Conceded', val: boStats.runsConceded },
      { label: 'Wides Bowled', val: boStats.wides },
      { label: 'Bowling Average', val: bowlCalc.average > 0 ? bowlCalc.average.toFixed(2) : 'N/A', highlight: true }
    ],
    [
      { label: 'Overs Bowled', val: totalOvers.toFixed(1) },
      { label: 'Maiden Overs', val: boStats.maidens },
      { label: 'No Balls Bowled', val: boStats.noBalls },
      { label: 'Bowling Strike Rate', val: bowlCalc.strikeRate > 0 ? bowlCalc.strikeRate.toFixed(2) : 'N/A', highlight: true }
    ]
  ];

  bowlingGrid.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      const cx = 15 + (colIndex * colWidth);
      const cy = y + (rowIndex * rowHeight);
      
      doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
      doc.setFillColor(cell.highlight ? 240 : 255, cell.highlight ? 245 : 255, cell.highlight ? 241 : 255);
      doc.rect(cx, cy, colWidth, rowHeight, 'FD');

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
      doc.text(cell.label, cx + 2, cy + 3);

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(cell.highlight ? PRIMARY[0] : TEXT_DARK[0], cell.highlight ? PRIMARY[1] : TEXT_DARK[1], cell.highlight ? PRIMARY[2] : TEXT_DARK[2]);
      doc.text(String(cell.val), cx + 2, cy + 6.5);
    });
  });

  y += (bowlingGrid.length * rowHeight) + 10;

  // 3. Fielding Analysis Section
  doc.setFillColor(PRIMARY[0], PRIMARY[1], PRIMARY[2]);
  doc.rect(15, y, 180, 6, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text('3. FIELDING PERFORMANCE ANALYSIS', 18, y + 4.5);

  y += 9;

  // Fielding Grid
  const fieldingGrid = [
    [
      { label: 'Catches Taken', val: fStats.catchesTaken },
      { label: 'Runs Saved', val: fStats.runsSaved },
      { label: 'Stumpings Made', val: fStats.stumpingsTaken },
      { label: 'Runouts Taken', val: fStats.runoutsTaken }
    ],
    [
      { label: 'Catches Dropped', val: fStats.catchesDropped },
      { label: 'Runs Conceded', val: fStats.runsGiven },
      { label: 'Stumpings Missed', val: fStats.stumpingsMissed },
      { label: 'Runouts Missed', val: fStats.runoutsMissed }
    ],
    [
      { label: 'Catch Efficiency', val: `${fieldCalc.catchEfficiency.toFixed(1)}%`, highlight: true },
      { label: 'Net Runs Saved', val: fieldCalc.netRunsSaved, highlight: true },
      { label: 'Stumping Efficiency', val: `${fieldCalc.stumpingEfficiency.toFixed(1)}%`, highlight: true },
      { label: 'Runout Success Rate', val: `${fieldCalc.runoutEfficiency.toFixed(1)}%`, highlight: true }
    ]
  ];

  fieldingGrid.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      const cx = 15 + (colIndex * colWidth);
      const cy = y + (rowIndex * rowHeight);
      
      doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
      doc.setFillColor(cell.highlight ? 240 : 255, cell.highlight ? 245 : 255, cell.highlight ? 241 : 255);
      doc.rect(cx, cy, colWidth, rowHeight, 'FD');

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
      doc.text(cell.label, cx + 2, cy + 3);

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(cell.highlight ? PRIMARY[0] : TEXT_DARK[0], cell.highlight ? PRIMARY[1] : TEXT_DARK[1], cell.highlight ? PRIMARY[2] : TEXT_DARK[2]);
      doc.text(String(cell.val), cx + 2, cy + 6.5);
    });
  });

  // Footer Branding - Page 1 of 2
  doc.setFont('Helvetica', 'oblique');
  doc.setFontSize(8);
  doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
  doc.text(`Generated on ${new Date().toLocaleDateString()} via Cricket Performance Analyst Applet`, 15, 285);
  doc.text(`Page 1 of 2`, 185, 285, { align: 'right' });

  // Add Page 2 dynamically for high-resolution vector visual charts
  doc.addPage();
  let yPage2 = 14;

  // Header Banner Page 2
  doc.setFillColor(PRIMARY[0], PRIMARY[1], PRIMARY[2]);
  doc.rect(15, yPage2, 180, 14, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text('VISUAL METRIC CHARTS & RADIAL ANALYSIS', 20, yPage2 + 9.5);

  yPage2 += 21;

  // Retrieve configurations/colors
  const formatsList: MatchType[] = ['T20', 'ODI', 'Test'];
  const chartColors = {
    avgColor: [16, 124, 65], // Green
    srColor: [79, 70, 229],  // Indigo
    ecoColor: [14, 165, 233], // Sky Blue
    wktColor: [244, 63, 94]   // Rose Red
  };

  // Chart Block A: Batting Visual Trends
  doc.setFillColor(BG_LIGHT[0], BG_LIGHT[1], BG_LIGHT[2]);
  doc.rect(15, yPage2, 180, 68, 'F');
  doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
  doc.rect(15, yPage2, 180, 68, 'S');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(TEXT_DARK[0], TEXT_DARK[1], TEXT_DARK[2]);
  doc.text('A. BATTING MULTI-FORMAT COMPARISON', 20, yPage2 + 6.5);

  // Legends
  doc.setFillColor(chartColors.avgColor[0], chartColors.avgColor[1], chartColors.avgColor[2]);
  doc.rect(120, yPage2 + 3.8, 3.5, 3.5, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
  doc.text('Avg', 125, yPage2 + 6.7);

  doc.setFillColor(chartColors.srColor[0], chartColors.srColor[1], chartColors.srColor[2]);
  doc.rect(150, yPage2 + 3.8, 3.5, 3.5, 'F');
  doc.text('Strike Rate (SR)', 155, yPage2 + 6.7);

  let chartY = yPage2 + 16;
  formatsList.forEach((fmt) => {
    const b = player.stats[fmt].batting;
    const calc = calculateBatting(b);

    // Format label
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(TEXT_DARK[0], TEXT_DARK[1], TEXT_DARK[2]);
    doc.text(fmt, 20, chartY + 5.5);

    // Grid baseline
    doc.setDrawColor(230, 235, 240);
    doc.line(38, chartY - 2.5, 180, chartY - 2.5);

    // Average Bar (Mapped up to 100 maximum, represented by max width 100mm)
    // scale: average / 100 * 100mm => value in mm matches value directly
    const barWeight = 4;
    const avgBarWidth = Math.min(100, Math.max(0.5, calc.average));
    doc.setFillColor(chartColors.avgColor[0], chartColors.avgColor[1], chartColors.avgColor[2]);
    doc.rect(38, chartY, avgBarWidth, barWeight, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(chartColors.avgColor[0], chartColors.avgColor[1], chartColors.avgColor[2]);
    doc.text(calc.average > 0 ? calc.average.toFixed(1) : '0', 40.5 + avgBarWidth, chartY + 3.2);

    // Strike Rate Bar (Mapped up to 200 maximum, represented by max width 100mm)
    // scale: strikeRate / 200 * 100mm => value / 2 matches representation
    const srBarWidth = Math.min(100, Math.max(0.5, calc.strikeRate / 2));
    doc.setFillColor(chartColors.srColor[0], chartColors.srColor[1], chartColors.srColor[2]);
    doc.rect(38, chartY + 5.5, srBarWidth, barWeight, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(chartColors.srColor[0], chartColors.srColor[1], chartColors.srColor[2]);
    doc.text(calc.strikeRate > 0 ? calc.strikeRate.toFixed(1) : '0', 40.5 + srBarWidth, chartY + 8.7);

    chartY += 15;
  });

  yPage2 += 75;

  // Chart Block B: Bowling Visual Trends
  doc.setFillColor(BG_LIGHT[0], BG_LIGHT[1], BG_LIGHT[2]);
  doc.rect(15, yPage2, 180, 68, 'F');
  doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
  doc.rect(15, yPage2, 180, 68, 'S');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(TEXT_DARK[0], TEXT_DARK[1], TEXT_DARK[2]);
  doc.text('B. BOWLING MULTI-FORMAT COMPARISON', 20, yPage2 + 6.5);

  // Legends
  doc.setFillColor(chartColors.wktColor[0], chartColors.wktColor[1], chartColors.wktColor[2]);
  doc.rect(120, yPage2 + 3.8, 3.5, 3.5, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
  doc.text('Wickets', 125, yPage2 + 6.7);

  doc.setFillColor(chartColors.ecoColor[0], chartColors.ecoColor[1], chartColors.ecoColor[2]);
  doc.rect(150, yPage2 + 3.8, 3.5, 3.5, 'F');
  doc.text('Economy Rate', 155, yPage2 + 6.7);

  chartY = yPage2 + 16;
  formatsList.forEach((fmt) => {
    const bo = player.stats[fmt].bowling;
    const calc = calculateBowling(bo);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(TEXT_DARK[0], TEXT_DARK[1], TEXT_DARK[2]);
    doc.text(fmt, 20, chartY + 5.5);

    // Baseline grid
    doc.setDrawColor(230, 235, 240);
    doc.line(38, chartY - 2.5, 180, chartY - 2.5);

    // Wickets Bar (Mapped up to 100 maximum, represented by max width 100mm)
    // Scale: wickets / 100 * 100mm = 1mm per wicket
    const barWeight = 4;
    const wktBarWidth = Math.min(100, Math.max(0.5, bo.wickets));
    doc.setFillColor(chartColors.wktColor[0], chartColors.wktColor[1], chartColors.wktColor[2]);
    doc.rect(38, chartY, wktBarWidth, barWeight, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(chartColors.wktColor[0], chartColors.wktColor[1], chartColors.wktColor[2]);
    doc.text(String(bo.wickets), 40.5 + wktBarWidth, chartY + 3.2);

    // Economy Bar (Mapped up to 12 maximum, represented by max width 120mm representing 10mm per unit)
    // Scale: economy * 8
    const ecoBarWidth = Math.min(100, Math.max(0.5, calc.economy * 8));
    doc.setFillColor(chartColors.ecoColor[0], chartColors.ecoColor[1], chartColors.ecoColor[2]);
    doc.rect(38, chartY + 5.5, ecoBarWidth, barWeight, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(chartColors.ecoColor[0], chartColors.ecoColor[1], chartColors.ecoColor[2]);
    doc.text(calc.economy > 0 ? calc.economy.toFixed(2) : '0', 40.5 + ecoBarWidth, chartY + 8.7);

    chartY += 15;
  });

  yPage2 += 75;

  // Chart Block C: Fielding Efficiencies
  doc.setFillColor(BG_LIGHT[0], BG_LIGHT[1], BG_LIGHT[2]);
  doc.rect(15, yPage2, 180, 48, 'F');
  doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
  doc.rect(15, yPage2, 180, 48, 'S');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(TEXT_DARK[0], TEXT_DARK[1], TEXT_DARK[2]);
  doc.text(`C. FIELDING EFFICIENCIES - ${format.toUpperCase()} DISCIPLINE (%)`, 20, yPage2 + 6.5);

  const fieldingData = [
    { title: 'Catch Efficiency', rate: fieldCalc.catchEfficiency, color: [16, 124, 65] },
    { title: 'Stumping Accuracy', rate: fieldCalc.stumpingEfficiency, color: [245, 158, 11] },
    { title: 'Runout Success Ratio', rate: fieldCalc.runoutEfficiency, color: [79, 70, 229] }
  ];

  chartY = yPage2 + 15;
  fieldingData.forEach((item) => {
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(TEXT_DARK[0], TEXT_DARK[1], TEXT_DARK[2]);
    doc.text(item.title, 20, chartY + 3);

    // Bar representing % width (scale: rate / 100 * 100mm max)
    const barLen = Math.min(100, Math.max(0.5, item.rate));
    doc.setFillColor(item.color[0], item.color[1], item.color[2]);
    doc.rect(52, chartY, barLen, 4, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(item.color[0], item.color[1], item.color[2]);
    doc.text(`${item.rate.toFixed(1)}%`, 54 + barLen, chartY + 3.2);

    chartY += 10;
  });

  // Footer Branding - Page 2 of 2
  doc.setFont('Helvetica', 'oblique');
  doc.setFontSize(8);
  doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
  doc.text(`Generated on ${new Date().toLocaleDateString()} via Cricket Performance Analyst Applet`, 15, 285);
  doc.text(`Page 2 of 2`, 185, 285, { align: 'right' });

  // Save PDF Report securely by creating a Blob with correct MIME type
  // This avoids iPad/Android Chrome/Safari downloads getting corrupted as '.bin' or failing
  const filename = `${player.name.toLowerCase().replace(/\s+/g, '_')}_${format.toLowerCase()}_report.pdf`;
  try {
    const blob = doc.output('blob');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      try {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (rmErr) {
        // Suppress
      }
    }, 150);
  } catch (error) {
    console.error('Unified custom download fallback triggered:', error);
    doc.save(filename);
  }
};

// Helper function to convert oklch string to standard rgb or rgba color string
const replaceOklchWithRgb = (cssText: string): string => {
  const oklchRegex = /oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/gi;

  return cssText.replace(oklchRegex, (match, lStr, cStr, hStr, oStr) => {
    try {
      let L = lStr.endsWith('%') ? parseFloat(lStr) / 100 : parseFloat(lStr);
      let C = parseFloat(cStr);
      let H = parseFloat(hStr);

      let opacity = 1;
      if (oStr) {
        opacity = oStr.endsWith('%') ? parseFloat(oStr) / 100 : parseFloat(oStr);
        if (isNaN(opacity)) opacity = 1;
      }

      // Convert OKLCH to OKLAB
      const hRad = (H * Math.PI) / 180;
      const a = C * Math.cos(hRad);
      const bVal = C * Math.sin(hRad);

      // OKLAB to LMS
      const l_ = L + 0.3963377774 * a + 0.2158037573 * bVal;
      const m_ = L - 0.1055613458 * a - 0.0638541728 * bVal;
      const s_ = L - 0.0894841775 * a - 1.2914855480 * bVal;

      // Cube LMS
      const lCube = l_ * l_ * l_;
      const mCube = m_ * m_ * m_;
      const sCube = s_ * s_ * s_;

      // LMS to linear sRGB
      let r_lin = +4.0767416621 * lCube - 3.3077115913 * mCube + 0.2309699292 * sCube;
      let g_lin = -1.2684380046 * lCube + 2.6097574011 * mCube - 0.3413193965 * sCube;
      let b_lin = -0.0041960863 * lCube - 0.7034186147 * mCube + 1.7076147010 * sCube;

      // Gamma correction helper
      const gamma = (val: number) => {
        return val <= 0.0031308 ? 12.92 * val : 1.055 * Math.pow(val, 1 / 2.4) - 0.055;
      };

      let r = Math.round(Math.min(255, Math.max(0, gamma(r_lin) * 255)));
      let g = Math.round(Math.min(255, Math.max(0, gamma(g_lin) * 255)));
      let b = Math.round(Math.min(255, Math.max(0, gamma(b_lin) * 255)));

      if (opacity === 1) {
        return `rgb(${r}, ${g}, ${b})`;
      } else {
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      }
    } catch (err) {
      return 'rgb(0, 0, 0)';
    }
  });
};

// Helper function to convert oklab string to standard rgb or rgba color string
const replaceOklabWithRgb = (cssText: string): string => {
  const oklabRegex = /oklab\(\s*([\d.]+%?)\s+([+-]?[\d.]+)\s+([+-]?[\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/gi;

  return cssText.replace(oklabRegex, (match, lStr, aStr, bStr, oStr) => {
    try {
      let L = lStr.endsWith('%') ? parseFloat(lStr) / 100 : parseFloat(lStr);
      let a = parseFloat(aStr);
      let bVal = parseFloat(bStr);

      let opacity = 1;
      if (oStr) {
        opacity = oStr.endsWith('%') ? parseFloat(oStr) / 100 : parseFloat(oStr);
        if (isNaN(opacity)) opacity = 1;
      }

      // OKLAB to LMS
      const l_ = L + 0.3963377774 * a + 0.2158037573 * bVal;
      const m_ = L - 0.1055613458 * a - 0.0638541728 * bVal;
      const s_ = L - 0.0894841775 * a - 1.2914855480 * bVal;

      // Cube LMS
      const lCube = l_ * l_ * l_;
      const mCube = m_ * m_ * m_;
      const sCube = s_ * s_ * s_;

      // LMS to linear sRGB
      let r_lin = +4.0767416621 * lCube - 3.3077115913 * mCube + 0.2309699292 * sCube;
      let g_lin = -1.2684380046 * lCube + 2.6097574011 * mCube - 0.3413193965 * sCube;
      let b_lin = -0.0041960863 * lCube - 0.7034186147 * mCube + 1.7076147010 * sCube;

      // Gamma correction helper
      const gamma = (val: number) => {
        return val <= 0.0031308 ? 12.92 * val : 1.055 * Math.pow(val, 1 / 2.4) - 0.055;
      };

      let r = Math.round(Math.min(255, Math.max(0, gamma(r_lin) * 255)));
      let g = Math.round(Math.min(255, Math.max(0, gamma(g_lin) * 255)));
      let b = Math.round(Math.min(255, Math.max(0, gamma(b_lin) * 255)));

      if (opacity === 1) {
        return `rgb(${r}, ${g}, ${b})`;
      } else {
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      }
    } catch (err) {
      return 'rgb(0, 0, 0)';
    }
  });
};

// Unified color replacement function
const replaceColorsWithRgb = (cssText: string): string => {
  let result = replaceOklchWithRgb(cssText);
  result = replaceOklabWithRgb(result);
  return result;
};

// HTML TO PDF generator using html2canvas and jsPDF for perfect visual representations
export const exportElementToPdf = async (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) return false;

  // Safeguard: Temporarily disable cross-origin stylesheets that throw errors on accessing cssRules (e.g., Google Fonts loaded via @import)
  const deactivatedSheets: CSSStyleSheet[] = [];
  try {
    for (let i = 0; i < document.styleSheets.length; i++) {
      const sheet = document.styleSheets[i];
      try {
        if (sheet) {
          // This will throw SecurityError if cross-origin and no crossorigin="anonymous" on link
          const rules = sheet.cssRules;
        }
      } catch (e) {
        if (sheet && !sheet.disabled) {
          sheet.disabled = true;
          deactivatedSheets.push(sheet);
        }
      }
    }
  } catch (err) {
    console.warn('Failed while safeguarding stylesheets:', err);
  }

  // Pre-process stylesheets to translate oklch and oklab to standard rgb/rgba
  const styleBackups: Array<{ element: HTMLStyleElement; originalText: string }> = [];
  const linkBackups: Array<{ element: HTMLLinkElement; tempStyleEl: HTMLStyleElement }> = [];

  try {
    // 1. Process inline style tags
    const styleTags = Array.from(document.querySelectorAll('style'));
    for (const styleTag of styleTags) {
      const text = styleTag.textContent || '';
      const textLower = text.toLowerCase();
      if (textLower.includes('oklch') || textLower.includes('oklab')) {
        styleBackups.push({ element: styleTag, originalText: text });
        styleTag.textContent = replaceColorsWithRgb(text);
      }
    }

    // 2. Process link tags (local same-origin stylesheets)
    const linkTags = Array.from(document.querySelectorAll('link[rel="stylesheet"]')) as HTMLLinkElement[];
    for (const linkTag of linkTags) {
      if (linkTag.href) {
        const isSameOrigin = linkTag.href.startsWith(window.location.origin) || !linkTag.href.startsWith('http');
        if (isSameOrigin) {
          try {
            const resp = await fetch(linkTag.href);
            if (resp.ok) {
              const text = await resp.text();
              const textLower = text.toLowerCase();
              if (textLower.includes('oklch') || textLower.includes('oklab')) {
                const cleanedCss = replaceColorsWithRgb(text);
                const tempStyle = document.createElement('style');
                tempStyle.textContent = cleanedCss;
                document.head.appendChild(tempStyle);

                linkTag.disabled = true;
                linkBackups.push({ element: linkTag, tempStyleEl: tempStyle });
              }
            }
          } catch (e) {
            console.warn(`Could not preprocess linked stylesheet ${linkTag.href}:`, e);
          }
        }
      }
    }
  } catch (err) {
    console.error('Failed stylesheet pre-processing:', err);
  }

  try {
    // Render the beautiful slate dark layout using the correct dark background
    const canvas = await html2canvas(element, {
      scale: 2, // High resolution
      useCORS: true,
      logging: false,
      backgroundColor: '#111625', // Dark Slate background matching the card container
      onclone: (clonedDoc) => {
        // Sanitize any inline styles that might have oklch or oklab
        const allElements = clonedDoc.getElementsByTagName('*');
        for (let i = 0; i < allElements.length; i++) {
          const el = allElements[i] as HTMLElement;
          if (el.style) {
            const styleAttr = el.getAttribute('style');
            if (styleAttr) {
              const styleAttrLower = styleAttr.toLowerCase();
              if (styleAttrLower.includes('oklch') || styleAttrLower.includes('oklab')) {
                const newStyle = replaceColorsWithRgb(styleAttr);
                el.setAttribute('style', newStyle);
              }
            }
          }
        }
      }
    });

    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const imgWidth = 210; // A4 page width in mm
    const pageHeight = 297; // A4 page height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    // Save PDF Report securely by creating a Blob with correct MIME type
    // This avoids iPad/Android Chrome/Safari downloads getting corrupted as '.bin' or failing
    try {
      const blob = pdf.output('blob');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        try {
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        } catch (rmErr) {
          // Suppress
        }
      }, 150);
    } catch (saveErr) {
      console.error('Canvas image export save fallback triggered:', saveErr);
      pdf.save(filename);
    }
    return true;
  } catch (err) {
    console.error('Error generating PDF report via DOM canvas capture:', err);
    return false;
  } finally {
    // Restore style elements
    for (const backup of styleBackups) {
      try {
        backup.element.textContent = backup.originalText;
      } catch (e) {
        // Suppress
      }
    }

    // Restore link elements
    for (const backup of linkBackups) {
      try {
        backup.element.disabled = false;
        if (backup.tempStyleEl.parentNode) {
          backup.tempStyleEl.parentNode.removeChild(backup.tempStyleEl);
        }
      } catch (e) {
        // Suppress
      }
    }

    // Restore deactivated stylesheets
    deactivatedSheets.forEach(sheet => {
      try {
        sheet.disabled = false;
      } catch (e) {
        // Suppress
      }
    });
  }
};
