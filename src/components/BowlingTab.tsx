import React, { useState } from 'react';
import { Player, MatchType } from '../types';
import { calculateBowling, parseOversToBalls } from '../utils/cricketCalculations';
import { Swords, EyeOff, Sparkles, TrendingUp, Grid, PieChart } from 'lucide-react';

interface BowlingTabProps {
  player: Player;
  format: MatchType;
}

export default function BowlingTab({ player, format }: BowlingTabProps) {
  const stats = player.stats[format].bowling;
  const { economy, strikeRate, average } = calculateBowling(stats);
  const [activeChart, setActiveChart] = useState<'runs' | 'comparative'>('runs');

  const totalBalls = parseOversToBalls(stats.overs);

  // Runs Given Composition calculations
  const runsFromFours = stats.foursGiven * 4;
  const runsFromSixes = stats.sixesGiven * 6;
  const runsFromExtras = stats.wides + stats.noBalls;
  const matchesPlayed = stats.matches || 1;
  const avgRunsPerMatch = stats.runsConceded / matchesPlayed;
  
  const residualRuns = Math.max(0, stats.runsConceded - runsFromFours - runsFromSixes - runsFromExtras);

  const totalRunsConceded = stats.runsConceded || 1; // avoid divide by zero
  const pctFours = (runsFromFours / totalRunsConceded) * 100;
  const pctSixes = (runsFromSixes / totalRunsConceded) * 100;
  const pctExtras = (runsFromExtras / totalRunsConceded) * 100;
  const pctResidual = (residualRuns / totalRunsConceded) * 100;

  // Multi-format data for comparison
  const formats: MatchType[] = ['T20', 'ODI', 'Test'];
  const formatComparisonData = formats.map(f => {
    const fStats = player.stats[f].bowling;
    const calc = calculateBowling(fStats);
    return {
      format: f,
      economy: calc.economy,
      strikeRate: calc.strikeRate,
      wickets: fStats.wickets,
      runsG: fStats.runsConceded
    };
  });

  return (
    <div className="space-y-6 text-slate-100">
      {/* Metrics Header */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-sky-950/60 text-sky-400 flex items-center justify-center font-bold">
            Eco
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Economy Rate</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {economy > 0 ? economy.toFixed(2) : '0.00'}
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-indigo-950/60 text-indigo-400 flex items-center justify-center font-bold font-sans">
            SR
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Bowling Strike Rate</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {strikeRate > 0 ? strikeRate.toFixed(2) : '0.00'}
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-emerald-955/40 text-emerald-400 flex items-center justify-center font-bold">
            Wkt
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Wickets Taken</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {stats.wickets}
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-red-950/60 text-red-400 flex items-center justify-center font-bold">
            Avg
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Bowling Average</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {average > 0 ? average.toFixed(2) : '0.00'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Statistics Form/Table (left side) */}
        <div className="lg:col-span-6 bg-[#111625] border border-slate-800 rounded-xl shadow-md overflow-hidden flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-800 px-5 py-3.5 bg-slate-900/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Swords className="w-4.5 h-4.5 text-sky-455" />
                <h3 className="text-sm font-bold text-slate-205">Complete Bowling Stats</h3>
              </div>
              <span className="text-[11px] font-bold text-slate-350 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-md">
                {format === 'T20' ? 'T20' : format === 'ODI' ? 'ODI' : 'Test match'}
              </span>
            </div>

            <div className="p-5 grid grid-cols-2 sm:grid-cols-3 gap-4 font-mono">
              <div className="border-b border-slate-805 pb-2.5">
                <span className="text-xs font-medium text-slate-450 block font-sans">Matches</span>
                <span className="text-base font-bold text-slate-100">{stats.matches}</span>
              </div>
              <div className="border-b border-slate-805 pb-2.5">
                <span className="text-xs font-medium text-slate-455 block font-sans">Innings Played</span>
                <span className="text-base font-bold text-slate-100">{stats.innings}</span>
              </div>
              <div className="border-b border-slate-805 pb-2.5">
                <span className="text-xs font-medium text-slate-455 block font-sans">Overs Bowled</span>
                <span className="text-base font-bold text-sky-400">{stats.overs.toFixed(1)}</span>
              </div>
              <div className="border-b border-slate-805 pb-2.5">
                <span className="text-xs font-medium text-slate-450 block font-sans">Maiden Overs</span>
                <span className="text-base font-bold text-slate-100">{stats.maidens}</span>
              </div>
              <div className="border-b border-slate-805 pb-2.5">
                <span className="text-xs font-medium text-slate-455 block font-sans">Total Wickets</span>
                <span className="text-base font-bold text-emerald-400">{stats.wickets}</span>
              </div>
              <div className="border-b border-slate-805 pb-2.5">
                <span className="text-xs font-medium text-slate-455 block font-sans">Runs Given</span>
                <span className="text-base font-bold text-rose-400">{stats.runsConceded}</span>
              </div>
              <div className="border-b border-slate-805/40 sm:border-0 pb-2.5 sm:pb-0">
                <span className="text-xs font-medium text-slate-450 block font-sans">Fours Given</span>
                <span className="text-base font-bold text-slate-100">{stats.foursGiven}</span>
              </div>
              <div className="border-b border-slate-805/40 sm:border-0 pb-2.5 sm:pb-0">
                <span className="text-xs font-medium text-slate-450 block font-sans">Sixes Given</span>
                <span className="text-base font-bold text-indigo-400">{stats.sixesGiven}</span>
              </div>
              <div className="border-b border-slate-805/40 sm:border-0 pb-2.5 sm:pb-0">
                <span className="text-xs font-medium text-slate-455 block font-sans">Wide Balls</span>
                <span className="text-base font-bold text-slate-100">{stats.wides}</span>
              </div>
              <div className="pb-2.5 sm:pb-0">
                <span className="text-xs font-medium text-slate-450 block font-sans">No Balls</span>
                <span className="text-base font-bold text-orange-500">{stats.noBalls}</span>
              </div>
              <div className="pb-2.5 sm:pb-0">
                <span className="text-xs font-medium text-slate-450 block font-sans">Total Balls</span>
                <span className="text-base font-bold text-slate-100">{totalBalls}</span>
              </div>
            </div>
          </div>

          <div className="mx-5 mb-5 p-3.5 bg-slate-950 border border-slate-805 rounded-lg text-xs leading-relaxed font-sans text-slate-400">
            <span className="font-bold block mb-0.5 text-slate-200">⚽ Special Rule Summary:</span>
            Overs are represented in standard <strong className="font-semibold text-emerald-400">Overs.Balls</strong> formatting (e.g. 10.3 represents 10 overs and 3 deliveries). Economy rate represents average runs conceded per 6 balls.
          </div>
        </div>

        {/* Dynamic Graphic Charts (right side) */}
        <div className="lg:col-span-6 bg-[#111625] border border-slate-800 rounded-xl shadow-md p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4.5 h-4.5 text-emerald-450" />
              <h3 className="text-sm font-bold text-slate-250">Bowling Performance Visualizer</h3>
            </div>
            
            {/* Chart type toggle */}
            <div className="flex gap-1.5 border border-slate-800 rounded-lg p-0.5 bg-slate-955">
              <button
                type="button"
                onClick={() => setActiveChart('runs')}
                className={`py-1 px-2.5 text-[10px] uppercase tracking-wider font-extrabold rounded-md cursor-pointer transition-all ${
                  activeChart === 'runs' ? 'bg-emerald-700 text-white shadow-md' : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                Concessions
              </button>
              <button
                type="button"
                onClick={() => setActiveChart('comparative')}
                className={`py-1 px-2.5 text-[10px] uppercase tracking-wider font-extrabold rounded-md cursor-pointer transition-all ${
                  activeChart === 'comparative' ? 'bg-emerald-700 text-white shadow-md' : 'text-slate-500 hover:text-slate-355'
                }`}
              >
                Formats
              </button>
            </div>
          </div>

          <div className="h-68 flex items-center justify-center">
            {activeChart === 'runs' ? (
              stats.runsConceded === 0 ? (
                <div className="text-center text-slate-550 font-sans text-xs">
                  Provide runs conceded stats to visualize.
                </div>
              ) : (
                /* Run Concessions Breakdown Chart */
                <div className="w-full h-full flex flex-col md:flex-row items-center justify-around gap-4">
                  {/* SVG Donut */}
                  <div className="relative w-40 h-40">
                    <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                      {/* Grey background circle */}
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#090d16" strokeWidth="10" />
                      
                      {/* Arcs drawing */}
                      {(() => {
                        let accumulatedAngle = 0;
                        return [
                          { label: 'Fours', pct: pctFours, color: '#f43f5e' },
                          { label: 'Sixes', pct: pctSixes, color: '#6366f1' },
                          { label: 'Extras', pct: pctExtras, color: '#f59e0b' },
                          { label: 'Others', pct: pctResidual, color: '#10b981' }
                        ].map((item, idx) => {
                          if (item.pct <= 0) return null;
                          const r = 38;
                          const circ = 2 * Math.PI * r;
                          const strokeDasharray = circ;
                          const strokeDashoffset = circ - (item.pct / 100) * circ;
                          const transform = `rotate(${(accumulatedAngle * 3.6)} 50 50)`;
                          accumulatedAngle += item.pct;

                          return (
                            <circle
                              key={idx}
                              cx="50"
                              cy="50"
                              r={r}
                              fill="none"
                              stroke={item.color}
                              strokeWidth="10"
                              strokeDasharray={strokeDasharray}
                              strokeDashoffset={strokeDashoffset}
                              transform={transform}
                              className="transition-all duration-500 hover:stroke-amber-400 cursor-pointer"
                              style={{ strokeLinecap: 'butt' }}
                            />
                          );
                        });
                      })()}
                    </svg>

                    {/* Total central display Display */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center font-sans animate-pulse">
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold">Runs G.</span>
                      <span className="text-2xl font-black text-slate-100 font-mono">{stats.runsConceded}</span>
                    </div>
                  </div>

                  {/* Legends */}
                  <div className="space-y-2 text-xs w-full max-w-xs text-slate-350">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-1">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                        <span className="text-slate-400 font-medium">Bndry 4s ({runsFromFours} Runs)</span>
                      </div>
                      <span className="font-mono text-slate-205 font-bold">{pctFours.toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-900 pb-1">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                        <span className="text-slate-400 font-medium">Bndry 6s ({runsFromSixes} Runs)</span>
                      </div>
                      <span className="font-mono text-slate-205 font-bold">{pctSixes.toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-900 pb-1">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        <span className="text-slate-400 font-medium">Extras ({runsFromExtras} Runs)</span>
                      </div>
                      <span className="font-mono text-slate-205 font-bold">{pctExtras.toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-900 pb-1">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <span className="text-slate-400 font-medium font-sans">Others ({residualRuns} Runs)</span>
                      </div>
                      <span className="font-mono text-slate-205 font-bold">{pctResidual.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              )
            ) : (
              /* Format-Specific comparative economy rate chart */
              <div className="w-full h-full flex flex-col justify-between p-3 font-sans">
                <div className="flex-1 grid grid-cols-3 gap-6 items-end relative pb-6 border-b border-slate-800">
                  {/* Grid Lines */}
                  <div className="absolute inset-x-0 bottom-6 border-t border-slate-900 border-dashed animate-pulse" style={{ bottom: '25%' }} />
                  <div className="absolute inset-x-0 bottom-6 border-t border-slate-900 border-dashed animate-pulse" style={{ bottom: '50%' }} />
                  <div className="absolute inset-x-0 bottom-6 border-t border-slate-900 border-dashed animate-pulse" style={{ bottom: '75%' }} />

                  {formatComparisonData.map((fd, index) => {
                    const maxColEconomyVal = 15; // Economy scale
                    const ecoPct = Math.min(100, (fd.economy / maxColEconomyVal) * 100);
                    
                    const maxWicketsVal = 100; // Wickets scale
                    const wktPct = Math.min(100, (fd.wickets / maxWicketsVal) * 100);

                    return (
                      <div key={index} className="flex flex-col items-center gap-2 h-full justify-end relative group">
                        {/* Interactive tooltip info on group hover */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 bg-slate-950 text-white rounded-md border border-slate-805 text-[9px] py-1 px-1.5 w-max opacity-0 group-hover:opacity-100 transition-opacity z-10 font-mono shadow-md text-center">
                          Wkts: {fd.wickets} | Eco: {fd.economy.toFixed(2)}
                        </div>

                        <div className="flex justify-center items-end gap-1.5 h-full w-full">
                          {/* Wickets Bar */}
                          <div 
                            className="bg-emerald-600 w-4 rounded-t-sm transition-all duration-500 hover:bg-emerald-500"
                            style={{ height: fd.wickets > 0 ? `${wktPct}%` : '4%' }}
                          />
                          {/* Economy Bar */}
                          <div 
                            className="bg-sky-500 w-4 rounded-t-sm transition-all duration-500 hover:bg-sky-400"
                            style={{ height: fd.economy > 0 ? `${ecoPct}%` : '4%' }}
                          />
                        </div>

                        {/* Chart labels */}
                        <div className="text-center font-bold text-xs text-slate-350 mt-1">
                          {fd.format}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-center gap-6 text-[10px] font-semibold text-slate-500 pt-3">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-2.5 bg-emerald-500 rounded-sm" />
                    <span>Wickets Taken</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-2.5 bg-sky-400 rounded-sm" />
                    <span>Economy Rate</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
