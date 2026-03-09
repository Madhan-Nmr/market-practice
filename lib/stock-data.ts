console.log("STOCK-DATA FILE LOADED");

export interface StockInfo {
  symbol: string;
  instrumentKey: string;
  basePrice: number;
  name?: string;
  sector?: string;
}

export const stocks: StockInfo[] = [

{ symbol:"RELIANCE",instrumentKey:"NSE_EQ|INE002A01018",basePrice:1400,name:"Reliance Industries",sector:"Energy"},
{ symbol:"TCS",instrumentKey:"NSE_EQ|INE467B01029",basePrice:3500,name:"Tata Consultancy Services",sector:"IT"},
{ symbol:"HDFCBANK",instrumentKey:"NSE_EQ|INE040A01034",basePrice:1600,name:"HDFC Bank",sector:"Banking"},
{ symbol:"INFY",instrumentKey:"NSE_EQ|INE009A01021",basePrice:1500,name:"Infosys",sector:"IT"},
{ symbol:"ICICIBANK",instrumentKey:"NSE_EQ|INE090A01021",basePrice:950,name:"ICICI Bank",sector:"Banking"},
{ symbol:"SBIN",instrumentKey:"NSE_EQ|INE062A01020",basePrice:550,name:"State Bank of India",sector:"Banking"},
{ symbol:"ITC",instrumentKey:"NSE_EQ|INE154A01025",basePrice:360,name:"ITC",sector:"FMCG"},
{ symbol:"LT",instrumentKey:"NSE_EQ|INE018A01030",basePrice:2300,name:"Larsen & Toubro",sector:"Engineering"},
{ symbol:"KOTAKBANK",instrumentKey:"NSE_EQ|INE237A01028",basePrice:1800,name:"Kotak Bank",sector:"Banking"},
{ symbol:"AXISBANK",instrumentKey:"NSE_EQ|INE238A01034",basePrice:900,name:"Axis Bank",sector:"Banking"},
{ symbol:"BHARTIARTL",instrumentKey:"NSE_EQ|INE397D01024",basePrice:650,name:"Bharti Airtel",sector:"Telecom"},
{ symbol:"HCLTECH",instrumentKey:"NSE_EQ|INE860A01027",basePrice:1200,name:"HCL Technologies",sector:"IT"},
{ symbol:"MARUTI",instrumentKey:"NSE_EQ|INE585B01010",basePrice:9000,name:"Maruti Suzuki",sector:"Auto"},
{ symbol:"TATASTEEL",instrumentKey:"NSE_EQ|INE081A01012",basePrice:1300,name:"Tata Steel",sector:"Metals"},
{ symbol:"BAJFINANCE",instrumentKey:"NSE_EQ|INE296A01024",basePrice:7000,name:"Bajaj Finance",sector:"Finance"},
{ symbol:"BAJAJFINSV",instrumentKey:"NSE_EQ|INE918I01026",basePrice:1500,name:"Bajaj Finserv",sector:"Finance"},
{ symbol:"SUNPHARMA",instrumentKey:"NSE_EQ|INE044A01036",basePrice:950,name:"Sun Pharma",sector:"Pharma"},
{ symbol:"TITAN",instrumentKey:"NSE_EQ|INE280A01028",basePrice:2400,name:"Titan",sector:"Consumer"},
{ symbol:"ULTRACEMCO",instrumentKey:"NSE_EQ|INE481G01011",basePrice:8500,name:"UltraTech Cement",sector:"Cement"},
{ symbol:"NESTLEIND",instrumentKey:"NSE_EQ|INE239A01024",basePrice:21000,name:"Nestle India",sector:"FMCG"},
{ symbol:"WIPRO",instrumentKey:"NSE_EQ|INE075A01022",basePrice:450,name:"Wipro",sector:"IT"},
{ symbol:"TECHM",instrumentKey:"NSE_EQ|INE669C01036",basePrice:1100,name:"Tech Mahindra",sector:"IT"},
{ symbol:"POWERGRID",instrumentKey:"NSE_EQ|INE752E01010",basePrice:300,name:"PowerGrid",sector:"Energy"},
{ symbol:"NTPC",instrumentKey:"NSE_EQ|INE733E01010",basePrice:160,name:"NTPC",sector:"Energy"},
{ symbol:"ONGC",instrumentKey:"NSE_EQ|INE213A01029",basePrice:180,name:"ONGC",sector:"Energy"},
{ symbol:"COALINDIA",instrumentKey:"NSE_EQ|INE522F01014",basePrice:200,name:"Coal India",sector:"Energy"},
{ symbol:"JSWSTEEL",instrumentKey:"NSE_EQ|INE019A01038",basePrice:700,name:"JSW Steel",sector:"Metals"},
{ symbol:"GRASIM",instrumentKey:"NSE_EQ|INE047A01021",basePrice:1650,name:"Grasim Industries",sector:"Cement"},
{ symbol:"ADANIPORTS",instrumentKey:"NSE_EQ|INE742F01042",basePrice:450,name:"Adani Ports",sector:"Logistics"},
{ symbol:"INDUSINDBK",instrumentKey:"NSE_EQ|INE095A01012",basePrice:1400,name:"IndusInd Bank",sector:"Banking"},
{ symbol:"EICHERMOT",instrumentKey:"NSE_EQ|INE066A01021",basePrice:3300,name:"Eicher Motors",sector:"Auto"},
{ symbol:"HEROMOTOCO",instrumentKey:"NSE_EQ|INE158A01026",basePrice:2800,name:"Hero MotoCorp",sector:"Auto"},
{ symbol:"APOLLOHOSP",instrumentKey:"NSE_EQ|INE437A01024",basePrice:5000,name:"Apollo Hospitals",sector:"Healthcare"},
{ symbol:"CIPLA",instrumentKey:"NSE_EQ|INE059A01026",basePrice:1200,name:"Cipla",sector:"Pharma"},
{ symbol:"DIVISLAB",instrumentKey:"NSE_EQ|INE361B01024",basePrice:3500,name:"Divis Labs",sector:"Pharma"},
{ symbol:"DRREDDY",instrumentKey:"NSE_EQ|INE089A01023",basePrice:5200,name:"Dr Reddy Labs",sector:"Pharma"},
{ symbol:"HDFCLIFE",instrumentKey:"NSE_EQ|INE795G01014",basePrice:550,name:"HDFC Life",sector:"Insurance"},
{ symbol:"SBILIFE",instrumentKey:"NSE_EQ|INE123W01016",basePrice:1400,name:"SBI Life",sector:"Insurance"},
{ symbol:"BPCL",instrumentKey:"NSE_EQ|INE029A01011",basePrice:350,name:"Bharat Petroleum",sector:"Energy"},
{ symbol:"SHREECEM",instrumentKey:"NSE_EQ|INE070A01015",basePrice:24000,name:"Shree Cement",sector:"Cement"},
{ symbol:"BRITANNIA",instrumentKey:"NSE_EQ|INE216A01029",basePrice:3800,name:"Britannia",sector:"FMCG"},
{ symbol:"UPL",instrumentKey:"NSE_EQ|INE628A01036",basePrice:700,name:"UPL",sector:"Chemicals"},
{ symbol:"TATACONSUM",instrumentKey:"NSE_EQ|INE192A01025",basePrice:800,name:"Tata Consumer",sector:"FMCG"},
{ symbol:"BAJAJ-AUTO",instrumentKey:"NSE_EQ|INE917I01010",basePrice:5200,name:"Bajaj Auto",sector:"Auto"},
{ symbol:"M&M",instrumentKey:"NSE_EQ|INE101A01026",basePrice:1400,name:"Mahindra & Mahindra",sector:"Auto"},
];

const API = "https://paper-backend-f47p.onrender.com/getPrices";

export async function getStocks(stockList: StockInfo[]) {

  try {

    const keys = stockList.map(s => s.instrumentKey).join(",");

    const response = await fetch(`${API}?keys=${keys}`);
    const json = await response.json();

    console.log("BACKEND DATA:", json);

    if (!json?.data) return [];

    return stockList.map(stock => {

      // backend key format
      const key = `NSE_EQ:${stock.symbol}`;

      const entry = json.data[key];

      return {
        ...stock,
        price: entry?.last_price ?? stock.basePrice,
        change: 0,
        changePercent: 0
      };

    });

  } catch (error) {

    console.log("Error loading stocks:", error);
    return [];

  }

}


export async function getStockPrice(symbol: string) {

  try {

    const stock = stocks.find(s => s.symbol === symbol);

    if (!stock) {
      return { price: 0, change: 0, changePercent: 0 };
    }

    const response = await fetch(`${API}?keys=${stock.instrumentKey}`);
    const json = await response.json();

    if (!json?.data) {
      return { price: stock.basePrice, change: 0, changePercent: 0 };
    }

    // backend key format
    const key = `NSE_EQ:${stock.symbol}`;

    const entry = json.data[key];

    return {
      price: entry?.last_price ?? stock.basePrice,
      change: 0,
      changePercent: 0
    };

  } catch (error) {

    console.log("Price fetch error:", error);

    return {
      price: 0,
      change: 0,
      changePercent: 0
    };

  }

}


export function formatCurrency(value: number) {
  return `₹${value.toFixed(2)}`;
}