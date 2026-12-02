// Live football data for Umacut designs.
// Uses football-data.org. Add your free key in Vercel as FOOTBALL_DATA_KEY (Settings -> Environment Variables).
const COMPS = ['PL', 'PD', 'SA', 'BL1', 'FL1', 'CL', 'ELC', 'DED', 'PPL', 'BSA', 'EC', 'WC'];
const day = d => d.toISOString().slice(0, 10);
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=900');
  const key = process.env.FOOTBALL_DATA_KEY;
  if (!key) return res.status(503).json({ error: 'nokey' });
  const q = req.query || {};
  const comp = COMPS.includes(String(q.comp)) ? String(q.comp) : 'PL';
  const type = String(q.type || 'fixtures');
  const api = p => fetch('https://api.football-data.org/v4/' + p, { headers: { 'X-Auth-Token': key } })
    .then(r => { if (!r.ok) throw new Error('upstream ' + r.status); return r.json(); });
  const nm = t => (t && (t.shortName || t.name)) || 'TBD';
  try {
    const now = new Date();
    if (type === 'table') {
      const d = await api('competitions/' + comp + '/standings');
      const st = (d.standings || []).find(s => s.type === 'TOTAL') || (d.standings || [])[0] || { table: [] };
      return res.json({ comp: d.competition && d.competition.name, rows: st.table.map(r => ({ pos: r.position, team: nm(r.team), pl: r.playedGames, w: r.won, d: r.draw, l: r.lost, gd: r.goalDifference, pts: r.points, form: r.form || '' })) });
    }
    if (type === 'scorers') {
      const d = await api('competitions/' + comp + '/scorers?limit=10');
      return res.json({ comp: d.competition && d.competition.name, rows: (d.scorers || []).map((s, i) => ({ n: i + 1, name: s.player.name, team: nm(s.team), goals: s.goals, assists: s.assists || 0 })) });
    }
    const past = type === 'results';
    const from = new Date(now.getTime() + (past ? -8 : 0) * 864e5), to = new Date(now.getTime() + (past ? 1 : 8) * 864e5);
    const d = await api('competitions/' + comp + '/matches?dateFrom=' + day(from) + '&dateTo=' + day(to) + (past ? '&status=FINISHED' : '&status=SCHEDULED,TIMED'));
    let ms = (d.matches || []).map(m => ({ h: nm(m.homeTeam), a: nm(m.awayTeam), hs: m.score && m.score.fullTime ? m.score.fullTime.home : null, as: m.score && m.score.fullTime ? m.score.fullTime.away : null, utc: m.utcDate, md: m.matchday, venue: m.venue || '' }));
    if (past) ms = ms.reverse();
    return res.json({ comp: d.competition && d.competition.name, matches: ms.slice(0, 12) });
  } catch (e) {
    return res.status(502).json({ error: String(e.message || e) });
  }
};
