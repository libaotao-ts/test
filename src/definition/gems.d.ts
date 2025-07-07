export interface GemsItem {
  bonus: number;
  icon: string;
  islike: boolean;
  messages: number;
  price: string;
  productid: string;
  quantity: number;
  subtitle: string;
  title: string;
}

export interface HistoryItem {
  id: string;
  type: string;
  amount: number;
  date: string;
  description: string;
}

export interface SubscriptionItem {
  id: string;
  name: string;
  price: string;
  duration: string;
  features: string[];
}

export interface PurchaseItem {
  id: string;
  productId: string;
  quantity: number;
  price: string;
  date: string;
}

export interface SKUItem {
  id: string;
  name: string;
  price: string;
  paid: boolean;
} 