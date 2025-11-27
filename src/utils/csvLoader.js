import * as d3 from 'd3';

const csvFiles = {
  BTC: './data/BTC_Historical_Data.csv',
  ETH: './data/ETH_Historical_Data.csv',
  BNB: './data/BNB_Historical_Data.csv',
  SOL: './data/SOL_Historical_Data.csv',
  XRP: './data/XRP_Historical_Data.csv',
  DOGE: './data/DOGE_Historical_Data.csv',
  HYPE: './data/HYPE_Historical_Data.csv',
  LINK: './data/LINK_Historical_Data.csv',
  TRON: './data/TRON_Historical_Data.csv',
};

// Parse dates and numbers similar to your Python preprocessing
function parseRow(row, symbol) {
  const parsed = {
    symbol,
    timeOpen: new Date(row.timeOpen),
    timeClose: new Date(row.timeClose),
    timeHigh: new Date(row.timeHigh),
    timeLow: new Date(row.timeLow),
    open: +row.open,
    high: +row.high,
    low: +row.low,
    close: +row.close,
    volume: +row.volume,
    marketCap: +row.marketCap,
    circulatingSupply: +row.circulatingSupply,
    timestamp: new Date(row.timestamp),
  };
  return parsed;
}

export async function loadAllCryptoData() {
  const symbols = Object.keys(csvFiles);
  const dataBySymbol = {};

  for (const symbol of symbols) {
    const url = csvFiles[symbol];
    
    try {
      // Fetch raw text first
      const raw = await d3.text(url);
      
      // Auto-detect delimiter (semicolon or comma)
      const delimiter = raw.includes(';') ? ';' : ',';
      
      // Parse with detected delimiter
      const parsed = d3.dsvFormat(delimiter).parse(raw);
      
      // Map and parse rows
      const data = parsed
        .map((row) => parseRow(row, symbol))
        .filter(d => !isNaN(d.timestamp.getTime())); // Filter invalid dates
      
      // Sort by timestamp
      data.sort((a, b) => a.timestamp - b.timestamp);
      
      dataBySymbol[symbol] = data;
      
      console.log(`✅ Loaded ${symbol}:`, data.length, 'rows');
    } catch (error) {
      console.error(`❌ Error loading ${symbol}:`, error);
      dataBySymbol[symbol] = [];
    }
  }

  return dataBySymbol;
}