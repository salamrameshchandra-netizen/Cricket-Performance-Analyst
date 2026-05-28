import React, { useState, useEffect } from 'react';
import { Player, MatchType } from './types';
import { initialPlayers } from './utils/mockPlayers';
import { exportPlayerPdfWithJsPdf } from './utils/pdfExporter';
import PlayerEditor from './components/PlayerEditor';
import BattingTab from './components/BattingTab';
import BowlingTab from './components/BowlingTab';
import FieldingTab from './components/FieldingTab';
import PerformanceCharts from './components/PerformanceCharts';
import ExportPortalDialog from './components/ExportPortalDialog';
import { 
  Plus, 
  Search, 
  User, 
  Edit2, 
  Trash2, 
  Download, 
  Camera, 
  Award, 
  Activity, 
  Dribbble, 
  Grid,
  TrendingUp,
  Filter,
  UserCheck,
  Sparkles
} from 'lucide-react';

export default function App() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');
  const [activeFormat, setActiveFormat] = useState<MatchType>('T20');
  const [activeSection, setActiveSection] = useState<'batting' | 'bowling' | 'fielding' | 'charts'>('batting');
  
  // Filtering and Searching
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [seasonFilter, setSeasonFilter] = useState<string>('All');

  // Load and sync seasons list
  const [seasons, setSeasons] = useState<string[]>(() => {
    const saved = localStorage.getItem('cricket_seasons');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return ['25-26', '24-25', '23-24', '22-23'];
  });

  // Dropdown States
  const [isSeasonDropdownOpen, setIsSeasonDropdownOpen] = useState(false);
  const [newSeasonInput, setNewSeasonInput] = useState('');

  // Keep seasons list synchronized with any custom player seasons
  useEffect(() => {
    const seasonsSet = new Set<string>(seasons);
    let changed = false;
    players.forEach(p => {
      if (p.season && p.season.trim() && !seasonsSet.has(p.season.trim())) {
        seasonsSet.add(p.season.trim());
        changed = true;
      }
    });
    if (changed) {
      setSeasons(Array.from(seasonsSet));
    }
  }, [players, seasons]);

  // Sync seasons list to local storage
  useEffect(() => {
    localStorage.setItem('cricket_seasons', JSON.stringify(seasons));
  }, [seasons]);

  const handleDeleteSeason = (seasonToDelete: string) => {
    const updatedSeasons = seasons.filter(s => s !== seasonToDelete);
    setSeasons(updatedSeasons);

    if (seasonFilter === seasonToDelete) {
      setSeasonFilter('All');
    }

    const fallbackSeason = updatedSeasons[0] || '25-26';
    setPlayers(prev => prev.map(p => {
      if (p.season === seasonToDelete) {
        return { ...p, season: fallbackSeason };
      }
      return p;
    }));
  };

  const handleAddSeason = (newSeason: string) => {
    const trimmed = newSeason.trim();
    if (!trimmed) return;
    if (!seasons.includes(trimmed)) {
      setSeasons(prev => [...prev, trimmed]);
    }
    setSeasonFilter(trimmed);
    setNewSeasonInput('');
  };

  // Modal Controllers
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // Confirmation Modal States
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Load from local storage or set initial mock data
  useEffect(() => {
    const saved = localStorage.getItem('cricket_performance_players');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPlayers(parsed);
          setSelectedPlayerId(parsed[0].id);
        } else {
          setPlayers(initialPlayers);
          setSelectedPlayerId(initialPlayers[0].id);
        }
      } catch (e) {
        setPlayers(initialPlayers);
        setSelectedPlayerId(initialPlayers[0].id);
      }
    } else {
      setPlayers(initialPlayers);
      setSelectedPlayerId(initialPlayers[0].id);
    }
  }, []);

  // Sync to local storage on changes
  useEffect(() => {
    localStorage.setItem('cricket_performance_players', JSON.stringify(players));
  }, [players]);

  const handleClearAllData = () => {
    setShowClearConfirm(true);
  };

  const confirmClearAllData = () => {
    setPlayers([]);
    setSelectedPlayerId('');
    localStorage.setItem('cricket_performance_players', '[]');
    setShowClearConfirm(false);
  };

  const selectedPlayer = players.find(p => p.id === selectedPlayerId) || players[0] || null;

  // Search/Filter players list
  const filteredPlayers = players.filter(p => {
    const nameMatch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      p.team.toLowerCase().includes(searchQuery.toLowerCase());
    const roleMatch = roleFilter === 'all' || p.role === roleFilter;
    
    // Season filter
    const playerSeason = (p.season || '25-26').trim().toLowerCase();
    const sfTrimmed = seasonFilter.trim().toLowerCase();
    const seasonMatch = seasonFilter === 'All' || sfTrimmed === '' || playerSeason.includes(sfTrimmed);
    
    return nameMatch && roleMatch && seasonMatch;
  });

  const handleAddPlayer = () => {
    setEditingPlayer(null); // Creator mode
    setIsEditorOpen(true);
  };

  const handleEditPlayer = () => {
    if (selectedPlayer) {
      setEditingPlayer(selectedPlayer);
      setIsEditorOpen(true);
    }
  };

  const handleDeletePlayer = () => {
    if (!selectedPlayer) return;
    setShowDeleteConfirm(true);
  };

  const confirmDeletePlayer = () => {
    if (!selectedPlayer) return;
    const nextPlayers = players.filter(p => p.id !== selectedPlayer.id);
    setPlayers(nextPlayers);
    if (nextPlayers.length > 0) {
      setSelectedPlayerId(nextPlayers[0].id);
    } else {
      setSelectedPlayerId('');
    }
    setShowDeleteConfirm(false);
  };

  const handleSavePlayer = (savedPlayer: Player) => {
    // If compiling editing existing
    const exists = players.some(p => p.id === savedPlayer.id);
    if (exists) {
      setPlayers(prev => prev.map(p => p.id === savedPlayer.id ? savedPlayer : p));
    } else {
      setPlayers(prev => [savedPlayer, ...prev]);
      setSelectedPlayerId(savedPlayer.id);
    }
  };

  const handleExportPdfReport = () => {
    if (selectedPlayer) {
      exportPlayerPdfWithJsPdf(selectedPlayer, activeFormat);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-slate-100 antialiased font-sans pb-10">
      {/* 1. APP TOP BAR HEADER */}
      <header className="bg-emerald-950 border-b border-emerald-900 text-white px-6 py-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-800 p-2.5 rounded-xl shadow-inner text-white">
              <Dribbble className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">Cricket Performance Analyst</h1>
              <p className="text-xs text-emerald-400 font-medium">Professional Player Statistics & Reporting Utility (Dark Mode)</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 bg-emerald-950/80 px-3.5 py-1.5 rounded-lg border border-emerald-800 text-xs font-semibold text-emerald-300">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Format Analyzer</span>
          </div>
        </div>
      </header>

      {/* 2. MAIN HUB CONTENT CONTAINER */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        
        {/* LEFT COLUMN: PLAYER SELECTION & SQUAD LIST */}
        <section className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-inner flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
          <div className="flex flex-col gap-2.5 border-b border-slate-800 pb-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" /> Squad Roster
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleClearAllData}
                  title="Remove all preloaded and custom player data from local state"
                  className="flex items-center gap-1 bg-red-950/40 border border-red-900 hover:bg-red-900/40 text-red-400 font-semibold text-[11px] py-1 px-2.5 rounded-md transition-all cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear Data
                </button>
                <button
                  onClick={handleAddPlayer}
                  className="flex items-center gap-1 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-[11px] py-1 px-2.5 rounded-md shadow-sm transition-all cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Add Player
                </button>
              </div>
            </div>
          </div>

          {/* Custom Dropdown Box for Season Filter */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-805 space-y-2.5 relative">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-emerald-400 font-sans font-extrabold uppercase tracking-wider block">Season Filter</span>
              <span className="text-[9px] text-slate-500 font-sans">Select or manage seasons</span>
            </div>
            
            <div className="relative">
              {/* Trigger Button */}
              <button
                type="button"
                onClick={() => setIsSeasonDropdownOpen(!isSeasonDropdownOpen)}
                className="w-full flex items-center justify-between bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-100 hover:border-slate-700 transition-all cursor-pointer"
                id="season_dropdown_trigger"
              >
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {seasonFilter === 'All' ? 'All Seasons' : `Season: ${seasonFilter}`}
                </span>
                <span className="text-slate-500 text-[10px] font-sans font-semibold">
                  {isSeasonDropdownOpen ? '▲ Close' : '▼ Open'}
                </span>
              </button>

              {/* Floating Panel */}
              {isSeasonDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setIsSeasonDropdownOpen(false)} 
                  />
                  
                  <div className="absolute left-0 right-0 mt-1.5 bg-slate-950 border border-slate-800 rounded-lg shadow-2xl p-2 z-20 max-h-72 overflow-y-auto space-y-2">
                    <div className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider px-2 py-1 border-b border-slate-900/60 flex items-center justify-between">
                      <span>Available Seasons</span>
                      <span>Actions</span>
                    </div>

                    <div className="space-y-1 max-h-40 overflow-y-auto pr-1 select-none">
                      {/* Option for 'All' */}
                      <div className="flex items-center justify-between rounded px-2 py-1.5 text-xs font-semibold hover:bg-slate-900/60 group transition-all">
                        <button
                          type="button"
                          onClick={() => {
                            setSeasonFilter('All');
                            setIsSeasonDropdownOpen(false);
                          }}
                          className={`flex-1 text-left cursor-pointer ${
                            seasonFilter === 'All' ? 'text-emerald-400 font-bold' : 'text-slate-300'
                          }`}
                        >
                          All Seasons
                        </button>
                        <span className="text-[9px] opacity-40 text-slate-500 group-hover:opacity-100 uppercase font-bold pr-1">Filter</span>
                      </div>

                      {/* Render seasons list */}
                      {seasons.map((s) => {
                        const isFiltered = seasonFilter === s;
                        return (
                          <div
                            key={s}
                            className="flex items-center justify-between rounded px-2 py-1.5 text-xs hover:bg-slate-900/60 transition-all group"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSeasonFilter(s);
                                setIsSeasonDropdownOpen(false);
                              }}
                              className={`flex-1 text-left cursor-pointer font-semibold ${
                                isFiltered ? 'text-emerald-400 font-bold' : 'text-slate-300'
                              }`}
                            >
                              {s}
                            </button>
                            <button
                              type="button"
                              title={`Delete season "${s}" and update player references`}
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete season "${s}"? Players assigned to this season will be moved to another active season.`)) {
                                  handleDeleteSeason(s);
                                }
                              }}
                              className="text-red-500 opacity-60 hover:opacity-100 hover:bg-red-950/40 p-1.5 rounded transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Quick Add Custom Season */}
                    <div className="pt-2 border-t border-slate-900 space-y-1.5">
                      <div className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider px-2 block">
                        Add Custom Season
                      </div>
                      <div className="flex items-center gap-1.5 px-1.5 pb-1">
                        <input
                          type="text"
                          value={newSeasonInput}
                          onChange={(e) => setNewSeasonInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddSeason(newSeasonInput);
                            }
                          }}
                          placeholder="e.g. 26-27"
                          maxLength={12}
                          className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddSeason(newSeasonInput)}
                          className="bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs p-1.5 rounded transition-all cursor-pointer"
                          title="Create and switch to new season"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Search Inputs */}
          <div className="space-y-2">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search players by name or club..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-sans"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Filter className="w-4 h-4" />
              </span>
              <select
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Playing Roles</option>
                <option value="Batsman">Batsmen</option>
                <option value="Bowler">Bowlers</option>
                <option value="All-Rounder">All-Rounders</option>
                <option value="Wicketkeeper">Wicketkeepers</option>
              </select>
            </div>
          </div>

          {/* Players List Grid */}
          <div className="flex-1 space-y-2 overflow-y-auto max-h-[50vh] pr-1">
            {filteredPlayers.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                No squad records match filters. Registered custom players will appear here.
              </div>
            ) : (
              filteredPlayers.map(p => {
                const isSelected = p.id === selectedPlayerId;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPlayerId(p.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected 
                        ? 'bg-emerald-950/40 border-emerald-800/80 shadow-md text-slate-100' 
                        : 'bg-slate-900/60 border-slate-800/60 text-slate-300 hover:bg-slate-850'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8.5 h-8.5 rounded-lg flex items-center justify-center font-bold text-xs ${
                        isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="text-xs font-bold font-sans text-slate-100 block leading-tight">{p.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium block mt-0.5">{p.team} — {p.role}</span>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1">
                      <span className="text-[9px] font-bold text-slate-300 bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded-sm">
                        {p.role}
                      </span>
                      <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 px-1.5 py-0.5 rounded-sm">
                        {p.season || '25-26'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: DETAILED STATS WORKSPACE & GRAPHS */}
        <section className="lg:col-span-8 flex flex-col gap-5">
          {(!selectedPlayer) ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center shadow-lg">
              <User className="w-12 h-12 mx-auto text-slate-600 mb-3" />
              <h3 className="text-base font-bold text-slate-200">No Selected Player Profile</h3>
              <p className="text-slate-400 text-xs mt-1.5 max-w-sm mx-auto">
                Select a player from the squad list or click &quot;Add Player&quot; above to register manually and analyze batting, bowling and fielding metrics.
              </p>
            </div>
          ) : (
            <>
              {/* TARGET REVIEWS EXPORT CAPTURE CELL */}
              <div id="report-print-container" className="bg-[#111625] border border-slate-800 rounded-2xl p-6 shadow-xl gap-5 flex flex-col text-slate-100">
                
                {/* 1. Player Profile Top Header Banner */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-emerald-800 text-white font-extrabold rounded-2xl flex items-center justify-center text-xl shadow-md">
                      {selectedPlayer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-slate-100 tracking-tight">{selectedPlayer.name}</h2>
                      <div className="flex flex-wrap items-center gap-2.5 mt-1 text-xs">
                        <span className="font-semibold text-slate-400">Club/Team: <strong className="text-slate-200">{selectedPlayer.team}</strong></span>
                        <div className="w-1 h-1 rounded-full bg-slate-800" />
                        <span className="font-semibold text-slate-400">Playing Role: <strong className="text-slate-200">{selectedPlayer.role}</strong></span>
                        <div className="w-1 h-1 rounded-full bg-slate-800" />
                        <span className="font-semibold text-emerald-400">Season: <strong className="text-emerald-300">{selectedPlayer.season || '25-26'}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Operational Settings buttons, layout actions */}
                  <div data-html2canvas-ignore="true" className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleEditPlayer}
                      title="Edit statistics manually"
                      className="flex items-center gap-1 bg-slate-800 border border-slate-700 hover:bg-slate-700 hover:text-white text-slate-200 font-bold text-xs py-1.5 px-3 rounded-lg shadow-sm transition-all cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit Stats
                    </button>
                    <button
                      onClick={handleDeletePlayer}
                      title="Remove player profile"
                      className="p-1.5 border border-rose-900/50 bg-rose-950/20 hover:bg-rose-900 text-rose-400 rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 2. Format & Section selector controls */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5 pt-1">
                  
                  {/* Match Format selector drops */}
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-slate-450 uppercase tracking-widest font-mono">Format:</span>
                    <select
                      value={activeFormat}
                      onChange={(e) => setActiveFormat(e.target.value as MatchType)}
                      className="bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold px-3 py-1.5 text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                    >
                      <option value="T20">T20</option>
                      <option value="ODI">ODI</option>
                      <option value="Test">Test match</option>
                    </select>
                  </div>

                  {/* Exporter triggers */}
                  <div data-html2canvas-ignore="true" className="flex items-center gap-2 self-end md:self-auto">
                    <button
                      onClick={() => setIsExportOpen(true)}
                      title="Extract comprehensive PDF report, CSV stats, or copy data to clipboard"
                      className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white font-extrabold text-xs py-1.5 px-3 rounded-xl shadow-md transition-all cursor-pointer uppercase tracking-wider"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                      Extract Performance Report
                    </button>
                  </div>
                </div>

                {/* 3. Section analyzer sub-tabs (Batting, Bowling, Fielding, Charts) */}
                <div className="border-b border-slate-800 flex -mx-6 px-6 pt-1">
                  <div className="flex items-center gap-1.5 overflow-x-auto scroller-none">
                    <button
                      onClick={() => setActiveSection('batting')}
                      className={`px-5 py-2.5 text-xs uppercase tracking-wider font-extrabold relative transition-all cursor-pointer whitespace-nowrap ${
                        activeSection === 'batting' 
                          ? 'text-emerald-400 font-black' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Batting Analysis
                      {activeSection === 'batting' && (
                        <div className="absolute inset-x-3 bottom-0 h-1 rounded-t-sm bg-emerald-500" />
                      )}
                    </button>

                    <button
                      onClick={() => setActiveSection('bowling')}
                      className={`px-5 py-2.5 text-xs uppercase tracking-wider font-extrabold relative transition-all cursor-pointer whitespace-nowrap ${
                        activeSection === 'bowling' 
                          ? 'text-emerald-400 font-black' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Bowling Analysis
                      {activeSection === 'bowling' && (
                        <div className="absolute inset-x-3 bottom-0 h-1 rounded-t-sm bg-emerald-500" />
                      )}
                    </button>

                    <button
                      onClick={() => setActiveSection('fielding')}
                      className={`px-5 py-2.5 text-xs uppercase tracking-wider font-extrabold relative transition-all cursor-pointer whitespace-nowrap ${
                        activeSection === 'fielding' 
                          ? 'text-emerald-400 font-black' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Fielding Analysis
                      {activeSection === 'fielding' && (
                        <div className="absolute inset-x-3 bottom-0 h-1 rounded-t-sm bg-emerald-500" />
                      )}
                    </button>

                    <button
                      onClick={() => setActiveSection('charts')}
                      className={`px-5 py-2.5 text-xs uppercase tracking-wider font-extrabold relative transition-all cursor-pointer whitespace-nowrap ${
                        activeSection === 'charts' 
                          ? 'text-emerald-400 font-black' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Performance Charts
                      {activeSection === 'charts' && (
                        <div className="absolute inset-x-3 bottom-0 h-1 rounded-t-sm bg-emerald-500" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Tab content area */}
                <div className="pt-3">
                  {activeSection === 'batting' && (
                    <BattingTab player={selectedPlayer} format={activeFormat} />
                  )}
                  {activeSection === 'bowling' && (
                    <BowlingTab player={selectedPlayer} format={activeFormat} />
                  )}
                  {activeSection === 'fielding' && (
                    <FieldingTab player={selectedPlayer} format={activeFormat} />
                  )}
                  {activeSection === 'charts' && (
                    <PerformanceCharts player={selectedPlayer} activeFormat={activeFormat} />
                  )}
                </div>

              </div>
            </>
          )}
        </section>

      </main>

      {/* 3. POPUP MODAL DRAWER editor FOR ADDING/EDITING */}
      <PlayerEditor
        player={editingPlayer}
        isOpen={isEditorOpen}
        activeFormat={activeFormat}
        onClose={() => setIsEditorOpen(false)}
        onSave={handleSavePlayer}
      />

      {/* CLEAR DATA CONFIRMATION MODAL */}
      {showClearConfirm && (
        <div id="clear-confirm-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-fade-in">
          <div id="clear-confirm-container" className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <h3 id="clear-confirm-heading" className="text-base font-bold text-slate-100 flex items-center gap-2">
              ⚠️ Clear All Data
            </h3>
            <p id="clear-confirm-text" className="text-xs text-slate-400 mt-2 leading-relaxed">
              Are you sure you want to remove ALL pre-loaded and manually entered player statistics from this session? This action cannot be undone.
            </p>
            <div id="clear-confirm-actions" className="flex items-center justify-end gap-2.5 mt-5">
              <button
                id="clear-confirm-cancel-btn"
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="clear-confirm-action-btn"
                onClick={confirmClearAllData}
                className="px-4 py-2 bg-red-750 hover:bg-red-650 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE PLAYER PROFILE CONFIRMATION MODAL */}
      {showDeleteConfirm && selectedPlayer && (
        <div id="delete-confirm-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-fade-in">
          <div id="delete-confirm-container" className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <h3 id="delete-confirm-heading" className="text-base font-bold text-slate-100 flex items-center gap-2">
              ⚠️ Delete Player Profile
            </h3>
            <p id="delete-confirm-text" className="text-xs text-slate-400 mt-2 leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-slate-200">{selectedPlayer.name}</strong>&rsquo;s data? This action is permanent and cannot be reversed.
            </p>
            <div id="delete-confirm-actions" className="flex items-center justify-end gap-2.5 mt-5">
              <button
                id="delete-confirm-cancel-btn"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="delete-confirm-action-btn"
                onClick={confirmDeletePlayer}
                className="px-4 py-2 bg-red-750 hover:bg-red-650 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Delete Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXPORT PORTAL DIALOG */}
      {isExportOpen && selectedPlayer && (
        <ExportPortalDialog 
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          player={selectedPlayer}
          activeFormat={activeFormat}
        />
      )}
    </div>
  );
}
