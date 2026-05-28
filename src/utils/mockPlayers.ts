import { Player } from '../types';
import { emptyBattingStats, emptyBowlingStats, emptyFieldingStats } from './cricketCalculations';

export const initialPlayers: Player[] = [
  {
    id: 'player-1',
    name: 'Jasprit Bumrah',
    role: 'Bowler',
    team: 'India',
    createdAt: Date.now() - 10000000,
    season: '25-26',
    stats: {
      T20: {
        batting: {
          matches: 62,
          innings: 15,
          runs: 28,
          dismissals: 10,
          highestScore: 16,
          highestScoreNotOut: true,
          hundreds: 0,
          fifties: 0,
          zeros: 4,
          sixes: 1,
          fours: 2,
          singles: 18,
          ballsFaced: 42
        },
        bowling: {
          matches: 62,
          innings: 62,
          overs: 236.4,
          maidens: 10,
          wickets: 89,
          runsConceded: 1550,
          foursGiven: 110,
          sixesGiven: 45,
          wides: 30,
          noBalls: 12
        },
        fielding: {
          catchesTaken: 12,
          catchesDropped: 2,
          runsSaved: 48,
          runsGiven: 12,
          stumpingsTaken: 0,
          stumpingsMissed: 0,
          runoutsTaken: 4,
          runoutsMissed: 1
        }
      },
      ODI: {
        batting: {
          matches: 89,
          innings: 32,
          runs: 74,
          dismissals: 18,
          highestScore: 18,
          highestScoreNotOut: false,
          hundreds: 0,
          fifties: 0,
          zeros: 8,
          sixes: 2,
          fours: 6,
          singles: 50,
          ballsFaced: 112
        },
        bowling: {
          matches: 89,
          innings: 89,
          overs: 765.2,
          maidens: 42,
          wickets: 149,
          runsConceded: 3512,
          foursGiven: 280,
          sixesGiven: 82,
          wides: 65,
          noBalls: 18
        },
        fielding: {
          catchesTaken: 25,
          catchesDropped: 4,
          runsSaved: 85,
          runsGiven: 20,
          stumpingsTaken: 0,
          stumpingsMissed: 0,
          runoutsTaken: 8,
          runoutsMissed: 3
        }
      },
      Test: {
        batting: {
          matches: 36,
          innings: 55,
          runs: 258,
          dismissals: 41,
          highestScore: 34,
          highestScoreNotOut: true,
          hundreds: 0,
          fifties: 0,
          zeros: 14,
          sixes: 4,
          fours: 28,
          singles: 120,
          ballsFaced: 512
        },
        bowling: {
          matches: 36,
          innings: 69,
          overs: 1145.4,
          maidens: 280,
          wickets: 159,
          runsConceded: 3220,
          foursGiven: 310,
          sixesGiven: 22,
          wides: 40,
          noBalls: 26
        },
        fielding: {
          catchesTaken: 10,
          catchesDropped: 1,
          runsSaved: 110,
          runsGiven: 8,
          stumpingsTaken: 0,
          stumpingsMissed: 0,
          runoutsTaken: 3,
          runoutsMissed: 1
        }
      }
    }
  },
  {
    id: 'player-2',
    name: 'Virat Kohli',
    role: 'Batsman',
    team: 'India',
    createdAt: Date.now() - 5000000,
    season: '24-25',
    stats: {
      T20: {
        batting: {
          matches: 115,
          innings: 107,
          runs: 4008,
          dismissals: 76,
          highestScore: 122,
          highestScoreNotOut: true,
          hundreds: 1,
          fifties: 37,
          zeros: 4,
          sixes: 117,
          fours: 356,
          singles: 1820,
          ballsFaced: 2905
        },
        bowling: {
          matches: 115,
          innings: 13,
          overs: 25.2,
          maidens: 0,
          wickets: 4,
          runsConceded: 204,
          foursGiven: 14,
          sixesGiven: 8,
          wides: 6,
          noBalls: 1
        },
        fielding: {
          catchesTaken: 52,
          catchesDropped: 8,
          runsSaved: 150,
          runsGiven: 35,
          stumpingsTaken: 0,
          stumpingsMissed: 0,
          runoutsTaken: 12,
          runoutsMissed: 4
        }
      },
      ODI: {
        batting: {
          matches: 292,
          innings: 280,
          runs: 13848,
          dismissals: 236,
          highestScore: 183,
          highestScoreNotOut: false,
          hundreds: 50,
          fifties: 72,
          zeros: 16,
          sixes: 151,
          fours: 1294,
          singles: 6420,
          ballsFaced: 14810
        },
        bowling: {
          matches: 292,
          innings: 48,
          overs: 108.3,
          maidens: 1,
          wickets: 4,
          runsConceded: 665,
          foursGiven: 42,
          sixesGiven: 18,
          wides: 28,
          noBalls: 3
        },
        fielding: {
          catchesTaken: 151,
          catchesDropped: 18,
          runsSaved: 380,
          runsGiven: 75,
          stumpingsTaken: 0,
          stumpingsMissed: 0,
          runoutsTaken: 25,
          runoutsMissed: 6
        }
      },
      Test: {
        batting: {
          matches: 113,
          innings: 191,
          runs: 8848,
          dismissals: 172,
          highestScore: 254,
          highestScoreNotOut: true,
          hundreds: 29,
          fifties: 30,
          zeros: 14,
          sixes: 26,
          fours: 991,
          singles: 3560,
          ballsFaced: 15922
        },
        bowling: {
          matches: 113,
          innings: 11,
          overs: 29.1,
          maidens: 3,
          wickets: 0,
          runsConceded: 91,
          foursGiven: 8,
          sixesGiven: 2,
          wides: 2,
          noBalls: 0
        },
        fielding: {
          catchesTaken: 111,
          catchesDropped: 12,
          runsSaved: 220,
          runsGiven: 40,
          stumpingsTaken: 0,
          stumpingsMissed: 0,
          runoutsTaken: 14,
          runoutsMissed: 3
        }
      }
    }
  }
];
