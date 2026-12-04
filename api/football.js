// Real football data for Umacut designs, from TheSportsDB (free key works; set THESPORTSDB_KEY in Vercel for a paid key).
// Answers are cached at the edge for 5 minutes, so many users share one request.
const LEAGUES = { PL: 4328, PD: 4335, SA: 4332, BL1: 4331, FL1: 4334, CL: 4480, ELC: 4329, DED: 4337, PPL: 4344 };
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=900');
  const key = process.env.THESPORTSDB_KEY || '123';
  const q = req.query || {};
  const comp = LEAGUES[String(q.comp)] ? String(q.comp) : 'PL', id = LEAGUES[comp];
  const type = String(q.type || 'fixtures');
  const api = p => fetch('https://www.thesportsdb.com/api/v1/json/' + key + '/' + p).then(r => { if (!r.ok) throw new Error('upstream ' + r.status); return r.json(); });
  const num = v => (v === null || v === undefined || v === '') ? null : Number(v);
  const utc = e => e.strTimestamp ? (e.strTimestamp.endsWith('Z') || /[+-]\d\d:?\d\d$/.test(e.strTimestamp) ? e.strTimestamp : e.strTimestamp + 'Z') : (e.dateEvent ? e.dateEvent + 'T' + (e.strTime || '00:00:00') + 'Z' : null);
  try {
    if (type === 'table') {
      const d = await api('lookuptable.php?l=' + id);
      const rows = (d.table || []).map(r => ({ pos: num(r.intRank), team: r.strTeam, pl: num(r.intPlayed), w: num(r.intWin), d: num(r.intDraw), l: num(r.intLoss), gd: num(r.intGoalDifference), pts: num(r.intPoints), form: r.strForm || '', badge: r.strBadge || '' }));
      return res.json({ rows });
    }
    if (type === 'scorers') return res.status(200).json({ error: 'unsupported' });
    const past = type === 'results';
    const d = await api((past ? 'eventspastleague.php?id=' : 'eventsnextleague.php?id=') + id);
    let ms = (d.events || []).map(e => ({ h: e.strHomeTeam, a: e.strAwayTeam, hs: num(e.intHomeScore), as: num(e.intAwayScore), utc: utc(e), md: num(e.intRound), venue: e.strVenue || '' }));
    if (past) ms.sort((x, y) => String(y.utc).localeCompare(String(x.utc))); else ms.sort((x, y) => String(x.utc).localeCompare(String(y.utc)));
    return res.json({ matches: ms.slice(0, 12) });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: String(e.message || e) });
  }
};
