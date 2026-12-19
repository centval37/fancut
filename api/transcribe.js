// Reads the words someone says in a short clip, with the time of each word.
// The phone sends a small sound file (WAV, 16 kHz mono, up to about 60 s).
// This passes it to Groq's free Whisper speech reader using the GROQ_API_KEY
// that is saved in Vercel, so the key never reaches the phone.
const { over, ipOf } = require('./_limit');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  // the iPhone and Android apps call this from their own built-in pages
  const origin = req.headers.origin || '';
  if (/^(capacitor|ionic):\/\/localhost$|^https?:\/\/localhost$/.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  const send = (code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); };
  const key = process.env.GROQ_API_KEY;
  // GET ?check=1 only says whether the key works (it never shows the key)
  if (req.method === 'GET' && /check=1/.test(req.url || '')) {
    if (!key) return send(200, { key: 'missing' });
    try {
      const r = await fetch('https://api.groq.com/openai/v1/models', { headers: { Authorization: 'Bearer ' + key } });
      return send(200, { key: r.ok ? 'works' : 'rejected', status: r.status });
    } catch (e) { return send(200, { key: 'unreachable' }); }
  }
  if (req.method !== 'POST') return send(405, { error: 'post_only' });
  if (!key) return send(503, { error: 'no_key' });
  // at most 240 pieces of sound an hour from one internet address (about 2 hours of speech),
  // so nobody can use Umacut's Groq key for their own work and leave real users without captions
  if (await over('captions:' + ipOf(req), 240, 60)) return send(429, { error: 'limit' });
  try {
    // collect the uploaded sound (Vercel allows up to 4.5 MB)
    const chunks = []; let size = 0;
    for await (const c of req) { size += c.length; if (size > 4.4e6) return send(413, { error: 'too_big' }); chunks.push(c); }
    const audio = Buffer.concat(chunks);
    if (audio.length < 1000) return send(400, { error: 'no_audio' });
    const form = new FormData();
    form.append('file', new Blob([audio], { type: 'audio/wav' }), 'speech.wav');
    form.append('model', 'whisper-large-v3-turbo');
    form.append('response_format', 'verbose_json');
    form.append('timestamp_granularities[]', 'word');
    form.append('temperature', '0');
    const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: form,
    });
    if (r.status === 429) return send(429, { error: 'busy' });
    if (!r.ok) return send(502, { error: 'upstream', status: r.status });
    const j = await r.json();
    const words = (j.words || []).map(w => ({ w: String(w.word || '').trim(), s: +w.start || 0, e: +w.end || 0 })).filter(w => w.w);
    return send(200, { text: j.text || '', words, language: j.language || '' });
  } catch (e) {
    return send(500, { error: 'failed' });
  }
};
