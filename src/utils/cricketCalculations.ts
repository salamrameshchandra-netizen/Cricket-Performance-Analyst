import { BattingStats, BowlingStats, FieldingStats } from '../types';

export function parseOversToBalls(overs: number): number {
  if (!overs || isNaN(overs)) return 0;
  const str = String(overs);
  if (str.includes('.')) {
    const parts = str.split('.');
    const o = parseInt(parts[0], 10) || 0;
    const b = parseInt(parts[1], 10) || 0;
    // Standard cricket format: .6 balls is 1 over
    const actualOvers = o + Math.floor(b / 6);
    const actualBalls = b % 6;
    return (actualOvers * 6) + actualBalls;
  }
  return Math.floor(overs) * 6;
}

export function ballsToOversString(balls: number): string {
  if (balls <= 0) return '0.0';
  const o = Math.floor(balls / 6);
  const b = balls % 6;
  return `${o}.${b}`;
}

export interface CalculatedBatting {
  average: number;
  strikeRate: number;
}

export function calculateBatting(stats: BattingStats): CalculatedBatting {
  const average = stats.dismissals > 0 
    ? stats.runs / stats.dismissals 
    : stats.runs; // Standard: If not dismissed, average matches total runs (or is technically infinite, but total runs is standard display)
  
  const strikeRate = stats.ballsFaced > 0 
    ? (stats.runs / stats.ballsFaced) * 100 
    : 0;

  return {
    average: Math.round(average * 100) / 100,
    strikeRate: Math.round(strikeRate * 100) / 100
  };
}

export interface CalculatedBowling {
  economy: number;
  strikeRate: number;
  average: number;
}

export function calculateBowling(stats: BowlingStats): CalculatedBowling {
  const totalBalls = parseOversToBalls(stats.overs);
  
  const economy = totalBalls > 0 
    ? (stats.runsConceded / (totalBalls / 6)) 
    : 0;
  
  const strikeRate = stats.wickets > 0 
    ? totalBalls / stats.wickets 
    : 0;
  
  const average = stats.wickets > 0 
    ? stats.runsConceded / stats.wickets 
    : 0;

  return {
    economy: Math.round(economy * 100) / 100,
    strikeRate: Math.round(strikeRate * 100) / 100,
    average: Math.round(average * 100) / 100
  };
}

export interface CalculatedFielding {
  catchEfficiency: number;
  stumpingEfficiency: number;
  runoutEfficiency: number;
  netRunsSaved: number;
}

export function calculateFielding(stats: FieldingStats): CalculatedFielding {
  const totalCatches = stats.catchesTaken + stats.catchesDropped;
  const catchEfficiency = totalCatches > 0 
    ? (stats.catchesTaken / totalCatches) * 100 
    : 0;

  const totalStumpings = stats.stumpingsTaken + stats.stumpingsMissed;
  const stumpingEfficiency = totalStumpings > 0 
    ? (stats.stumpingsTaken / totalStumpings) * 100 
    : 0;

  const totalRunouts = stats.runoutsTaken + stats.runoutsMissed;
  const runoutEfficiency = totalRunouts > 0 
    ? (stats.runoutsTaken / totalRunouts) * 100 
    : 0;

  const netRunsSaved = stats.runsSaved - stats.runsGiven;

  return {
    catchEfficiency: Math.round(catchEfficiency * 10) / 10,
    stumpingEfficiency: Math.round(stumpingEfficiency * 10) / 10,
    runoutEfficiency: Math.round(runoutEfficiency * 10) / 10,
    netRunsSaved
  };
}

export const emptyBattingStats = (): BattingStats => ({
  matches: 0,
  innings: 0,
  runs: 0,
  dismissals: 0,
  highestScore: 0,
  highestScoreNotOut: false,
  hundreds: 0,
  fifties: 0,
  zeros: 0,
  sixes: 0,
  fours: 0,
  singles: 0,
  ballsFaced: 0
});

export const emptyBowlingStats = (): BowlingStats => ({
  matches: 0,
  innings: 0,
  overs: 0,
  maidens: 0,
  wickets: 0,
  runsConceded: 0,
  foursGiven: 0,
  sixesGiven: 0,
  wides: 0,
  noBalls: 0
});

export const emptyFieldingStats = (): FieldingStats => ({
  catchesTaken: 0,
  catchesDropped: 0,
  runsSaved: 0,
  runsGiven: 0,
  stumpingsTaken: 0,
  stumpingsMissed: 0,
  runoutsTaken: 0,
  runoutsMissed: 0
});

export const createEmptyPlayerStats = (): Record<string, any> => ({
  batting: emptyBattingStats(),
  bowling: emptyBowlingStats(),
  fielding: emptyFieldingStats()
});
