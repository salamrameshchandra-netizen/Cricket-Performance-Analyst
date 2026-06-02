import React, { useState } from 'react';
import { Player, MatchType } from '../types';
import { calculateBatting, calculateBowling, calculateFielding } from '../utils/cricketCalculations';
import { BarChart3, Award, TrendingUp, Activity, ShieldCheck, Target, Zap } from 'lucide-react';

interface PerformanceChartsProps {
  player: Player;
  activeFormat: MatchType;
}

export default function PerformanceCharts({ player, activeFormat }: PerformanceChartsProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'comparison' | 'batting' | 'bowling' | 'fielding'>('all');
  const [compMetric, setCompMetric] = useState<'innings' | 'runs' | 'matches' | 'efficiency'>('innings');

  const [formatScope, setFormatScope] = useState<'active' | 'all'>('active');

  const formats: MatchType[] = formatScope === 'active' ? [activeFormat] : ['T20', 'ODI', 'Test'];

  // Parse stats for all formats
  const chartData = formats.map(f => {
    const batt = calculateBatting(player.stats[f].batting);
    const bowl = calculateBowling(player.stats[f].bowling);
    const field = calculateFielding(player.stats[f].fielding);

    return {
      format: f,
      batting: {
        runs: player.stats[f].batting.runs,
        average: batt.average,
        strikeRate: batt.strikeRate,
        hundreds: player.stats[f].batting.hundreds,
        fifties: player.stats[f].batting.fifties,
      },
      bowling: {
        wickets: player.stats[f].bowling.wickets,
        economy: bowl.economy,
        average: bowl.average,
        runsConceded: player.stats[f].bowling.runsConceded,
      },
      fielding: {
        catchEff: field.catchEfficiency,
        stumpEff: field.stumpingEfficiency,
        runoutEff: field.runoutEfficiency,
        netSaved: field.netRunsSaved,
      }
    };
  });

  // Calculate max values for scales
  const maxRuns = Math.max(...chartData.map(d => d.batting.runs), 100);
  const maxWickets = Math.max(...chartData.map(d => d.bowling.wickets), 10);
  const maxBattingAvg = Math.max(...chartData.map(d => d.batting.average), 40);
  const maxBowlingEco = Math.max(...chartData.map(d => d.bowling.economy), 8);

  return (
    <div className="space-y-6 text-slate-100">
      {/* Scope and Category Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/45 p-3 rounded-xl border border-slate-800/60" id="charts-filters-container">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 mr-1">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-slate-350 uppercase tracking-wider font-mono">Scope:</span>
          </div>
          <button
            onClick={() => setFormatScope('active')}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              formatScope === 'active'
                ? 'bg-emerald-700 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 bg-slate-950/40 hover:bg-slate-950 border border-slate-800/60'
            }`}
          >
            Only {activeFormat}
          </button>
          <button
            onClick={() => setFormatScope('all')}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              formatScope === 'all'
                ? 'bg-emerald-700 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 bg-slate-950/40 hover:bg-slate-950 border border-slate-800/60'
            }`}
          >
            All Formats Compare
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-350 uppercase tracking-wider font-mono">Category:</span>
          <div className="flex flex-wrap gap-1">
            {(['all', 'comparison', 'batting', 'bowling', 'fielding'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-indigo-700 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-950/40 hover:bg-slate-950/80 border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="performance-charts-grid">
        {/* BATTING & BOWLING FORMAT COMPARISON */}
        {(selectedCategory === 'all' || selectedCategory === 'comparison') && (
          <div className="bg-[#111625] border border-slate-800 rounded-xl p-5 shadow-lg space-y-5 lg:col-span-2" id="format-comparison-chart-card">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800/80 pb-3 gap-3">
              <div className="flex items-center gap-2.5">
                <div className="bg-emerald-950/70 p-1.5 rounded-lg text-emerald-400">
                  <BarChart3 className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Batting vs Bowling Format Comparison</h3>
                  <p className="text-[10px] text-slate-400">Interactive comparison of Batting and Bowling metrics side-by-side</p>
                </div>
              </div>
              <div className="flex items-center gap-1 bg-slate-950/65 p-1 rounded-lg border border-slate-900">
                {(['innings', 'runs', 'matches', 'efficiency'] as const).map(met => (
                  <button
                    key={met}
                    type="button"
                    onClick={() => setCompMetric(met)}
                    className={`text-[10px] px-2 py-1 rounded font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      compMetric === met
                        ? 'bg-emerald-800 text-white shadow-inner'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
                    }`}
                  >
                    {met === 'efficiency' ? 'Avg/Econ' : met}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual content: Comparison Graph */}
            <div className="h-72 w-full flex flex-col justify-between" id="comparison-chart-body">
              {/* Plot Area */}
              <div className="flex-grow flex gap-3 h-full items-stretch">
                {/* Left Y-Axis Labels */}
                <div className="flex flex-col justify-between text-[10px] font-mono font-bold text-slate-400 select-none w-10 text-right border-r border-slate-800/80 pr-2 pt-2 pb-8">
                  <span>100%</span>
                  <span>75%</span>
                  <span>50%</span>
                  <span>25%</span>
                  <span>0%</span>
                </div>

                {/* Plot Panel */}
                <div 
                  className="flex-grow grid gap-5 sm:gap-14 items-end relative pb-8 border-b border-slate-800/80 pr-2 pl-4 h-full"
                  style={{ gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))` }}
                >
                  {/* Grid lines */}
                  <div className="absolute inset-x-0 border-t border-slate-700/15 border-dashed pointer-events-none" style={{ bottom: '25%' }} />
                  <div className="absolute inset-x-0 border-t border-slate-700/15 border-dashed pointer-events-none" style={{ bottom: '50%' }} />
                  <div className="absolute inset-x-0 border-t border-slate-700/15 border-dashed pointer-events-none" style={{ bottom: '75%' }} />

                  {chartData.map((data, index) => {
                    let battVal = 0;
                    let bowlVal = 0;
                    let battLabel = '';
                    let bowlLabel = '';
                    let battHeightPct = 5;
                    let bowlHeightPct = 5;

                    const maxInnings = Math.max(...chartData.map(d => Math.max(player.stats[d.format].batting.innings, player.stats[d.format].bowling.innings)), 1);
                    const maxRuns = Math.max(...chartData.map(d => Math.max(d.batting.runs, d.bowling.runsConceded)), 1);
                    const maxMatches = Math.max(...chartData.map(d => Math.max(player.stats[d.format].batting.matches, player.stats[d.format].bowling.matches)), 1);
                    
                    const maxAvg = Math.max(...chartData.map(d => d.batting.average), 1);
                    const maxEco = Math.max(...chartData.map(d => d.bowling.economy), 1);
                    const maxEffValue = Math.max(maxAvg, maxEco, 1);

                    if (compMetric === 'innings') {
                      battVal = player.stats[data.format].batting.innings;
                      bowlVal = player.stats[data.format].bowling.innings;
                      battLabel = `${battVal} Innings Batted`;
                      bowlLabel = `${bowlVal} Innings Bowled`;
                      battHeightPct = (battVal / maxInnings) * 100;
                      bowlHeightPct = (bowlVal / maxInnings) * 100;
                    } else if (compMetric === 'runs') {
                      battVal = data.batting.runs;
                      bowlVal = data.bowling.runsConceded;
                      battLabel = `${battVal} Runs Scored`;
                      bowlLabel = `${bowlVal} Runs Conceded`;
                      battHeightPct = (battVal / maxRuns) * 100;
                      bowlHeightPct = (bowlVal / maxRuns) * 100;
                    } else if (compMetric === 'matches') {
                      battVal = player.stats[data.format].batting.matches;
                      bowlVal = player.stats[data.format].bowling.matches;
                      battLabel = `${battVal} Batting Matches`;
                      bowlLabel = `${bowlVal} Bowling Matches`;
                      battHeightPct = (battVal / maxMatches) * 100;
                      bowlHeightPct = (bowlVal / maxMatches) * 100;
                    } else { // efficiency
                      battVal = data.batting.average;
                      bowlVal = data.bowling.economy;
                      battLabel = `Avg: ${battVal.toFixed(1)}`;
                      bowlLabel = `Econ: ${bowlVal.toFixed(1)} (RPO)`;
                      battHeightPct = (battVal / maxEffValue) * 100;
                      bowlHeightPct = (bowlVal / maxEffValue) * 100;
                    }

                    battHeightPct = battVal > 0 ? Math.min(100, Math.max(8, battHeightPct)) : 3;
                    bowlHeightPct = bowlVal > 0 ? Math.min(100, Math.max(8, bowlHeightPct)) : 3;

                    return (
                      <div key={index} className="flex flex-col items-center justify-end h-full relative group">
                        {/* Hover support pillar background */}
                        <div className="absolute inset-x-0 -bottom-8 -top-3 bg-slate-900/10 group-hover:bg-slate-900/40 border border-transparent group-hover:border-slate-800/60 rounded-xl -z-10 transition-all duration-200" />

                        {/* Beautiful interactive comparison tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 bg-slate-950 text-white rounded-lg border border-slate-800 text-[10px] py-1.5 px-2.5 w-max opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20 font-mono shadow-2xl text-center mb-1 border-b-2 border-b-emerald-500">
                          <span className="text-slate-400 font-sans block mb-1 font-bold text-[9px] uppercase tracking-wider">{data.format} Comparison</span>
                          <span className="text-emerald-400 font-bold block">{battLabel}</span>
                          <span className="text-sky-450 font-bold block">{bowlLabel}</span>
                          {compMetric === 'runs' && (
                            <span className="text-slate-400 font-sans block mt-1 pt-1 border-t border-slate-900 text-[9px]">
                              Net Run Diff: <span className={battVal - bowlVal >= 0 ? "text-emerald-400 font-extrabold" : "text-rose-450 font-extrabold"}>{battVal - bowlVal >= 0 ? '+' : ''}{battVal - bowlVal} R</span>
                            </span>
                          )}
                        </div>

                        <div className="flex justify-center items-end gap-3 sm:gap-4 h-full w-full z-10 pb-1">
                          {/* Batting bar */}
                          <div className="flex flex-col items-center w-7 sm:w-10 relative">
                            <span className="text-[9px] font-black text-white bg-emerald-950/80 border border-emerald-800/50 px-1 py-0.5 rounded shadow-sm mb-1 z-10 font-mono">
                              {battVal > 0 ? (compMetric === 'efficiency' ? battVal.toFixed(0) : battVal) : '-'}
                            </span>
                            <div
                              className="bg-gradient-to-t from-emerald-700 via-emerald-500 to-emerald-400 w-full rounded-t-sm transition-all duration-500 hover:brightness-110 shadow-lg shadow-emerald-950/40 cursor-pointer"
                              style={{ height: `${battHeightPct}%` }}
                            />
                          </div>

                          {/* Bowling bar */}
                          <div className="flex flex-col items-center w-7 sm:w-10 relative">
                            <span className="text-[9px] font-black text-white bg-sky-955/85 border border-sky-800/50 px-1 py-0.5 rounded shadow-sm mb-1 z-10 font-mono">
                              {bowlVal > 0 ? (compMetric === 'efficiency' ? bowlVal.toFixed(1) : bowlVal) : '-'}
                            </span>
                            <div
                              className="bg-gradient-to-t from-sky-700 via-sky-500 to-sky-400 w-full rounded-t-sm transition-all duration-500 hover:brightness-110 shadow-lg shadow-sky-950/40 cursor-pointer"
                              style={{ height: `${bowlHeightPct}%` }}
                            />
                          </div>
                        </div>

                        {/* Format title label */}
                        <span className="text-xs font-mono font-black text-slate-100 mt-3 border-b-2 border-transparent group-hover:border-emerald-600 transition-all uppercase tracking-widest">{data.format}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Legends with glowing markers */}
              <div className="flex items-center justify-center gap-6 text-[11px] font-bold text-slate-300 pt-5 border-t border-slate-900/80 mt-2">
                <div className="flex items-center gap-1.5 bg-slate-950/30 border border-slate-900 px-2 py-1 rounded-md">
                  <div className="w-3 h-2.5 bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-sm" />
                  <span>
                    {compMetric === 'innings' && 'Batting Innings Batted'}
                    {compMetric === 'runs' && 'Runs Scored'}
                    {compMetric === 'matches' && 'Batting Matches Played'}
                    {compMetric === 'efficiency' && 'Batting Average'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-950/30 border border-sky-950 px-2 py-1 rounded-md">
                  <div className="w-3 h-2.5 bg-gradient-to-r from-sky-600 to-sky-400 rounded-sm" />
                  <span>
                    {compMetric === 'innings' && 'Bowling Innings Bowled'}
                    {compMetric === 'runs' && 'Runs Conceded (Bowling)'}
                    {compMetric === 'matches' && 'Bowling Matches Played'}
                    {compMetric === 'efficiency' && 'Bowling Economy (Lower is Better)'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 1. BATTING CHARTS */}
        {(selectedCategory === 'all' || selectedCategory === 'batting') && (
          <div className="bg-[#111625] border border-slate-800 rounded-xl p-5 shadow-lg space-y-5" id="batting-chart-card">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="bg-emerald-950/70 p-1.5 rounded-lg text-emerald-400">
                  <TrendingUp className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Batting Format Comparison</h3>
                  <p className="text-[10px] text-slate-400">Comparing Career Batting Average and Strike Rate</p>
                </div>
              </div>
              <span className="text-[10px] uppercase font-mono bg-emerald-955/35 border border-emerald-900/50 text-emerald-400 px-2 py-0.5 rounded-md font-extrabold">Batting</span>
            </div>

            {/* Visual content: Batting Graph */}
            <div className="h-72 w-full flex flex-col justify-between" id="batting-chart-body">
              {/* Row with Left Y-Axis Ticks + Grid Plot area */}
              <div className="flex-1 flex gap-3 h-full items-stretch">
                {/* Left Y-Axis Labels */}
                <div className="flex flex-col justify-between text-[10px] font-mono font-bold text-slate-400 select-none w-10 text-right border-r border-slate-800/80 pr-2 pt-2 pb-8">
                  <span>100%</span>
                  <span>75%</span>
                  <span>50%</span>
                  <span>25%</span>
                  <span>0%</span>
                </div>

                {/* Plot Area */}
                <div 
                  className="flex-grow grid gap-6 sm:gap-10 items-end relative pb-8 border-b border-slate-800/80 pr-2 pl-4 h-full"
                  style={{ gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))` }}
                >
                  {/* Grid horizontal guidelines */}
                  <div className="absolute inset-x-0 border-t border-slate-700/25 border-dashed" style={{ bottom: '25%' }} />
                  <div className="absolute inset-x-0 border-t border-slate-700/25 border-dashed" style={{ bottom: '50%' }} />
                  <div className="absolute inset-x-0 border-t border-slate-700/25 border-dashed" style={{ bottom: '75%' }} />

                  {chartData.map((data, index) => {
                    const maxStrikeRate = Math.max(...chartData.map(d => d.batting.strikeRate), 150);
                    // Normalize percentages for rendering
                    const avgPct = Math.min(100, (data.batting.average / maxBattingAvg) * 100);
                    const srPct = Math.min(100, (data.batting.strikeRate / maxStrikeRate) * 100);

                    return (
                      <div key={index} className="flex flex-col items-center justify-end h-full relative group">
                        {/* Hover pillar effect */}
                        <div className="absolute inset-x-0 -bottom-8 -top-3 bg-slate-900/15 group-hover:bg-slate-900/40 border border-transparent group-hover:border-slate-800/50 rounded-lg -z-0 transition-all duration-200" />

                        {/* Beautiful High-Contrast Tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 bg-slate-950 text-white rounded-lg border border-slate-700 text-[10px] py-1.5 px-2.5 w-max opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-25 font-mono shadow-2xl text-center mb-1 border-b-2 border-b-emerald-500">
                          <span className="text-emerald-400 font-black block">Average: {data.batting.average.toFixed(2)}</span>
                          <span className="text-violet-400 font-black block">Strike Rate: {data.batting.strikeRate.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-center items-end gap-3 sm:gap-4 h-full w-full z-10 pb-1">
                          {/* Batting Average Bar */}
                          <div className="flex flex-col items-center w-7 sm:w-10 relative">
                            {/* Always visible crisp floating text label */}
                            <span className="text-[10px] sm:text-xs font-black text-white bg-emerald-950/80 border border-emerald-800/60 px-1 py-0.5 rounded shadow-sm mb-1 z-10 font-mono">
                              {data.batting.average > 0 ? data.batting.average.toFixed(0) : '-'}
                            </span>
                            <div
                              className="bg-gradient-to-t from-emerald-700 via-emerald-500 to-emerald-400 w-full rounded-t-md transition-all duration-500 hover:brightness-110 shadow-lg shadow-emerald-950/40 cursor-pointer"
                              style={{ height: data.batting.average > 0 ? `${avgPct}%` : '5%' }}
                            />
                          </div>

                          {/* Strike Rate Bar */}
                          <div className="flex flex-col items-center w-7 sm:w-10 relative">
                            {/* Always visible crisp floating text label */}
                            <span className="text-[10px] sm:text-xs font-black text-white bg-indigo-950/80 border border-indigo-800/60 px-1 py-0.5 rounded shadow-sm mb-1 z-10 font-mono">
                              {data.batting.strikeRate > 0 ? data.batting.strikeRate.toFixed(0) : '-'}
                            </span>
                            <div
                              className="bg-gradient-to-t from-indigo-700 via-indigo-500 to-indigo-400 w-full rounded-t-md transition-all duration-500 hover:brightness-110 shadow-lg shadow-indigo-950/40 cursor-pointer"
                              style={{ height: data.batting.strikeRate > 0 ? `${srPct}%` : '5%' }}
                            />
                          </div>
                        </div>

                        {/* X Label */}
                        <span className="text-xs font-mono font-black text-slate-100 mt-3.5 z-10 uppercase tracking-widest">{data.format}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Legends with glowing markers */}
              <div className="flex items-center justify-center gap-6 text-xs font-bold text-slate-300 pt-5 border-t border-slate-900/80 mt-2">
                <div className="flex items-center gap-1.5 bg-slate-950/30 border border-slate-900 px-2.5 py-1 rounded-lg">
                  <div className="w-3.5 h-3 bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-sm" />
                  <span>Batting Average (Runs per Dismissal)</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-950/30 border border-slate-900 px-2.5 py-1 rounded-lg">
                  <div className="w-3.5 h-3 bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-sm" />
                  <span>Strike Rate (SR)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. BOWLING CHARTS */}
        {(selectedCategory === 'all' || selectedCategory === 'bowling') && (
          <div className="bg-[#111625] border border-slate-800 rounded-xl p-5 shadow-lg space-y-5" id="bowling-chart-card">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="bg-sky-950/70 p-1.5 rounded-lg text-sky-400">
                  <Activity className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Bowling Format Comparison</h3>
                  <p className="text-[10px] text-slate-400">Economy Rate vs Career Wickets Comparison</p>
                </div>
              </div>
              <span className="text-[10px] uppercase font-mono bg-sky-955/35 border border-sky-900/50 text-sky-450 px-2 py-0.5 rounded-md font-extrabold">Bowling</span>
            </div>

            {/* Visual content: Bowling Graph */}
            <div className="h-72 w-full flex flex-col justify-between" id="bowling-chart-body">
              {/* Row with Left Y-Axis Ticks + Grid Plot area */}
              <div className="flex-1 flex gap-3 h-full items-stretch">
                {/* Left Y-Axis Labels */}
                <div className="flex flex-col justify-between text-[10px] font-mono font-bold text-slate-400 select-none w-10 text-right border-r border-slate-800/80 pr-2 pt-2 pb-8">
                  <span>100%</span>
                  <span>75%</span>
                  <span>50%</span>
                  <span>25%</span>
                  <span>0%</span>
                </div>

                {/* Plot Area */}
                <div 
                  className="flex-grow grid gap-6 sm:gap-10 items-end relative pb-8 border-b border-slate-800/80 pr-2 pl-4 h-full"
                  style={{ gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))` }}
                >
                  {/* Grid horizontal guidelines */}
                  <div className="absolute inset-x-0 border-t border-slate-700/25 border-dashed" style={{ bottom: '25%' }} />
                  <div className="absolute inset-x-0 border-t border-slate-700/25 border-dashed" style={{ bottom: '50%' }} />
                  <div className="absolute inset-x-0 border-t border-slate-700/25 border-dashed" style={{ bottom: '75%' }} />

                  {chartData.map((data, index) => {
                    // Normalize percentages for rendering
                    const ecoPct = Math.min(100, (data.bowling.economy / maxBowlingEco) * 100);
                    const wktPct = Math.min(100, (data.bowling.wickets / maxWickets) * 100);

                    return (
                      <div key={index} className="flex flex-col items-center justify-end h-full relative group">
                        {/* Hover pillar effect */}
                        <div className="absolute inset-x-0 -bottom-8 -top-3 bg-slate-900/15 group-hover:bg-slate-900/40 border border-transparent group-hover:border-slate-800/50 rounded-lg -z-0 transition-all duration-200" />

                        {/* Beautiful High-Contrast Tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 bg-slate-950 text-white rounded-lg border border-slate-700 text-[10px] py-1.5 px-2.5 w-max opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-25 font-mono shadow-2xl text-center mb-1 border-b-2 border-b-sky-500">
                          <span className="text-teal-400 font-black block">Wickets: {data.bowling.wickets}</span>
                          <span className="text-rose-400 font-black block">Economy: {data.bowling.economy.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-center items-end gap-3 sm:gap-4 h-full w-full z-10 pb-1">
                          {/* Wickets Bar */}
                          <div className="flex flex-col items-center w-7 sm:w-10 relative">
                            {/* Always visible crisp floating text label */}
                            <span className="text-[10px] sm:text-xs font-black text-white bg-teal-950/80 border border-teal-800/60 px-1 py-0.5 rounded shadow-sm mb-1 z-10 font-mono">
                              {data.bowling.wickets || '0'}
                            </span>
                            <div
                              className="bg-gradient-to-t from-teal-750 via-teal-550 to-emerald-400 w-full rounded-t-md transition-all duration-500 hover:brightness-110 shadow-lg shadow-teal-950/40 cursor-pointer"
                              style={{ height: data.bowling.wickets > 0 ? `${wktPct}%` : '5%' }}
                            />
                          </div>

                          {/* Economy Rate Bar */}
                          <div className="flex flex-col items-center w-7 sm:w-10 relative">
                            {/* Always visible crisp floating text label */}
                            <span className="text-[10px] sm:text-xs font-black text-white bg-rose-955/85 border border-rose-800/60 px-1 py-0.5 rounded shadow-sm mb-1 z-10 font-mono">
                              {data.bowling.economy > 0 ? data.bowling.economy.toFixed(1) : '-'}
                            </span>
                            <div
                              className="bg-gradient-to-t from-rose-700 via-rose-500 to-amber-500 w-full rounded-t-md transition-all duration-500 hover:brightness-110 shadow-lg shadow-rose-950/40 cursor-pointer"
                              style={{ height: data.bowling.economy > 0 ? `${ecoPct}%` : '5%' }}
                            />
                          </div>
                        </div>

                        {/* X Label */}
                        <span className="text-xs font-mono font-black text-slate-100 mt-3.5 z-10 uppercase tracking-widest">{data.format}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Legends with glowing markers */}
              <div className="flex items-center justify-center gap-6 text-xs font-bold text-slate-300 pt-5 border-t border-slate-900/80 mt-2">
                <div className="flex items-center gap-1.5 bg-slate-950/30 border border-slate-900 px-2.5 py-1 rounded-lg">
                  <div className="w-3.5 h-3 bg-gradient-to-r from-teal-600 to-emerald-400 rounded-sm" />
                  <span>Wickets Taken</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-950/30 border border-slate-900 px-2.5 py-1 rounded-lg">
                  <div className="w-3.5 h-3 bg-gradient-to-r from-rose-650 to-amber-500 rounded-sm" />
                  <span>Economy Rate (Lower is better)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. FIELDING EFFICIENCY INDEX */}
        {(selectedCategory === 'all' || selectedCategory === 'fielding') && (
          <div className="bg-[#111625] border border-slate-800 rounded-xl p-5 shadow-lg space-y-4 lg:col-span-2" id="fielding-chart-card">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="bg-indigo-950/70 p-1.5 rounded-lg text-indigo-400">
                  <ShieldCheck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Format Fielding Efficiency Stats</h3>
                  <p className="text-[10px] text-slate-400">Comparison of critical success ratios by format (%)</p>
                </div>
              </div>
              <span className="text-[10px] uppercase font-mono bg-indigo-955/35 border border-indigo-900/50 text-indigo-400 px-2 py-0.5 rounded-md font-extrabold">Fielding</span>
            </div>

            {/* Visual Fielding Stats comparison lines with higher contrast and larger bars */}
            <div 
              className="grid gap-6 pt-2"
              style={{ gridTemplateColumns: chartData.length === 1 ? '1fr' : 'repeat(auto-fit, minmax(280px, 1fr))' }}
            >
              {chartData.map((data, idx) => (
                <div key={idx} className="bg-slate-950/70 border border-slate-900 shadow-xl p-5 rounded-xl space-y-4 ring-1 ring-slate-800/50">
                  <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
                    <span className="text-xs font-black font-mono text-emerald-400 uppercase tracking-widest">{data.format} Discipline</span>
                    <span className="text-[10.5px] bg-slate-900 border border-slate-800 text-slate-200 px-2 py-0.5 rounded-md font-mono font-bold">
                      Net Saved: <span className={data.fielding.netSaved > 0 ? 'text-emerald-400 font-extrabold' : 'text-slate-350'}>{data.fielding.netSaved > 0 ? '+' : ''}{data.fielding.netSaved} R</span>
                    </span>
                  </div>
 
                  <div className="space-y-3 text-xs">
                    {/* Catch Ratio */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-350 font-semibold text-[11px]">Catch Efficiency</span>
                        <span className="font-mono text-emerald-400 font-bold bg-emerald-950/30 px-1.5 py-0.5 rounded text-[10px]">{data.fielding.catchEff}%</span>
                      </div>
                      <div className="bg-slate-900 h-3 w-full rounded-full overflow-hidden border border-slate-800/40">
                        <div className="bg-gradient-to-r from-emerald-600 to-emerald-450 h-full rounded-full transition-all shadow-[0_0_8px_rgba(16,185,129,0.3)]" style={{ width: `${data.fielding.catchEff}%` }} />
                      </div>
                    </div>
 
                    {/* Stumping Ratio */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-350 font-semibold text-[11px]">Stumping Accuracy</span>
                        <span className="font-mono text-amber-400 font-bold bg-amber-950/30 px-1.5 py-0.5 rounded text-[10px]">{data.fielding.stumpEff}%</span>
                      </div>
                      <div className="bg-slate-900 h-3 w-full rounded-full overflow-hidden border border-slate-800/40">
                        <div className="bg-gradient-to-r from-amber-600 to-amber-450 h-full rounded-full transition-all shadow-[0_0_8px_rgba(245,158,11,0.3)]" style={{ width: `${data.fielding.stumpEff}%` }} />
                      </div>
                    </div>
 
                    {/* Runout Ratio */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-350 font-semibold text-[11px]">Runout Conversion</span>
                        <span className="font-mono text-indigo-400 font-bold bg-indigo-950/30 px-1.5 py-0.5 rounded text-[10px]">{data.fielding.runoutEff}%</span>
                      </div>
                      <div className="bg-slate-900 h-3 w-full rounded-full overflow-hidden border border-slate-800/40">
                        <div className="bg-gradient-to-r from-indigo-600 to-indigo-450 h-full rounded-full transition-all shadow-[0_0_8px_rgba(99,102,241,0.3)]" style={{ width: `${data.fielding.runoutEff}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
