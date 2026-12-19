// Public USD macro calendar — previous / forecast / actual only, never invented.
const FF_URLS = [
  'https://nfs.faireconomy.media/ff_calendar_thisweek.json',
  'https://nfs.faireconomy.media/ff_calendar_nextweek.json'
];
const SMT_URL =
  'https://showmytrades.com/api/public/calendar/v1?currency=USD&impact=high,medium&days=30';
const TIMEOUT_MS = 8000;
const CACHE_MS = 30 * 60 * 1000;
let MEM = { at: 0, body: null };

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      }
    );
  });
}

async function getJson(url) {
  const res = await withTimeout(
    fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'LimeportMacro/1.0'
      }
    }),
    TIMEOUT_MS
  );
  if (!res.ok) throw new Error('http ' + res.status);
  return res.json();
}

function clean(v) {
  if (v == null) return null;
  const s = String(v).trim();
  return s ? s : null;
}

function kstParts(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  const o = {};
  fmt.formatToParts(d).forEach((p) => {
    if (p.type !== 'literal') o[p.type] = p.value;
  });
  return {
    dateUtc: d.toISOString(),
    dateKst: o.year + '-' + o.month + '-' + o.day,
    timeKst: o.hour + ':' + o.minute
  };
}

function seriesOf(title) {
  const t = String(title || '').toLowerCase();
  if (/\byoy\b|y\/y|year/.test(t)) return 'yoy';
  if (/\bmom\b|m\/m|month/.test(t)) return 'mom';
  if (/\bqoq\b|q\/q|annualized|quarter/.test(t)) return 'qoq';
  return '';
}

function classify(title) {
  const t = String(title || '').toLowerCase();
  if (/fomc member|speaks|minutes|beige/.test(t)) return null;
  if (/core pce|core personal consumption/.test(t)) return 'core-pce';
  if (/\bpce\b|personal consumption expenditure|personal consumption expenditures/.test(t))
    return 'pce';
  if (/core cpi|cpi ex food|consumer price index ex food/.test(t)) return 'core-cpi';
  if (/\bcpi\b|consumer price index/.test(t)) return 'cpi';
  if (/non[- ]?farm|nonfarm payroll|payrolls/.test(t)) return 'nfp';
  if (/unemployment rate/.test(t)) return 'unemployment';
  if (/federal funds|fomc rate|fomc statement|interest rate decision/.test(t)) return 'fomc';
  if (/\bfomc\b/.test(t) && !/minutes|member/.test(t)) return 'fomc';
  if (/gdp price|gross domestic product price/.test(t)) return null;
  if (/\bgdp\b|gross domestic product/.test(t)) return 'gdp';
  if (/core retail|retail sales ex|retail control/.test(t)) return null;
  if (/retail sales/.test(t) && !/control|ex autos|yoy|y\/y/.test(t)) return 'retail';
  if (/core ppi|ppi ex food|producer price index ex food/.test(t)) return 'core-ppi';
  if (/\bppi\b|producer price index/.test(t)) return 'ppi';
  return null;
}

function labelOf(category, series) {
  const names = {
    pce: 'PCE',
    'core-pce': 'Core PCE',
    cpi: 'CPI',
    'core-cpi': 'Core CPI',
    gdp: 'GDP',
    nfp: 'NFP',
    unemployment: 'Unemployment Rate',
    fomc: 'FOMC',
    retail: 'Retail Sales',
    ppi: 'PPI',
    'core-ppi': 'Core PPI'
  };
  const base = names[category] || category;
  return series ? base + ' ' + series.toUpperCase() : base;
}

function normalize(raw, source) {
  const title = raw.title || raw.name || '';
  const category = classify(title);
  if (!category) return null;
  const previous = clean(raw.previous);
  const forecast = clean(raw.forecast);
  const actual = clean(raw.actual);
  if (previous == null && forecast == null && actual == null) return null;
  const when = kstParts(raw.date || raw.time);
  if (!when) return null;
  const series = seriesOf(title);
  return {
    id: raw.id || source + ':' + category + ':' + when.dateUtc + ':' + title,
    source,
    title: labelOf(category, series),
    rawTitle: title,
    category,
    series,
    impact: String(raw.impact || '').toLowerCase(),
    dateUtc: when.dateUtc,
    dateKst: when.dateKst,
    timeKst: when.timeKst,
    previous,
    forecast,
    actual
  };
}

function score(ev) {
  return (ev.forecast ? 4 : 0) + (ev.previous ? 2 : 0) + (ev.actual ? 1 : 0);
}

function merge(lists) {
  const map = new Map();
  lists.forEach((list) => {
    (list || []).forEach((ev) => {
      const key = ev.dateKst + '|' + ev.category + '|' + (ev.series || '');
      const prev = map.get(key);
      if (!prev || score(ev) > score(prev)) map.set(key, ev);
    });
  });
  return Array.from(map.values()).sort((a, b) => (a.dateUtc < b.dateUtc ? -1 : 1));
}

async function loadFf() {
  const out = [];
  await Promise.all(
    FF_URLS.map(async (url) => {
      try {
        const data = await getJson(url);
        if (!Array.isArray(data)) return;
        data.forEach((row) => {
          if (String(row.country || '').toUpperCase() !== 'USD') return;
          const ev = normalize(row, 'forexfactory');
          if (ev) out.push(ev);
        });
      } catch (e) {}
    })
  );
  return out;
}

async function loadSmt() {
  try {
    const data = await getJson(SMT_URL);
    const rows = (data && data.events) || [];
    return rows
      .filter((row) => String(row.currency || '').toUpperCase() === 'USD')
      .map((row) => normalize(row, 'showmytrades'))
      .filter(Boolean);
  } catch (e) {
    return [];
  }
}

async function buildPayload() {
  const [ff, smt] = await Promise.all([loadFf(), loadSmt()]);
  const events = merge([ff, smt]);
  return {
    ok: true,
    at: new Date().toISOString(),
    sources: {
      forexfactory: ff.length,
      showmytrades: smt.length
    },
    d: events
  };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=7200');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ ok: false, d: [] });
  }
  try {
    if (MEM.body && Date.now() - MEM.at < CACHE_MS) {
      return res.status(200).json(MEM.body);
    }
    const body = await buildPayload();
    MEM = { at: Date.now(), body };
    return res.status(200).json(body);
  } catch (e) {
    return res.status(200).json({ ok: true, d: [], err: 'unavailable' });
  }
};
