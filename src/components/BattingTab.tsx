import React from 'react';
import { Player, MatchType } from '../types';
import { calculateBatting } from '../utils/cricketCalculations';
import { Trophy, Award, Target, Flame, Grid, ListCollapse, ChevronRight } from 'lucide-react';

interface BattingTabProps {
  player: Player;
  format: MatchType;
}

export default function BattingTab({ player, format }: BattingTabProps) {
  const stats = player.stats[format].batting;
  const { average, strikeRate } = calculateBatting(stats);

  // Calculate some insights
  const boundaryRuns = (stats.fours * 4) + (stats.sixes * 6);
  const singlesRuns = stats.singles;
  const otherRuns = Math.max(0, stats.runs - boundaryRuns - singlesRuns);

  const boundaryPct = stats.runs > 0 ? (boundaryRuns / stats.runs) * 100 : 0;
  const singlesPct = stats.runs > 0 ? (singlesRuns / stats.runs) * 100 : 0;
  const othersPct = stats.runs > 0 ? (otherRuns / stats.runs) * 100 : 0;

  // Performance Badge logic
  let tier = 'Bronze';
  let tierColor = 'bg-slate-800 text-slate-400 border-slate-700';
  if (average >= 50 || (format === 'T20' && strikeRate >= 140 && average >= 35)) {
    tier = 'Legend';
    tierColor = 'bg-amber-950/40 text-amber-450 border border-amber-900/50';
  } else if (average >= 40 || (format === 'T20' && strikeRate >= 130 && average >= 28)) {
    tier = 'Elite';
    tierColor = 'bg-purple-950/40 text-purple-400 border border-purple-950/30';
  } else if (average >= 30 || (format === 'T20' && strikeRate >= 120)) {
    tier = 'Pro';
    tierColor = 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/40';
  }

  return (
    <div className="space-y-6">
      {/* Top Level Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-emerald-950/60 text-emerald-400 flex items-center justify-center font-bold">
            Avg
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Batting Average</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {average > 0 ? average.toFixed(2) : '0.00'}
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-[#1D1B4C] text-indigo-400 flex items-center justify-center font-bold">
            SR
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Strike Rate</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {strikeRate > 0 ? strikeRate.toFixed(2) : '0.00'}
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-[#3F2B15] text-amber-500 flex items-center justify-center font-bold">
            HS
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Highest Score</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {stats.highestScore || 0}
              {stats.highestScoreNotOut && <span className="text-emerald-400 text-sm font-bold ml-0.5">*</span>}
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-red-950/60 text-red-400 flex items-center justify-center font-bold">
            Tier
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Performance Tier</span>
            <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border mt-1 ${tierColor}`}>
              {tier}
            </span>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-[#111625] border border-slate-800 rounded-xl shadow-md overflow-hidden">
          <div className="border-b border-slate-800 px-5 py-3.5 bg-slate-900/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Grid className="w-4.5 h-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-250">Complete Batting Stats</h3>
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
              <span className="text-xs font-medium text-slate-450 block font-sans">Innings Played</span>
              <span className="text-base font-bold text-slate-100">{stats.innings}</span>
            </div>
            <div className="border-b border-slate-805 pb-2.5">
              <span className="text-xs font-medium text-slate-450 block font-sans">Total Runs</span>
              <span className="text-base font-bold text-emerald-450">{stats.runs}</span>
            </div>
            <div className="border-b border-slate-805 pb-2.5">
              <span className="text-xs font-medium text-slate-450 block font-sans">Dismissed (Out)</span>
              <span className="text-base font-bold text-slate-100">{stats.dismissals}</span>
            </div>
            <div className="border-b border-slate-805 pb-2.5">
              <span className="text-xs font-medium text-slate-450 block font-sans">Balls Faced</span>
              <span className="text-base font-bold text-slate-100">{stats.ballsFaced}</span>
            </div>
            <div className="border-b border-slate-805 pb-2.5">
              <span className="text-xs font-medium text-slate-450 block font-sans">100s / 50s</span>
              <span className="text-base font-bold text-amber-500">
                {stats.hundreds} <span className="text-xs text-slate-600 font-normal">/</span> {stats.fifties}
              </span>
            </div>
            <div className="border-b border-slate-805/40 sm:border-0 pb-2.5 sm:pb-0">
              <span className="text-xs font-medium text-slate-450 block font-sans">Fours (4s)</span>
              <span className="text-base font-bold text-slate-100">{stats.fours}</span>
            </div>
            <div className="border-b border-slate-805/40 sm:border-0 pb-2.5 sm:pb-0">
              <span className="text-xs font-medium text-slate-450 block font-sans">Sixes (6s)</span>
              <span className="text-base font-bold text-indigo-400">{stats.sixes}</span>
            </div>
            <div className="pb-2.5 sm:pb-0">
              <span className="text-xs font-medium text-slate-450 block font-sans">Singles</span>
              <span className="text-base font-bold text-slate-100">{stats.singles}</span>
            </div>
            <div className="pb-2.5 sm:pb-0">
              <span className="text-xs font-medium text-slate-450 block font-sans">Zeros (Ducks)</span>
              <span className="text-base font-bold text-orange-500">{stats.zeros}</span>
            </div>
          </div>
        </div>

        {/* Runs Distribution Breakdown card */}
        <div className="bg-[#111625] border border-slate-800 rounded-xl shadow-md p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
            <Award className="w-4.5 h-4.5 text-amber-500" />
            <h3 className="text-xs font-extrabold text-slate-250 uppercase tracking-wider">Runs Contribution</h3>
          </div>

          <div className="space-y-4 pt-1">
            {stats.runs === 0 ? (
              <div className="text-center py-8 text-xs text-slate-550 font-sans">
                No runs logged to visualize breakdown.
              </div>
            ) : (
              <>
                {/* Visual Bar Stack */}
                <div className="h-6 w-full rounded-lg overflow-hidden flex bg-slate-950 shadow-inner">
                  {boundaryPct > 0 && (
                    <div 
                      className="bg-emerald-600 h-full transition-all" 
                      style={{ width: `${boundaryPct}%` }} 
                      title={`Boundaries: ${boundaryPct.toFixed(1)}%`}
                    />
                  )}
                  {singlesPct > 0 && (
                    <div 
                      className="bg-indigo-600 h-full transition-all" 
                      style={{ width: `${singlesPct}%` }} 
                      title={`Singles: ${singlesPct.toFixed(1)}%`}
                    />
                  )}
                  {othersPct > 0 && (
                    <div 
                      className="bg-slate-700 h-full transition-all" 
                      style={{ width: `${othersPct}%` }} 
                      title={`Others: ${othersPct.toFixed(1)}%`}
                    />
                  )}
                </div>

                {/* Legend list */}
                <div className="space-y-2.5 text-xs text-slate-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-sans">
                      <div className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
                      <span className="text-slate-400 font-semibold">Boundaries ({stats.fours * 4 + stats.sixes * 6} runs)</span>
                    </div>
                    <span className="font-mono text-slate-200 font-bold">{boundaryPct.toFixed(1)}%</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-sans">
                      <div className="w-2.5 h-2.5 rounded-xs bg-indigo-600" />
                      <span className="text-slate-400 font-semibold">Singles ({stats.singles} runs)</span>
                    </div>
                    <span className="font-mono text-slate-200 font-bold">{singlesPct.toFixed(1)}%</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-sans">
                      <div className="w-2.5 h-2.5 rounded-xs bg-slate-700" />
                      <span className="text-slate-400 font-semibold">Two/Three Runs ({otherRuns} runs)</span>
                    </div>
                    <span className="font-mono text-slate-200 font-bold">{othersPct.toFixed(1)}%</span>
                  </div>
                </div>

                {/* Additional Insight Summary */}
                <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-450 leading-relaxed font-sans">
                  Total Boundaries: <strong className="text-emerald-400 font-semibold">{stats.fours} fours</strong> and <strong className="text-indigo-400 font-semibold">{stats.sixes} sixes</strong>.
                  {boundaryPct > 55 ? (
                    <p className="mt-1 text-emerald-400 bg-emerald-955/20 px-2 py-1 rounded-sm border border-emerald-900/50 font-medium">
                      🎯 Attacking anchor: Runs mostly come from heavy boundaries.
                    </p>
                  ) : boundaryPct > 0 ? (
                    <p className="mt-1 text-indigo-400 bg-indigo-955/20 px-2 py-1 rounded-sm border border-indigo-900/50 font-medium">
                      🏃 Strike rotator: Relies heavily on singles, showing active pitch running.
                    </p>
                  ) : null}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
