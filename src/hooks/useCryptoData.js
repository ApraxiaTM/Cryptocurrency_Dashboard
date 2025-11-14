import { useEffect, useState } from 'react';
import { loadAllCryptoData } from '../utils/csvLoader.js';
import { addIndicators, computeCorrelationMatrix } from '../utils/indicators.js';

export function useCryptoData() {
  const [dataBySymbol, setDataBySymbol] = useState(null);
  const [correlation, setCorrelation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await loadAllCryptoData();
        if (!mounted) return;

        const withIndicators = {};
        Object.keys(raw).forEach((symbol) => {
          withIndicators[symbol] = addIndicators(raw[symbol]);
        });

        const corr = computeCorrelationMatrix(withIndicators);

        setDataBySymbol(withIndicators);
        setCorrelation(corr);
      } finally {
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return { dataBySymbol, correlation, loading };
}