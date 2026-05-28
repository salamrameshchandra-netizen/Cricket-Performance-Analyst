import React from 'react';
import { Player, MatchType } from '../types';
import { calculateFielding } from '../utils/cricketCalculations';
import { ShieldCheck, ChevronRight, CheckCircle2, AlertCircle, Award, Crosshair, Grid } from 'lucide-react';

interface FieldingTabProps {
  player: Player;
  format: MatchType;
}

export default function FieldingTab({ player, format }: FieldingTabProps) {
  const stats = player.stats[format].fielding;
  const { catchEfficiency, stumpingEfficiency, runoutEfficiency, netRunsSaved } = calculateFielding(stats);

  // Derive a fielding status score
  const totalInvolvements = stats.catchesTaken + stats.catchesDropped + stats.stumpingsTaken + stats.stumpingsMissed + stats.runoutsTaken + stats.runoutsMissed;
  const positiveInvolvements = stats.catchesTaken + stats.stumpingsTaken + stats.runoutsTaken;
  
  const overallEfficiency = totalInvolvements > 0 
    ? (positiveInvolvements / totalInvolvements) * 100 
    : 100;

  // Rating color tier
  let bannerColor = 'bg-slate-950 border-slate-800 text-slate-400';
  let ratingText = 'Unevaluated';
  if (totalInvolvements > 0) {
    if (overallEfficiency >= 90) {
      bannerColor = 'bg-emerald-950/40 border-emerald-900/40 text-emerald-400';
      ratingText = 'Gold Glove Elite';
    } else if (overallEfficiency >= 75) {
      bannerColor = 'bg-indigo-955/30 border-indigo-900/40 text-indigo-400';
      ratingText = 'Pro Safe-Hands';
    } else if (overallEfficiency >= 50) {
      bannerColor = 'bg-amber-955/30 border-amber-900/40 text-amber-450';
      ratingText = 'Intermediate Fielder';
    } else {
      bannerColor = 'bg-rose-500/20 border border-rose-900/30 text-rose-450';
      ratingText = 'Underperforming (Alert)';
    }
  }

  return (
    <div className="space-y-6 text-slate-100">
      {/* Fielding Efficiency Headers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-emerald-955/40 text-emerald-400 flex items-center justify-center font-bold">
            Cch
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Catch Efficiency</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {catchEfficiency}%
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-yellow-955/40 text-yellow-400 flex items-center justify-center font-bold">
            Stp
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Stumping Efficiency</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {stumpingEfficiency}%
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-sky-955/40 text-sky-400 flex items-center justify-center font-bold">
            RO
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Runout success</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {runoutEfficiency}%
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3.5 shadow-md">
          <div className="w-10 h-10 rounded-lg bg-red-950/60 text-red-400 flex items-center justify-center font-bold">
            Net
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Net Runs Saved</span>
            <span className="text-2xl font-black text-slate-100 font-mono">
              {netRunsSaved > 0 ? '+' : ''}{netRunsSaved}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-[#111625] border border-slate-800 rounded-xl shadow-md overflow-hidden flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-800 px-5 py-3.5 bg-slate-900/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Grid className="w-4.5 h-4.5 text-emerald-455" />
                <h3 className="text-sm font-bold text-slate-205">Complete Fielding Stats</h3>
              </div>
              <span className="text-[11px] font-bold text-slate-350 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-md">
                {format === 'T20' ? 'T20' : format === 'ODI' ? 'ODI' : 'Test match'}
              </span>
            </div>

            <div className="p-5 grid grid-cols-2 gap-4 font-mono">
              <div className="border-b border-slate-805 pb-2.5 flex items-center justify-between pr-4">
                <div>
                  <span className="text-xs font-semibold text-slate-450 block font-sans">Catches Taken</span>
                  <span className="text-base font-bold text-slate-100">{stats.catchesTaken}</span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>

              <div className="border-b border-slate-805 pb-2.5 flex items-center justify-between pr-4">
                <div>
                  <span className="text-xs font-semibold text-slate-455 block font-sans">Catches Dropped</span>
                  <span className="text-base font-bold text-amber-500">{stats.catchesDropped}</span>
                </div>
                <AlertCircle className="w-4 h-4 text-amber-500" />
              </div>

              <div className="border-b border-slate-805 pb-2.5 flex items-center justify-between pr-4">
                <div>
                  <span className="text-xs font-semibold text-slate-455 block font-sans">Runs Saved</span>
                  <span className="text-base font-bold text-emerald-405">{stats.runsSaved}</span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>

              <div className="border-b border-slate-805 pb-2.5 flex items-center justify-between pr-4">
                <div>
                  <span className="text-xs font-semibold text-slate-455 block font-sans">Runs Given (Error)</span>
                  <span className="text-base font-bold text-rose-455">{stats.runsGiven}</span>
                </div>
                <AlertCircle className="w-4 h-4 text-rose-505" />
              </div>

              <div className="border-b border-slate-805/40 sm:border-0 pb-2.5 sm:pb-0 flex items-center justify-between pr-4">
                <div>
                  <span className="text-xs font-semibold text-slate-450 block font-sans">Stumpings Made</span>
                  <span className="text-base font-bold text-slate-100">{stats.stumpingsTaken}</span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>

              <div className="border-b border-slate-805/40 sm:border-0 pb-2.5 sm:pb-0 flex items-center justify-between pr-4">
                <div>
                  <span className="text-xs font-semibold text-slate-455 block font-sans">Stumpings Missed</span>
                  <span className="text-base font-bold text-rose-455">{stats.stumpingsMissed}</span>
                </div>
                <AlertCircle className="w-4 h-4 text-rose-505" />
              </div>

              <div className="flex items-center justify-between pr-4">
                <div>
                  <span className="text-xs font-semibold text-slate-450 block font-sans">Runouts Made</span>
                  <span className="text-base font-bold text-slate-100">{stats.runoutsTaken}</span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>

              <div className="flex items-center justify-between pr-4">
                <div>
                  <span className="text-xs font-semibold text-slate-455 block font-sans">Runouts Missed</span>
                  <span className="text-base font-bold text-rose-455">{stats.runoutsMissed}</span>
                </div>
                <AlertCircle className="w-4 h-4 text-rose-505" />
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-955 text-[10px] text-slate-400 text-center uppercase tracking-wider font-extrabold border-t border-slate-800 font-mono">
            Overall Fielding Conversion: {overallEfficiency.toFixed(1)}% ({positiveInvolvements} out of {totalInvolvements} safe plays)
          </div>
        </div>

        {/* Fielding Evaluation Insight card */}
        <div className="bg-[#111625] border border-slate-800 rounded-xl shadow-md p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
            <Award className="w-4.5 h-4.5 text-emerald-400" />
            <span className="text-xs font-extrabold text-slate-250 uppercase tracking-wider">Fielding Evaluation</span>
          </div>

          <div className="space-y-4">
            <div className={`p-4 rounded-xl border text-center font-sans ${bannerColor}`}>
              <ShieldCheck className="w-8 h-8 mx-auto mb-2 opacity-80" />
              <span className="block text-[11px] font-bold uppercase tracking-widest opacity-80">FIELDING TIER</span>
              <span className="text-sm font-extrabold tracking-tight mt-0.5 block">{ratingText}</span>
            </div>

            <div className="space-y-3.5 pt-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-semibold font-sans">Catch Success Ratio:</span>
                <span className="font-mono text-slate-205 font-bold">{catchEfficiency.toFixed(1)}%</span>
              </div>
              <div className="bg-slate-950 h-1.5 w-full rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full transition-all" style={{ width: `${catchEfficiency}%` }} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-semibold font-sans">Stumping Accuracy:</span>
                <span className="font-mono text-slate-205 font-bold">{stumpingEfficiency.toFixed(1)}%</span>
              </div>
              <div className="bg-slate-950 h-1.5 w-full rounded-full overflow-hidden">
                <div className="bg-yellow-500 h-full transition-all" style={{ width: `${stumpingEfficiency}%` }} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-semibold font-sans">Runout Conversion:</span>
                <span className="font-mono text-slate-205 font-bold">{runoutEfficiency.toFixed(1)}%</span>
              </div>
              <div className="bg-slate-950 h-1.5 w-full rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full transition-all" style={{ width: `${runoutEfficiency}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
