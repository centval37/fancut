// Live football data for Umacut designs.
// Uses football-data.org. Add your free key in Vercel as FOOTBALL_DATA_KEY (Settings -> Environment Variables).
// The free plan allows 10 calls a minute, so every answer is cached by Vercel for a while.
const COMPS = ['PL', 'PD', 'SA', 'BL1', 'FL1', 'CL', 'ELC', 'DED', 'PPL', 'BSA', 'EC', 'WC'];
const TOP = ['PL', 'PD', 'SA', 'BL1', 'FL1', 'CL'];
const day = d => d.toISOString().slice(0, 10);
const nm = t => (t && (t.shortName || t.name)) || 'TBD';
const STATUS = { IN_PLAY: 'LIVE', PAUSED: 'HT', FINISHED: 'FT', AWARDED: 'FT', SCHEDULED: 'NS', TIMED: 'NS', POSTPONED: 'PST', SUSPENDED: 'SUS', CANCELLED: 'CAN' };
const POS = p => { p = String(p || '').toLowerCase(); if (/keep/.test(p)) return 'gk'; if (/back|def/.test(p)) return 'def'; if (/mid/.test(p)) return 'mid'; if (/off|wing|forw|strik|att/.test(p)) return 'fwd'; return 'mid'; };
function match(m) {
  const ft = (m.score && m.score.fullTime) || {}, ht = (m.score && m.score.halfTime) || {};
  return { id: m.id, comp: m.competition ? m.competition.code : '', compName: m.competition ? m.competition.name : '', h: nm(m.homeTeam), a: nm(m.awayTeam), hid: m.homeTeam && m.homeTeam.id, aid: m.awayTeam && m.awayTeam.id,
    hs: ft.home, as: ft.away, hhs: ht.home, has: ht.away, st: STATUS[m.status] || m.status, min: m.minute || null, utc: m.utcDate, md: m.matchday, stage: m.stage, venue: m.venue || '',
    win: m.score ? m.score.winner : null };
}
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const key = process.env.FOOTBALL_DATA_KEY;
  if (!key) return res.status(503).json({ error: 'nokey' });
  const q = req.query || {};
  const comp = COMPS.includes(String(q.comp)) ? String(q.comp) : 'PL';
  const type = String(q.type || 'fixtures');
  const cache = s => res.setHeader('Cache-Control', 's-maxage=' + s + ', stale-while-revalidate=' + s * 3);
  const api = p => fetch('https://api.football-data.org/v4/' + p, { headers: { 'X-Auth-Token': key } })
    .then(r => { if (r.status === 429) throw new Error('busy'); if (!r.ok) throw new Error('upstream ' + r.status); return r.json(); });
  const now = new Date(), off = n => day(new Date(now.getTime() + n * 864e5));
  try {
    if (type === 'table') {
      cache(600);
      const d = await api('competitions/' + comp + '/standings');
      const pick = k => { const st = (d.standings || []).find(s => s.type === k) || (k === 'TOTAL' ? (d.standings || [])[0] : null); return st ? st.table.map(r => ({ pos: r.position, id: r.team.id, team: nm(r.team), pl: r.playedGames, w: r.won, d: r.draw, l: r.lost, gf: r.goalsFor, ga: r.goalsAgainst, gd: r.goalDifference, pts: r.points, form: r.form || '' })) : []; };
      return res.json({ comp: d.competition && d.competition.name, md: d.season && d.season.currentMatchday, rows: pick('TOTAL'), home: pick('HOME'), away: pick('AWAY') });
    }
    if (type === 'leaders') {
      cache(900);
      const list = String(q.comps || TOP.join(',')).split(',').filter(c => COMPS.includes(c)).slice(0, 6);
      const out = await Promise.all(list.map(c => api('competitions/' + c + '/standings').then(d => {
        const st = (d.standings || []).find(s => s.type === 'TOTAL') || (d.standings || [])[0] || { table: [] };
        return { code: c, comp: d.competition && d.competition.name, md: d.season && d.season.currentMatchday, rows: st.table.slice(0, 6).map(r => ({ pos: r.position, team: nm(r.team), pl: r.playedGames, gd: r.goalDifference, pts: r.points })) };
      }).catch(() => ({ code: c, rows: [], failed: true }))));
      return res.json({ leagues: out });
    }
    if (type === 'scorers') {
      cache(900);
      const d = await api('competitions/' + comp + '/scorers?limit=' + Math.min(30, +q.limit || 15));
      return res.json({ comp: d.competition && d.competition.name, rows: (d.scorers || []).map((s, i) => ({ n: i + 1, name: s.player.name, team: nm(s.team), goals: s.goals || 0, assists: s.assists || 0, pens: s.penalties || 0, played: s.playedMatches || 0 })) });
    }
    if (type === 'teams') {
      cache(3600);
      const d = await api('competitions/' + comp + '/teams');
      return res.json({ comp: d.competition && d.competition.name, teams: (d.teams || []).map(t => ({ id: t.id, name: nm(t) })).sort((a, b) => a.name.localeCompare(b.name)) });
    }
    if (type === 'team') {
      cache(900);
      const id = parseInt(q.id, 10); if (!id) return res.status(400).json({ error: 'noteam' });
      const [t, ms] = await Promise.all([api('teams/' + id), api('teams/' + id + '/matches?dateFrom=' + off(-90) + '&dateTo=' + off(40))]);
      const all = (ms.matches || []).map(match), done = all.filter(m => m.st === 'FT').sort((a, b) => b.utc.localeCompare(a.utc)), next = all.filter(m => m.st === 'NS').sort((a, b) => a.utc.localeCompare(b.utc));
      const res1 = m => { const home = m.hid === id, f = home ? m.hs : m.as, a = home ? m.as : m.hs; return f > a ? 'W' : f < a ? 'L' : 'D'; };
      return res.json({ id, name: nm(t), venue: t.venue || '', coach: t.coach && t.coach.name || '', founded: t.founded || '',
        squad: (t.squad || []).map(p => ({ name: p.name, pos: POS(p.position), num: p.shirtNumber || '' })),
        form: done.slice(0, 10).map(res1).join(''), last: done.slice(0, 10), next: next.slice(0, 5) });
    }
    if (type === 'h2h') {
      cache(1800);
      const id = parseInt(q.id, 10); if (!id) return res.status(400).json({ error: 'nomatch' });
      const d = await api('matches/' + id + '/head2head?limit=10');
      const ag = d.aggregates || {};
      return res.json({ total: ag.numberOfMatches || 0, goals: ag.totalGoals || 0, home: ag.homeTeam || {}, away: ag.awayTeam || {}, matches: (d.matches || []).map(match).filter(m => m.st === 'FT') });
    }
    if (type === 'bracket') {
      cache(1800);
      const d = await api('competitions/' + comp + '/matches');
      const ko = (d.matches || []).map(match).filter(m => m.stage && !/GROUP|LEAGUE|REGULAR/.test(m.stage));
      const ORDER = ['PLAYOFFS', 'LAST_32', 'LAST_16', 'QUARTER_FINALS', 'SEMI_FINALS', 'FINAL'];
      const stages = ORDER.filter(s => ko.some(m => m.stage === s));
      return res.json({ comp: d.competition && d.competition.name, stages: stages.map(s => ({ stage: s, matches: ko.filter(m => m.stage === s) })) });
    }
    if (type === 'scores') {
      cache(60);
      const span = { yesterday: [-1, -1], today: [0, 0], tomorrow: [1, 1], week: [-3, 3] }[String(q.when)] || [-1, 1];
      const list = q.comp === 'TOP' ? TOP.join(',') : comp;
      const d = await api('matches?competitions=' + list + '&dateFrom=' + off(span[0]) + '&dateTo=' + off(span[1] + 1));
      const rank = m => (m.st === 'LIVE' || m.st === 'HT') ? 0 : m.st === 'FT' ? 1 : 2;
      const ms = (d.matches || []).map(match).filter(m => { const dd = m.utc.slice(0, 10); return dd >= off(span[0]) && dd <= off(span[1]); })
        .sort((a, b) => rank(a) - rank(b) || (rank(a) === 1 ? b.utc.localeCompare(a.utc) : a.utc.localeCompare(b.utc)));
      return res.json({ matches: ms.slice(0, 40) });
    }
    cache(300);
    const past = type === 'results';
    const d = await api('competitions/' + comp + '/matches?dateFrom=' + off(past ? -8 : 0) + '&dateTo=' + off(past ? 1 : 8) + (past ? '&status=FINISHED' : '&status=SCHEDULED,TIMED'));
    let ms = (d.matches || []).map(match);
    if (past) ms = ms.reverse();
    return res.json({ comp: d.competition && d.competition.name, matches: ms.slice(0, 12) });
  } catch (e) {
    return res.status(502).json({ error: String(e.message || e) });
  }
};
