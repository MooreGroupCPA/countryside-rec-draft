import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { playersByYear, YEARS } from "./players";
import "./styles.css";

const POSITIONS = ["PG", "SG", "SF", "PF", "C"];
const STAT_LABELS = { pts: "Points", ast: "Assists", reb: "Rebounds", stl: "Steals", blk: "Blocks" };
const STATS = Object.keys(STAT_LABELS);
const archivePlayers = YEARS.flatMap((year) => playersByYear[year].map((player) => ({ ...player, year })));

function eligiblePositions(player) {
  return player.detailPos.split("/").filter((position) => POSITIONS.includes(position));
}

function createGoals(players) {
  const specialists = [];
  STATS.forEach((stat) => specialists.push([...players].sort((a, b) => b[stat] - a[stat]).find((player) => !specialists.includes(player))));
  return Object.fromEntries(STATS.map((stat) => [stat, Math.floor(specialists.reduce((total, player) => total + player[stat], 0) * 0.9 * 10) / 10]));
}

function Icon({ name, size = 18 }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    shuffle: <><path d="M16 3h5v5" /><path d="m4 20 5.5-5.5" /><path d="M21 3l-6.5 6.5" /><path d="M16 16h5v5" /><path d="m15 15 6 6" /><path d="M4 4l5.5 5.5" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    trophy: <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" /><path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7h.01" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function App() {
  const [lineup, setLineup] = useState({});
  const [starterId, setStarterId] = useState(null);
  const [draftYear, setDraftYear] = useState(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("pts");
  const [position, setPosition] = useState("ALL");
  const [showHelp, setShowHelp] = useState(false);

  const selectedPlayers = Object.values(lineup);
  const draftComplete = selectedPlayers.length === 5;
  const waitingForPick = hasStarted && !draftComplete && draftYear !== null;
  const goals = useMemo(() => createGoals(archivePlayers), []);
  const totals = useMemo(() => selectedPlayers.reduce((sum, player) => {
    STATS.forEach((stat) => (sum[stat] += player[stat]));
    return sum;
  }, { pts: 0, ast: 0, reb: 0, stl: 0, blk: 0 }), [lineup]);
  const wins = draftComplete ? STATS.reduce((score, stat) => score + (totals[stat] >= goals[stat] ? 2 : totals[stat] >= goals[stat] * 0.75 ? 1 : 0), 0) : null;

  const visiblePlayers = useMemo(() => {
    if (!draftYear) return [];
    return playersByYear[draftYear]
      .map((player) => ({ ...player, year: draftYear }))
      .filter((player) => position === "ALL" || eligiblePositions(player).includes(position))
      .filter((player) => player.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b[sort] - a[sort]);
  }, [draftYear, position, search, sort]);

  function spinOpeningPlayer() {
    if (isSpinning || hasStarted) return;
    setIsSpinning(true);
    let ticks = 0;
    const timer = window.setInterval(() => {
      setDraftYear(YEARS[Math.floor(Math.random() * YEARS.length)]);
      ticks += 1;
      if (ticks > 14) {
        window.clearInterval(timer);
        const year = YEARS[Math.floor(Math.random() * YEARS.length)];
        const roster = playersByYear[year];
        const player = { ...roster[Math.floor(Math.random() * roster.length)], year };
        const eligible = eligiblePositions(player);
        const assignedPosition = eligible[Math.floor(Math.random() * eligible.length)];
        setLineup({ [assignedPosition]: player });
        setStarterId(player.id);
        setDraftYear(null);
        setHasStarted(true);
        setIsSpinning(false);
      }
    }, 85);
  }

  function spinDraftYear() {
    if (isSpinning || !hasStarted || waitingForPick || draftComplete) return;
    setIsSpinning(true);
    let ticks = 0;
    const timer = window.setInterval(() => {
      setDraftYear(YEARS[Math.floor(Math.random() * YEARS.length)]);
      ticks += 1;
      if (ticks > 14) {
        window.clearInterval(timer);
        setIsSpinning(false);
      }
    }, 85);
  }

  function addPlayer(player) {
    if (!waitingForPick || selectedPlayers.some((item) => item.name === player.name)) return;
    const openPosition = eligiblePositions(player).find((pos) => !lineup[pos]);
    if (!openPosition) return;
    setLineup({ ...lineup, [openPosition]: player });
    setDraftYear(null);
    setSearch("");
    setPosition("ALL");
  }

  function removePlayer(player) {
    if (player.id === starterId || draftComplete) return;
    const currentPosition = POSITIONS.find((pos) => lineup[pos]?.id === player.id);
    const next = { ...lineup };
    delete next[currentPosition];
    setLineup(next);
  }

  function movePlayer(player, nextPosition) {
    const currentPosition = POSITIONS.find((pos) => lineup[pos]?.id === player.id);
    if (!currentPosition || currentPosition === nextPosition || lineup[nextPosition] || draftComplete) return;
    const next = { ...lineup, [nextPosition]: player };
    delete next[currentPosition];
    setLineup(next);
  }

  function newGame() {
    setLineup({});
    setStarterId(null);
    setDraftYear(null);
    setHasStarted(false);
    setSearch("");
    setPosition("ALL");
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><span>CR</span></span><span className="brand-copy"><strong>Countryside</strong><small>Rec League</small></span></a>
      <div className="season-pill"><span /> Cross-Era Draft <b>2006-2017</b></div>
      <button className="icon-button" onClick={() => setShowHelp(!showHelp)} aria-label="How to play"><Icon name="info" /></button>
    </header>

    {showHelp && <div className="help-banner"><div><Icon name="trophy" /><strong>Draft five.</strong> Your first spin gives a random player. Every later spin gives a year, and you choose one player from that season.</div><button onClick={() => setShowHelp(false)}><Icon name="close" /></button></div>}

    <main>
      <section className="hero">
        <div className="hero-eyebrow">Countryside Cross-Era Draft</div>
        <h1>Spin the year.<br /><em>Make the pick.</em></h1>
        <p>One random starter. Four year spins. One final record.</p>
        <div className="year-machine">
          <div className="year-window">
            <span className="year-label">{!hasStarted ? "Opening player draw" : draftComplete ? "Draft complete" : waitingForPick ? "Choose from this year" : "Next pick"}</span>
            <strong className={isSpinning ? "spinning" : ""}>{draftYear || (draftComplete ? `${wins}-${10 - wins}` : "----")}</strong>
            <span className="spin-player">{draftComplete ? "Final Record" : !hasStarted ? "Random player + era" : waitingForPick ? `${draftYear} roster unlocked` : `Pick ${selectedPlayers.length + 1} of 5`}</span>
            <span className="year-era">{waitingForPick ? "Select one player below" : draftComplete ? "Roster graded" : "Ready to spin"}</span>
          </div>
          <button className="spin-button" onClick={hasStarted ? spinDraftYear : spinOpeningPlayer} disabled={isSpinning || waitingForPick || draftComplete}>
            <Icon name="shuffle" size={20} />{isSpinning ? "Spinning..." : !hasStarted ? "Spin Opening Player" : waitingForPick ? "Choose A Player Below" : draftComplete ? "Draft Complete" : "Spin Random Year"}
          </button>
        </div>
      </section>

      <section className="challenge-panel">
        <div className="challenge-heading">
          <div><span className="section-kicker">Current Draft</span><h2>{draftComplete ? `Final Record: ${wins}-${10 - wins}` : "Build Your Starting Five"}</h2></div>
          <div className="challenge-actions">{draftComplete && <button className="new-lineup-button" onClick={newGame}>New Game</button>}<div className={`status-chip ${wins === 10 ? "complete" : ""}`}><span>{selectedPlayers.length}</span>{selectedPlayers.length} of 5 selected</div></div>
        </div>

        <div className="goal-grid">{Object.entries(goals).map(([stat, goal]) => {
          const reached = totals[stat] >= goal;
          return <div className={`goal-card ${reached ? "reached" : ""}`} key={stat}><div className="goal-top"><span>{STAT_LABELS[stat]}</span>{reached && <Icon name="check" size={14} />}</div><div className="goal-values"><strong>{totals[stat].toFixed(1)}</strong><span>/ {goal}</span></div><div className="progress"><span style={{ width: `${Math.min(100, totals[stat] / goal * 100)}%` }} /></div></div>;
        })}</div>

        <div className="lineup">{POSITIONS.map((pos) => {
          const player = lineup[pos];
          return player ? <div className={`lineup-card filled ${player.id === starterId ? "starter-card" : ""}`} key={pos}>
            {player.id !== starterId && !draftComplete && <button onClick={() => removePlayer(player)} aria-label={`Remove ${player.name}`}><Icon name="close" size={14} /></button>}
            <div className="slot-label">{pos}{player.id === starterId ? " - RANDOM STARTER" : ""}</div><div className="avatar" style={{ "--avatar": player.color }}>{player.initials}</div><strong>{player.name}</strong><span>{player.year} <i /> {player.pts.toFixed(1)} PTS</span>
            <select className="position-select" value={pos} disabled={draftComplete} onChange={(event) => movePlayer(player, event.target.value)} aria-label={`Position for ${player.name}`}>{eligiblePositions(player).map((eligible) => <option key={eligible} value={eligible} disabled={Boolean(lineup[eligible] && eligible !== pos)}>{eligible}</option>)}</select>
          </div> : <div className="lineup-card" key={pos}><div className="empty-number">{pos}</div><span>Open position</span></div>;
        })}</div>

        {draftComplete && <div className="record-banner"><div className="record-score">{wins}-{10 - wins}</div><div><strong>{wins >= 9 ? "All-time team" : wins >= 7 ? "Championship contender" : wins >= 5 ? "Playoff caliber" : wins >= 3 ? "Rebuilding year" : "Back to the draft board"}</strong><span>Your record is based on how the roster performs against all five stat targets.</span></div></div>}
      </section>

      <section className="players-section">
        <div className="players-title"><div><span className="section-kicker">Season Roster</span><h2>{waitingForPick ? `Choose one player from ${draftYear}` : draftComplete ? "Draft complete" : "Spin for your next selection"}</h2><p>{waitingForPick ? `${visiblePlayers.length} eligible player-seasons shown` : "Each year spin unlocks one selection"}</p></div><div className="search-box"><Icon name="search" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search players..." /></div></div>
        <div className="filters"><div className="position-tabs">{["ALL", ...POSITIONS].map((pos) => <button className={position === pos ? "active" : ""} onClick={() => setPosition(pos)} key={pos}>{pos === "ALL" ? "All players" : pos}</button>)}</div><label>Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}>{STATS.map((stat) => <option key={stat} value={stat}>{STAT_LABELS[stat]}</option>)}</select></label></div>

        {!waitingForPick ? <div className="spin-prompt"><Icon name={draftComplete ? "trophy" : "shuffle"} size={26} /><strong>{draftComplete ? `Final Record: ${wins}-${10 - wins}` : !hasStarted ? "Spin your random starter" : "Spin a year for your next pick"}</strong><span>{draftComplete ? "Start a new game to draft again." : "The available season roster will appear here."}</span></div> :
        <div className="player-table"><div className="table-head"><span>Player</span><span>POS</span><span>PTS</span><span>AST</span><span>REB</span><span>STL</span><span>BLK</span><span /></div>
          {visiblePlayers.map((player, index) => {
            const used = selectedPlayers.some((item) => item.name === player.name);
            const hasOpenPosition = eligiblePositions(player).some((pos) => !lineup[pos]);
            return <article className={`player-row ${used ? "selected" : ""}`} key={player.id}><div className="player-identity"><span className="rank">{String(index + 1).padStart(2, "0")}</span><div className="avatar small" style={{ "--avatar": player.color }}>{player.initials}</div><div><strong>{player.name}</strong><small>{player.year} - {player.detailPos} - {player.dataSource}</small></div></div><span className="pos-badge" title={player.detailPos}>{player.pos}</span><b>{player.pts.toFixed(1)}</b><span>{player.ast.toFixed(1)}</span><span>{player.reb.toFixed(1)}</span><span>{player.stl.toFixed(1)}</span><span>{player.blk.toFixed(1)}</span><button className="add-button" disabled={used || !hasOpenPosition} onClick={() => addPlayer(player)}>{used ? <Icon name="check" size={16} /> : <Icon name="plus" size={16} />}{used ? "Used" : hasOpenPosition ? "Draft" : "No Slot"}</button></article>;
          })}
        </div>}
      </section>
    </main>
    <footer><span>Countryside Rec League Archive</span><span>Spin. Pick. Build your record.</span></footer>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
