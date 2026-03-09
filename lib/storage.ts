import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  AUTH_USER: 'stockguru_auth_user',
  USERS: 'stockguru_users',
  PORTFOLIO: 'stockguru_portfolio',
  TRANSACTIONS: 'stockguru_transactions',
};

export interface UserData {
  id: string;
  name: string;
  email: string;
  password: string;
  balance: number;
  createdAt: string;
}

export interface PortfolioItem {
  userId: string;
  symbol: string;
  stockName: string;
  quantity: number;
  avgPrice: number;
  type: "intraday" | "delivery";
}

export interface Transaction {
  id: string;
  userId: string;
  symbol: string;
  stockName: string;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  total: number;
  timestamp: string;
  type: "intraday" | "delivery";
}

const DEFAULT_BALANCE = 1000000;

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

async function getUsers(): Promise<UserData[]> {
  const data = await AsyncStorage.getItem(KEYS.USERS);
  return data ? JSON.parse(data) : [];
}

async function saveUsers(users: UserData[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.USERS, JSON.stringify(users));
}

export async function registerUser(name: string, email: string, password: string): Promise<UserData> {
  const users = await getUsers();
  const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) throw new Error('An account with this email already exists');

  const user: UserData = {
    id: generateId(),
    name,
    email: email.toLowerCase(),
    password,
    balance: DEFAULT_BALANCE,
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  await saveUsers(users);
  await setCurrentUser(user);
  return user;
}

export async function loginUser(email: string, password: string): Promise<UserData> {
  const users = await getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) throw new Error('Invalid email or password');
  await setCurrentUser(user);
  return user;
}

export async function setCurrentUser(user: UserData | null): Promise<void> {
  if (user) {
    await AsyncStorage.setItem(KEYS.AUTH_USER, JSON.stringify(user));
  } else {
    await AsyncStorage.removeItem(KEYS.AUTH_USER);
  }
}

export async function getCurrentUser(): Promise<UserData | null> {
  const data = await AsyncStorage.getItem(KEYS.AUTH_USER);
  if (!data) return null;
  const storedUser: UserData = JSON.parse(data);
  const users = await getUsers();
  const freshUser = users.find(u => u.id === storedUser.id);
  return freshUser || null;
}

export async function updateUserBalance(userId: string, newBalance: number): Promise<void> {
  const users = await getUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return;
  users[idx].balance = Math.round(newBalance * 100) / 100;
  await saveUsers(users);
  await setCurrentUser(users[idx]);
}

export async function getPortfolio(userId: string): Promise<PortfolioItem[]> {
  const data = await AsyncStorage.getItem(KEYS.PORTFOLIO);
  const all: PortfolioItem[] = data ? JSON.parse(data) : [];
  return all.filter(p => p.userId === userId);
}

async function savePortfolioAll(items: PortfolioItem[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.PORTFOLIO, JSON.stringify(items));
}

export async function addToPortfolio(userId: string, symbol: string, stockName: string, quantity: number, price: number): Promise<void> {
  const data = await AsyncStorage.getItem(KEYS.PORTFOLIO);
  const all: PortfolioItem[] = data ? JSON.parse(data) : [];
  const idx = all.findIndex(p => p.userId === userId && p.symbol === symbol);

  if (idx >= 0) {
    const existing = all[idx];
    const totalCost = existing.avgPrice * existing.quantity + price * quantity;
    const totalQty = existing.quantity + quantity;
    all[idx].avgPrice = Math.round((totalCost / totalQty) * 100) / 100;
    all[idx].quantity = totalQty;
  } else {
    all.push({ userId, symbol, stockName, quantity, avgPrice: price });
  }

  await savePortfolioAll(all);
}

export async function removeFromPortfolio(userId: string, symbol: string, quantity: number): Promise<void> {
  const data = await AsyncStorage.getItem(KEYS.PORTFOLIO);
  const all: PortfolioItem[] = data ? JSON.parse(data) : [];
  const idx = all.findIndex(p => p.userId === userId && p.symbol === symbol);

  if (idx < 0) throw new Error('Stock not in portfolio');
  if (all[idx].quantity < quantity) throw new Error('Insufficient quantity');

  all[idx].quantity -= quantity;
  if (all[idx].quantity === 0) {
    all.splice(idx, 1);
  }

  await savePortfolioAll(all);
}

export async function getTransactions(userId: string): Promise<Transaction[]> {
  const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
  const all: Transaction[] = data ? JSON.parse(data) : [];
  return all.filter(t => t.userId === userId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export async function addTransaction(tx: Omit<Transaction, 'id'>): Promise<Transaction> {
  const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
  const all: Transaction[] = data ? JSON.parse(data) : [];
  const transaction: Transaction = { ...tx, id: generateId() };
  all.push(transaction);
  await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(all));
  return transaction;
}

export async function buyStock(userId: string, symbol: string, stockName: string, quantity: number, price: number): Promise<void> {
  const total = price * quantity;
  const user = await getCurrentUser();
  if (!user) throw new Error('Not authenticated');
  if (user.balance < total) throw new Error('Insufficient balance');

  await updateUserBalance(userId, user.balance - total);
  await addToPortfolio(userId, symbol, stockName, quantity, price);
  await addTransaction({
    userId,
    symbol,
    stockName,
    type: 'buy',
    quantity,
    price,
    total,
    timestamp: new Date().toISOString(),
  });
}

export async function sellStock(userId: string, symbol: string, stockName: string, quantity: number, price: number): Promise<void> {
  const portfolio = await getPortfolio(userId);
  const holding = portfolio.find(p => p.symbol === symbol);
  if (!holding || holding.quantity < quantity) throw new Error('Insufficient stock quantity');

  const total = price * quantity;
  const user = await getCurrentUser();
  if (!user) throw new Error('Not authenticated');

  await updateUserBalance(userId, user.balance + total);
  await removeFromPortfolio(userId, symbol, quantity);
  await addTransaction({
    userId,
    symbol,
    stockName,
    type: 'sell',
    quantity,
    price,
    total,
    timestamp: new Date().toISOString(),
  });
}

export async function resetPassword(email: string): Promise<void> {
  const users = await getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) throw new Error('No account found with this email');
}

export async function getLeaderboard(): Promise<Array<{ name: string; email: string; totalValue: number }>> {
  const users = await getUsers();
  const data = await AsyncStorage.getItem(KEYS.PORTFOLIO);
  const allPortfolio: PortfolioItem[] = data ? JSON.parse(data) : [];
  const { getStockPrice } = require('./stock-data');

  const leaderboard = users.map(user => {
    const userPortfolio = allPortfolio.filter(p => p.userId === user.id);
    let portfolioValue = 0;
    for (const item of userPortfolio) {
      const { price } = getStockPrice(item.symbol);
      portfolioValue += price * item.quantity;
    }
    return {
      name: user.name,
      email: user.email,
      totalValue: Math.round((user.balance + portfolioValue) * 100) / 100,
    };
  });

  return leaderboard.sort((a, b) => b.totalValue - a.totalValue).slice(0, 10);
}

export async function logout(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.AUTH_USER);
}
