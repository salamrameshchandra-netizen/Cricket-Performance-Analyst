export type MatchType = 'T20' | 'ODI' | 'Test';

export interface BattingStats {
  matches: number;
  innings: number;
  runs: number;
  dismissals: number;
  highestScore: number;
  highestScoreNotOut: boolean;
  hundreds: number;
  fifties: number;
  zeros: number; // ducks
  sixes: number;
  fours: number;
  singles: number;
  ballsFaced: number;
}

export interface BowlingStats {
  matches: number;
  innings: number;
  overs: number; // e.g. 10.2
  maidens: number;
  wickets: number;
  runsConceded: number;
  foursGiven: number;
  sixesGiven: number;
  wides: number;
  noBalls: number;
}

export interface FieldingStats {
  catchesTaken: number;
  catchesDropped: number;
  runsSaved: number;
  runsGiven: number; // misfields/runs conceded
  stumpingsTaken: number;
  stumpingsMissed: number;
  runoutsTaken: number;
  runoutsMissed: number;
}

export interface PlayerFormatStats {
  batting: BattingStats;
  bowling: BowlingStats;
  fielding: FieldingStats;
}

export interface Player {
  id: string;
  name: string;
  role: 'Batsman' | 'Bowler' | 'All-Rounder' | 'Wicketkeeper';
  team: string;
  photoUrl?: string;
  createdAt: number;
  stats: Record<MatchType, PlayerFormatStats>;
  season?: string; // e.g. '25-26' or '24-25'
}
