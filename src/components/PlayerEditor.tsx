import React, { useState, useEffect } from 'react';
import { Player, MatchType, BattingStats, BowlingStats, FieldingStats } from '../types';
import { emptyBattingStats, emptyBowlingStats, emptyFieldingStats } from '../utils/cricketCalculations';
import { Sparkles, Save, X, Trophy, Swords, Zap, ShieldAlert } from 'lucide-react';

interface PlayerEditorProps {
  player?: Player | null; // If null, we are adding a new player
  isOpen: boolean;
  onClose: () => void;
  onSave: (player: Player) => void;
  activeFormat?: MatchType;
}

export default function PlayerEditor({ player, isOpen, onClose, onSave, activeFormat = 'T20' }: PlayerEditorProps) {
  // Player General Info
  const [name, setName] = useState('');
  const [team, setTeam] = useState('');
  const [role, setRole] = useState<'Batsman' | 'Bowler' | 'All-Rounder' | 'Wicketkeeper'>('Batsman');
  const [season, setSeason] = useState('25-26');
  
  // Format stats
  const [format, setFormat] = useState<MatchType>(activeFormat);
  const [editorTab, setEditorTab] = useState<'general' | 'batting' | 'bowling' | 'fielding'>('general');

  // Batting Stats State
  const [batting, setBatting] = useState<BattingStats>(emptyBattingStats());
  // Bowling Stats State
  const [bowling, setBowling] = useState<BowlingStats>(emptyBowlingStats());
  // Fielding Stats State
  const [fielding, setFielding] = useState<FieldingStats>(emptyFieldingStats());

  // Keep full player stats dictionary
  const [allStats, setAllStats] = useState<Record<MatchType, { batting: BattingStats, bowling: BowlingStats, fielding: FieldingStats }>>({
    T20: { batting: emptyBattingStats(), bowling: emptyBowlingStats(), fielding: emptyFieldingStats() },
    ODI: { batting: emptyBattingStats(), bowling: emptyBowlingStats(), fielding: emptyFieldingStats() },
    Test: { batting: emptyBattingStats(), bowling: emptyBowlingStats(), fielding: emptyFieldingStats() }
  });

  useEffect(() => {
    if (player) {
      setName(player.name);
      setTeam(player.team);
      setRole(player.role);
      setSeason(player.season || '25-26');
      setAllStats(JSON.parse(JSON.stringify(player.stats)));
    } else {
      setName('');
      setTeam('');
      setRole('Batsman');
      setSeason('25-26');
      setAllStats({
        T20: { batting: emptyBattingStats(), bowling: emptyBowlingStats(), fielding: emptyFieldingStats() },
        ODI: { batting: emptyBattingStats(), bowling: emptyBowlingStats(), fielding: emptyFieldingStats() },
        Test: { batting: emptyBattingStats(), bowling: emptyBowlingStats(), fielding: emptyFieldingStats() }
      });
    }
    setFormat(activeFormat);
    setEditorTab('general');
  }, [player, isOpen, activeFormat]);

  // Keep format sub-states updated as format changes or stats change
  useEffect(() => {
    setBatting(allStats[format].batting);
    setBowling(allStats[format].bowling);
    setFielding(allStats[format].fielding);
  }, [format, allStats]);

  if (!isOpen) return null;

  const updateBattingField = <K extends keyof BattingStats>(key: K, value: BattingStats[K]) => {
    setAllStats(prev => {
      const copy = { ...prev };
      copy[format].batting = {
        ...copy[format].batting,
        [key]: value
      };
      return copy;
    });
  };

  const updateBowlingField = <K extends keyof BowlingStats>(key: K, value: BowlingStats[K]) => {
    setAllStats(prev => {
      const copy = { ...prev };
      copy[format].bowling = {
        ...copy[format].bowling,
        [key]: value
      };
      return copy;
    });
  };

  const updateFieldingField = <K extends keyof FieldingStats>(key: K, value: FieldingStats[K]) => {
    setAllStats(prev => {
      const copy = { ...prev };
      copy[format].fielding = {
        ...copy[format].fielding,
        [key]: value
      };
      return copy;
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const finalStats = JSON.parse(JSON.stringify(allStats));

    const savedPlayer: Player = {
      id: player?.id || `player-${Date.now()}`,
      name: name.trim(),
      role,
      team: team.trim() || 'Custom Club',
      createdAt: player?.createdAt || Date.now(),
      stats: finalStats,
      season: season.trim() || '25-26'
    };

    onSave(savedPlayer);
    onClose();
  };

  const incrementVal = (type: 'batting' | 'bowling' | 'fielding', field: string, curr: number, inc: number = 1) => {
    const nextVal = Math.max(0, curr + inc);
    if (type === 'batting') {
      updateBattingField(field as keyof BattingStats, nextVal as any);
    } else if (type === 'bowling') {
      updateBowlingField(field as keyof BowlingStats, nextVal as any);
    } else {
      updateFieldingField(field as keyof FieldingStats, nextVal as any);
    }
  };

  const customInputNumber = (
    type: 'batting' | 'bowling' | 'fielding',
    field: string,
    label: string,
    val: number,
    allowDecimal: boolean = false
  ) => {
    return (
      <div className="flex flex-col gap-1 bento-field bg-slate-900 border border-slate-800 p-2.5 rounded-lg">
        <label className="text-xs font-semibold text-slate-400">{label}</label>
        <div className="flex items-center gap-1.5 mt-1">
          <button
            type="button"
            className="w-7 h-7 flex items-center justify-center border border-slate-850 bg-slate-950 rounded-md text-slate-300 hover:bg-slate-805 hover:text-white active:scale-95 transition-all"
            onClick={() => incrementVal(type, field, val, -1)}
          >
            -
          </button>
          <input
            type="number"
            step={allowDecimal ? "0.1" : "1"}
            min="0"
            className="w-full text-center bg-slate-950 border border-slate-800 rounded-md py-1 px-1.5 text-sm font-semibold text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            value={val || 0}
            onChange={(e) => {
              const entered = allowDecimal ? parseFloat(e.target.value) : parseInt(e.target.value, 10);
              const result = isNaN(entered) ? 0 : Math.max(0, entered);
              if (type === 'batting') {
                updateBattingField(field as keyof BattingStats, result as any);
              } else if (type === 'bowling') {
                updateBowlingField(field as keyof BowlingStats, result as any);
              } else {
                updateFieldingField(field as keyof FieldingStats, result as any);
              }
            }}
          />
          <button
            type="button"
            className="w-7 h-7 flex items-center justify-center border border-slate-850 bg-slate-950 rounded-md text-slate-300 hover:bg-slate-805 hover:text-white active:scale-95 transition-all"
            onClick={() => incrementVal(type, field, val, 1)}
          >
            +
          </button>
        </div>
      </div>
    );
  };

  // Manual match and innings tracking

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090D1A]/85 backdrop-blur-xs p-4 overflow-y-auto">
      <div 
        id="player-editor-modal"
        className="relative bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 text-slate-100"
      >
        {/* Modal Header */}
        <div className="bg-emerald-950 px-6 py-4 flex items-center justify-between text-white border-b border-emerald-900">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold tracking-tight text-white">
              {player ? `Edit ${player.name}'s Profile` : 'Register New Player'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSave} className="flex-1 flex flex-col overflow-hidden">
          {/* Format and Tab Select Rail */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3 bg-slate-950 border-b border-slate-805">
            <div className="flex gap-1.5 border border-slate-800 rounded-lg p-0.5 bg-slate-900">
              <button
                type="button"
                onClick={() => setEditorTab('general')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  editorTab === 'general' ? 'bg-emerald-700 text-white' : 'text-slate-400 hover:text-slate-205'
                }`}
              >
                Bio Info
              </button>
              <button
                type="button"
                onClick={() => setEditorTab('batting')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  editorTab === 'batting' ? 'bg-emerald-700 text-white' : 'text-slate-400 hover:text-slate-205'
                }`}
              >
                Batting
              </button>
              <button
                type="button"
                onClick={() => setEditorTab('bowling')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  editorTab === 'bowling' ? 'bg-emerald-700 text-white' : 'text-slate-400 hover:text-slate-205'
                }`}
              >
                Bowling
              </button>
              <button
                type="button"
                onClick={() => setEditorTab('fielding')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  editorTab === 'fielding' ? 'bg-emerald-700 text-white' : 'text-slate-400 hover:text-slate-205'
                }`}
              >
                Fielding
              </button>
            </div>

            {/* Target Format dropdown (for stats tracking) */}
            {editorTab !== 'general' && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-slate-400">Active Format:</span>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as MatchType)}
                  className="bg-slate-900 border border-slate-800 rounded-md text-xs font-semibold px-2 py-1 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="T20">T20</option>
                  <option value="ODI">ODI</option>
                  <option value="Test">Test match</option>
                </select>
              </div>
            )}
          </div>

          {/* Tab Contents */}
          <div className="flex-1 overflow-y-auto px-6 py-5 bg-slate-900/40">
            {/* GENERAL BIO INFO TAB */}
            {editorTab === 'general' && (
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="p_name" className="text-sm font-semibold text-slate-350">Full Name *</label>
                  <input
                    id="p_name"
                    type="text"
                    required
                    placeholder="Enter player's complete name (e.g. MS Dhoni)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="p_team" className="text-sm font-semibold text-slate-350">Team / Country</label>
                    <input
                      id="p_team"
                      type="text"
                      placeholder="e.g. India, Australia, RCB"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-sans"
                      value={team}
                      onChange={(e) => setTeam(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="p_role" className="text-sm font-semibold text-slate-350">Primary Role</label>
                    <select
                      id="p_role"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all cursor-pointer font-sans text-slate-300"
                      value={role}
                      onChange={(e) => setRole(e.target.value as any)}
                    >
                      <option value="Batsman">Batsman</option>
                      <option value="Bowler">Bowler</option>
                      <option value="All-Rounder">All-Rounder</option>
                      <option value="Wicketkeeper">Wicketkeeper</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 border border-slate-800 bg-slate-950 p-3.5 rounded-xl">
                  <div className="flex items-center justify-between">
                    <label htmlFor="p_season" className="text-sm font-semibold text-slate-300">Active Season *</label>
                    <span className="text-[10px] text-slate-500 font-medium">Click buttons to tap and auto-fill</span>
                  </div>
                  <div className="relative mt-1">
                    <input
                      id="p_season"
                      type="text"
                      required
                      placeholder="e.g. 25-26, 24-25"
                      maxLength={15}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-sans font-bold"
                      value={season}
                      onChange={(e) => setSeason(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    {['25-26', '24-25', '23-24', '22-23'].map((s) => {
                      const isSelected = season === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSeason(s)}
                          className={`text-xs px-3 py-1 bg-slate-900 text-slate-300 font-bold border rounded hover:border-slate-700 hover:text-white transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-800/85 !text-white border-emerald-600 shadow-inner'
                              : 'border-slate-800'
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 p-4 rounded-xl bg-slate-950 border border-slate-805 text-xs text-slate-400 leading-relaxed font-sans font-semibold">
                  <span className="font-bold block mb-1 text-slate-200">📌 Performance Records Manual Entry:</span>
                  Matches and innings played are fully editable for each format so you can record custom values exactly as they happened, including Test matches with up to 2 innings per player!
                </div>
              </div>
            )}

            {/* BATTING TAB */}
            {editorTab === 'batting' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2 mb-3">
                  <Trophy className="w-4.5 h-4.5 text-amber-500" />
                  <h3 className="text-sm font-bold text-slate-205">Batting Records ({format})</h3>
                </div>

                <div className="text-xs text-slate-400 bg-slate-950/40 p-3 rounded-lg border border-slate-805/40 mb-3 leading-relaxed">
                  🏏 Enter matches played and innings batted manually. In Test matches, teams and batsmen typically have up to 2 innings to bat per match.
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {customInputNumber('batting', 'matches', 'Matches Played', batting.matches)}
                  {customInputNumber('batting', 'innings', 'Innings Batted', batting.innings)}
                  {customInputNumber('batting', 'runs', 'Total Runs Scored', batting.runs)}
                  {customInputNumber('batting', 'dismissals', 'Dismissals (Out)', batting.dismissals)}
                  {customInputNumber('batting', 'ballsFaced', 'Balls Faced', batting.ballsFaced)}
                  
                  {/* Highest Score with Not Out Checkbox */}
                  <div className="flex flex-col gap-1 bento-field bg-slate-900 border border-slate-805 p-2.5 rounded-lg">
                    <label className="text-xs font-semibold text-slate-400">Highest Score</label>
                    <div className="flex items-center gap-1.5 mt-1">
                      <input
                        type="number"
                        min="0"
                        className="w-full text-center bg-slate-950 border border-slate-800 rounded-md py-1 px-1.5 text-sm font-semibold text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        value={batting.highestScore || 0}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          updateBattingField('highestScore', isNaN(val) ? 0 : Math.max(0, val));
                        }}
                      />
                      <label className="flex items-center gap-1 cursor-pointer pl-1 text-[10px] text-slate-300 font-bold select-none">
                        <input
                          type="checkbox"
                          className="rounded text-emerald-600 focus:ring-emerald-500 w-3 h-3 bg-slate-950 border-slate-800"
                          checked={batting.highestScoreNotOut}
                          onChange={(e) => updateBattingField('highestScoreNotOut', e.target.checked)}
                        />
                        NO*
                      </label>
                    </div>
                  </div>

                  {customInputNumber('batting', 'hundreds', '100s Scored', batting.hundreds)}
                  {customInputNumber('batting', 'fifties', '50s Scored', batting.fifties)}
                  {customInputNumber('batting', 'zeros', '0s (Ducks)', batting.zeros)}
                  {customInputNumber('batting', 'fours', 'Total Fours (4s)', batting.fours)}
                  {customInputNumber('batting', 'sixes', 'Total Sixes (6s)', batting.sixes)}
                  {customInputNumber('batting', 'singles', 'Single Runs', batting.singles)}
                </div>
              </div>
            )}

            {/* BOWLING TAB */}
            {editorTab === 'bowling' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2 mb-3">
                  <Swords className="w-4.5 h-4.5 text-sky-400" />
                  <h3 className="text-sm font-bold text-slate-205">Bowling Records ({format})</h3>
                </div>

                <div className="text-xs text-slate-400 bg-slate-950/40 p-3 rounded-lg border border-slate-805/40 mb-3 leading-relaxed">
                  ☄ Enter matches played and innings bowled manually. In Test matches, bowlers can deliver overs in both innings (up to 2 bowling innings).
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {customInputNumber('bowling', 'matches', 'Matches Played', bowling.matches)}
                  {customInputNumber('bowling', 'innings', 'Innings Bowled', bowling.innings)}
                  {customInputNumber('bowling', 'overs', 'Overs (e.g. 10.2)', bowling.overs, true)}
                  {customInputNumber('bowling', 'maidens', 'Maiden Overs', bowling.maidens)}
                  {customInputNumber('bowling', 'wickets', 'Wickets Taken', bowling.wickets)}
                  {customInputNumber('bowling', 'runsConceded', 'Runs Given', bowling.runsConceded)}
                  {customInputNumber('bowling', 'foursGiven', 'Fours Conceded', bowling.foursGiven)}
                  {customInputNumber('bowling', 'sixesGiven', 'Sixes Conceded', bowling.sixesGiven)}
                  {customInputNumber('bowling', 'wides', 'Wide Balls', bowling.wides)}
                  {customInputNumber('bowling', 'noBalls', 'No Balls', bowling.noBalls)}
                </div>
              </div>
            )}

            {/* FIELDING TAB */}
            {editorTab === 'fielding' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2 mb-3">
                  <Zap className="w-4.5 h-4.5 text-yellow-400" />
                  <h3 className="text-sm font-bold text-slate-205">Fielding Records ({format})</h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {customInputNumber('fielding', 'catchesTaken', 'Catches Taken', fielding.catchesTaken)}
                  {customInputNumber('fielding', 'catchesDropped', 'Catches Dropped', fielding.catchesDropped)}
                  {customInputNumber('fielding', 'runsSaved', 'Runs Saved', fielding.runsSaved)}
                  {customInputNumber('fielding', 'runsGiven', 'Runs Given (Error)', fielding.runsGiven)}
                  {customInputNumber('fielding', 'stumpingsTaken', 'Stumpings Made', fielding.stumpingsTaken)}
                  {customInputNumber('fielding', 'stumpingsMissed', 'Stumpings Missed', fielding.stumpingsMissed)}
                  {customInputNumber('fielding', 'runoutsTaken', 'Runouts Taken', fielding.runoutsTaken)}
                  {customInputNumber('fielding', 'runoutsMissed', 'Runouts Missed', fielding.runoutsMissed)}
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="bg-slate-950 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-805">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-800 rounded-lg text-sm font-semibold text-slate-300 bg-slate-900 hover:bg-slate-800 hover:text-white cursor-pointer active:scale-95 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex items-center gap-2 px-5 py-2 border border-transparent rounded-lg text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer active:scale-95 transition-all shadow-md"
            >
              <Save className="w-4 h-4" />
              Save Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
