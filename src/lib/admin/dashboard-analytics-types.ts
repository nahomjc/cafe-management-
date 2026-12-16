export type DashboardAnalytics = {
  kpis: {
    todaySalesSantim: number;
    todayOrderCount: number;
    yesterdaySalesSantim: number;
    avgOrderSantim: number;
    pendingCount: number;
    unverifiedPayments: number;
    weekSalesSantim: number;
    weekOrderCount: number;
  };
  dailySales: { day: string; label: string; revenueSantim: number; orders: number }[];
  orderMix: { type: string; label: string; count: number; revenueSantim: number }[];
  paymentMethods: { method: string; label: string; count: number; revenueSantim: number }[];
  hourlyToday: { hour: number; label: string; orders: number }[];
  topItems: { name: string; units: number; revenueSantim: number }[];
  statusCounts: { status: string; label: string; count: number }[];
  busyHours: { weekday: number; hour: number; orders: number }[];
};