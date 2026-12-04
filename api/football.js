// Real football data for Umacut designs.
// Best: football-data.org (full tables, fixtures, results, top scorers for the big leagues). Add a free key in Vercel as FOOTBALL_DATA_KEY.
// Without that key it falls back to TheSportsDB's free key (THESPORTSDB_KEY in Vercel for a paid one), which only gives the top 5 of a table.
// Answers are cached at the edge for 5 minutes, so many users share one request.
const TSDB = { PL: 4328, PD: 4335, SA: 4332, BL1: 4331, FL1: 4334, CL: 4480, ELC: 4329, DED: 4337, PPL: 4344 };
const day = d => d.toISOString().slice(0, 10);
const num = v => (v === null || v === undefined || v === '') ? null : Number(v);
async function fromFootballData(key, comp, type) {
  const api = p => fetch('https://api.football-data.org/v4/' + p, { headers: { 'X-Auth-Token': key } }).then(r => { if (!r.ok) throw new Error('upstream ' + r.status); return r.json(); });
  const nm = t => (t && (t.shortName || t.name)) || 'TBD';
  if (type === 'table') {
    const d = await api('competitions/' + comp + '/standings');
    const st = (d.standings || []).find(s => s.type === 'TOTAL') || (d.standings || [])[0] || { table: [] };
    return { rows: st.table.map(r => ({ pos: r.position, team: nm(r.team), pl: r.playedGames, w: r.won, d: r.draw, l: r.lost, gd: r.goalDifference, pts: r.points, form: r.form || '' })) };
  }
  if (type === 'scorers') {
    const d = await api('competitions/' + comp + '/scorers?limit=10');
    return { rows: (d.scorers || []).map((s, i) => ({ n: i + 1, name: s.player.name, team: nm(s.team), goals: s.goals, assists: s.assists || 0 })) };
  }
  const now = new Date(), past = type === 'results';
  const from = new Date(now.getTime() + (past ? -10 : 0) * 864e5), to = new Date(now.getTime() + (past ? 1 : 10) * 864e5);
  const d = await api('competitions/' + comp + '/matches?dateFrom=' + day(from) + '&dateTo=' + day(to) + (past ? '&status=FINISHED' : '&status=SCHEDULED,TIMED'));
  let ms = (d.matches || []).map(m => ({ h: nm(m.homeTeam), a: nm(m.awayTeam), hs: m.score && m.score.fullTime ? m.score.fullTime.home : null, as: m.score && m.score.fullTime ? m.score.fullTime.away : null, utc: m.utcDate, md: m.matchday, venue: m.venue || '' }));
  if (past) ms = ms.reverse();
  return { matches: ms.slice(0, 12) };
}
async function fromSportsDb(key, comp, type) {
  const id = TSDB[comp] || TSDB.PL;
  const api = p => fetch('https://www.thesportsdb.com/api/v1/json/' + key + '/' + p).then(r => { if (!r.ok) throw new Error('upstream ' + r.status); return r.json(); });
  const utc = e => e.strTimestamp ? (/Z$|[+-]\d\d:?\d\d$/.test(e.strTimestamp) ? e.strTimestamp : e.strTimestamp + 'Z') : (e.dateEvent ? e.dateEvent + 'T' + (e.strTime || '00:00:00') + 'Z' : null);
  if (type === 'table') {
    const d = await api('lookuptable.php?l=' + id);
    return { rows: (d.table || []).map(r => ({ pos: num(r.intRank), team: r.strTeam, pl: num(r.intPlayed), w: num(r.intWin), d: num(r.intDraw), l: num(r.intLoss), gd: num(r.intGoalDifference), pts: num(r.intPoints), form: r.strForm || '' })), partial: true };
  }
  if (type === 'scorers') return { error: 'unsupported' };
  const past = type === 'results';
  const d = await api((past ? 'eventspastleague.php?id=' : 'eventsnextleague.php?id=') + id);
  const ms = (d.events || []).map(e => ({ h: e.strHomeTeam, a: e.strAwayTeam, hs: num(e.intHomeScore), as: num(e.intAwayScore), utc: utc(e), md: num(e.intRound), venue: e.strVenue || '' }));
  ms.sort((x, y) => past ? String(y.utc).localeCompare(String(x.utc)) : String(x.utc).localeCompare(String(y.utc)));
  return { matches: ms.slice(0, 12) };
}
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=900');
  const q = req.query || {};
  const comp = TSDB[String(q.comp)] ? String(q.comp) : 'PL';
  const type = String(q.type || 'fixtures');
  try {
    const fd = process.env.FOOTBALL_DATA_KEY;
    if (fd) { try { return res.json(await fromFootballData(fd, comp, type)); } catch (e) { /* fall through to the free source */ } }
    return res.json(await fromSportsDb(process.env.THESPORTSDB_KEY || '123', comp, type));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: String(e.message || e) });
  }
};
