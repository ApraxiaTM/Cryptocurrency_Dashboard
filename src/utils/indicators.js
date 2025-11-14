export function addIndicators(series) {
  // series: array of { close, volume, timestamp, ... }
  const closes = series.map(d => d.close);

  const sma = (values, window) => {
    const res = new Array(values.length).fill(null);
    for (let i = window - 1; i < values.length; i++) {
      const slice = values.slice(i - window + 1, i + 1);
      res[i] = slice.reduce((a, b) => a + b, 0) / window;
    }
    return res;
  };

  const ema = (values, window) => {
    const res = new Array(values.length).fill(null);
    const k = 2 / (window + 1);
    let prev = null;
    for (let i = 0; i < values.length; i++) {
      const price = values[i];
      if (prev == null) {
        prev = price;
        res[i] = price;
      } else {
        prev = price * k + prev * (1 - k);
        res[i] = prev;
      }
    }
    return res;
  };

  const sma7 = sma(closes, 7);
  const sma30 = sma(closes, 30);
  const ema14 = ema(closes, 14);

  // MACD (12-26-9)
  const ema12 = ema(closes, 12);
  const ema26 = ema(closes, 26);
  const macd = closes.map((_, i) =>
    ema12[i] != null && ema26[i] != null ? ema12[i] - ema26[i] : null
  );
  const signal = ema(macd.map(v => v ?? 0), 9); // rough

  const withIndicators = series.map((d, i) => {
    const prevClose = i > 0 ? series[i - 1].close : null;
    const dailyReturn = prevClose ? ((d.close - prevClose) / prevClose) * 100 : null;

    return {
      ...d,
      SMA_7: sma7[i],
      SMA_30: sma30[i],
      EMA_14: ema14[i],
      MACD: macd[i],
      MACD_signal: signal[i],
      dailyReturn,
    };
  });

  return withIndicators;
}

export function computeCorrelationMatrix(dataBySymbol) {
  const symbols = Object.keys(dataBySymbol);
  const returnsBySymbol = {};

  symbols.forEach(symbol => {
    const series = dataBySymbol[symbol];
    const rets = [];
    for (let i = 1; i < series.length; i++) {
      const prev = series[i - 1].close;
      const curr = series[i].close;
      rets.push((curr - prev) / prev);
    }
    returnsBySymbol[symbol] = rets;
  });

  const matrix = {};
  symbols.forEach(s1 => {
    matrix[s1] = {};
    symbols.forEach(s2 => {
      matrix[s1][s2] = correlation(returnsBySymbol[s1], returnsBySymbol[s2]);
    });
  });

  return { symbols, matrix };
}

function correlation(a, b) {
  const n = Math.min(a.length, b.length);
  if (n === 0) return 0;
  const aTrim = a.slice(a.length - n);
  const bTrim = b.slice(b.length - n);
  const meanA = aTrim.reduce((x, y) => x + y, 0) / n;
  const meanB = bTrim.reduce((x, y) => x + y, 0) / n;
  let num = 0, denA = 0, denB = 0;
  for (let i = 0; i < n; i++) {
    const da = aTrim[i] - meanA;
    const db = bTrim[i] - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  if (denA === 0 || denB === 0) return 0;
  return num / Math.sqrt(denA * denB);
}