export interface StockInfo {
  symbol: string;
  name: string;
  sector: string;
  basePrice: number;
}

export const NSE_STOCKS: StockInfo[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Energy', basePrice: 2945.50 },
  { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT', basePrice: 3820.75 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', sector: 'Banking', basePrice: 1685.30 },
  { symbol: 'INFY', name: 'Infosys', sector: 'IT', basePrice: 1542.60 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', sector: 'Banking', basePrice: 1265.80 },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', sector: 'FMCG', basePrice: 2380.45 },
  { symbol: 'ITC', name: 'ITC Limited', sector: 'FMCG', basePrice: 465.20 },
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking', basePrice: 825.90 },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', sector: 'Telecom', basePrice: 1580.35 },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', sector: 'Banking', basePrice: 1845.60 },
  { symbol: 'LT', name: 'Larsen & Toubro', sector: 'Infrastructure', basePrice: 3620.80 },
  { symbol: 'AXISBANK', name: 'Axis Bank', sector: 'Banking', basePrice: 1125.40 },
  { symbol: 'WIPRO', name: 'Wipro', sector: 'IT', basePrice: 465.55 },
  { symbol: 'ASIANPAINT', name: 'Asian Paints', sector: 'Consumer', basePrice: 2850.30 },
  { symbol: 'MARUTI', name: 'Maruti Suzuki', sector: 'Auto', basePrice: 12450.75 },
  { symbol: 'TITAN', name: 'Titan Company', sector: 'Consumer', basePrice: 3280.90 },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical', sector: 'Pharma', basePrice: 1680.25 },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', sector: 'Finance', basePrice: 7250.60 },
  { symbol: 'HCLTECH', name: 'HCL Technologies', sector: 'IT', basePrice: 1645.80 },
  { symbol: 'TATAMOTORS', name: 'Tata Motors', sector: 'Auto', basePrice: 985.45 },
  { symbol: 'POWERGRID', name: 'Power Grid Corp', sector: 'Power', basePrice: 312.80 },
  { symbol: 'NTPC', name: 'NTPC Limited', sector: 'Power', basePrice: 385.60 },
  { symbol: 'ULTRACEMCO', name: 'UltraTech Cement', sector: 'Cement', basePrice: 10250.30 },
  { symbol: 'NESTLEIND', name: 'Nestle India', sector: 'FMCG', basePrice: 2480.75 },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corp', sector: 'Energy', basePrice: 265.40 },
  { symbol: 'TATASTEEL', name: 'Tata Steel', sector: 'Metals', basePrice: 165.85 },
  { symbol: 'JSWSTEEL', name: 'JSW Steel', sector: 'Metals', basePrice: 895.30 },
  { symbol: 'ADANIENT', name: 'Adani Enterprises', sector: 'Diversified', basePrice: 2850.60 },
  { symbol: 'ADANIPORTS', name: 'Adani Ports', sector: 'Infrastructure', basePrice: 1380.45 },
  { symbol: 'COALINDIA', name: 'Coal India', sector: 'Mining', basePrice: 465.20 },
  { symbol: 'TECHM', name: 'Tech Mahindra', sector: 'IT', basePrice: 1580.90 },
  { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv', sector: 'Finance', basePrice: 1685.30 },
  { symbol: 'DRREDDY', name: "Dr. Reddy's Labs", sector: 'Pharma', basePrice: 6280.45 },
  { symbol: 'CIPLA', name: 'Cipla', sector: 'Pharma', basePrice: 1520.60 },
  { symbol: 'DIVISLAB', name: "Divi's Laboratories", sector: 'Pharma', basePrice: 5680.30 },
  { symbol: 'EICHERMOT', name: 'Eicher Motors', sector: 'Auto', basePrice: 4580.75 },
  { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp', sector: 'Auto', basePrice: 5180.90 },
  { symbol: 'BRITANNIA', name: 'Britannia Industries', sector: 'FMCG', basePrice: 5480.60 },
  { symbol: 'GRASIM', name: 'Grasim Industries', sector: 'Cement', basePrice: 2580.45 },
  { symbol: 'INDUSINDBK', name: 'IndusInd Bank', sector: 'Banking', basePrice: 1480.30 },
  { symbol: 'SBILIFE', name: 'SBI Life Insurance', sector: 'Insurance', basePrice: 1680.75 },
  { symbol: 'HDFCLIFE', name: 'HDFC Life Insurance', sector: 'Insurance', basePrice: 645.20 },
  { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals', sector: 'Healthcare', basePrice: 6850.90 },
  { symbol: 'BPCL', name: 'Bharat Petroleum', sector: 'Energy', basePrice: 625.30 },
  { symbol: 'HINDPETRO', name: 'Hindustan Petroleum', sector: 'Energy', basePrice: 545.60 },
  { symbol: 'M&M', name: 'Mahindra & Mahindra', sector: 'Auto', basePrice: 2680.45 },
  { symbol: 'TATACONSUM', name: 'Tata Consumer Products', sector: 'FMCG', basePrice: 1120.80 },
  { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto', sector: 'Auto', basePrice: 9450.30 },
  { symbol: 'SHREECEM', name: 'Shree Cement', sector: 'Cement', basePrice: 26850.75 },
  { symbol: 'PIDILITIND', name: 'Pidilite Industries', sector: 'Chemicals', basePrice: 2980.60 },
];

const priceCache = new Map<string, { price: number; change: number; timestamp: number }>();

function generateDailyChange(): number {
  return (Math.random() - 0.48) * 6;
}

export function getStockPrice(symbol: string): { price: number; change: number; changePercent: number } {
  const stock = NSE_STOCKS.find(s => s.symbol === symbol);
  if (!stock) return { price: 0, change: 0, changePercent: 0 };

  const now = Date.now();
  const cached = priceCache.get(symbol);

  if (cached && now - cached.timestamp < 30000) {
    const changePercent = (cached.change / (cached.price - cached.change)) * 100;
    return { price: cached.price, change: cached.change, changePercent };
  }

  const changePercent = generateDailyChange();
  const change = stock.basePrice * (changePercent / 100);
  const price = Math.round((stock.basePrice + change) * 100) / 100;

  priceCache.set(symbol, { price, change, timestamp: now });

  return { price, change: Math.round(change * 100) / 100, changePercent: Math.round(changePercent * 100) / 100 };
}

export function getAllStockPrices(): Array<StockInfo & { price: number; change: number; changePercent: number }> {
  return NSE_STOCKS.map(stock => ({
    ...stock,
    ...getStockPrice(stock.symbol),
  }));
}

export function formatCurrency(amount: number): string {
  if (Math.abs(amount) >= 10000000) {
    return '\u20B9' + (amount / 10000000).toFixed(2) + ' Cr';
  }
  if (Math.abs(amount) >= 100000) {
    return '\u20B9' + (amount / 100000).toFixed(2) + ' L';
  }
  return '\u20B9' + amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatNumber(num: number): string {
  return num.toLocaleString('en-IN');
}
