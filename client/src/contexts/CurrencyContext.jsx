import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import api from '../lib/api';
import {
  DEFAULT_INR_RATE,
  formatInr,
  formatPriceInr,
  getInrRate,
  inrToUsd,
  setInrRate,
  usdToInr,
} from '../lib/currency';

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [inrRate, setRate] = useState(getInrRate());

  const refreshRate = useCallback(async () => {
    try {
      const { data } = await api.get('/settings/public');
      const rate = Number(data?.inr_rate);

      if (Number.isFinite(rate) && rate > 0) {
        setInrRate(rate);
        setRate(rate);
      }
    } catch {
      /* Keep the current rate when settings are unavailable. */
    }
  }, []);

  useEffect(() => {
    refreshRate();
  }, [refreshRate]);

  return (
    <CurrencyContext.Provider
      value={{
        inrRate: inrRate || DEFAULT_INR_RATE,
        formatInr,
        formatPrice: formatPriceInr,
        usdToInr,
        inrToUsd,
        refreshRate,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);

  if (!context) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }

  return context;
}
