import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Receipt, TrendingUp, DollarSign, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Sale = Database['public']['Tables']['sales']['Row'];
type SaleItem = Database['public']['Tables']['sale_items']['Row'];

interface SaleWithItems extends Sale {
  sale_items: SaleItem[];
}

export default function SalesHistory() {
  const [sales, setSales] = useState<SaleWithItems[]>([]);
  const [expandedSale, setExpandedSale] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState('today');
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    totalProfit: 0,
    avgTransaction: 0,
  });

  useEffect(() => {
    loadSales();
  }, [dateFilter]);

  const loadSales = async () => {
    const now = new Date();
    let startDate = new Date();

    switch (dateFilter) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'all':
        startDate = new Date(0);
        break;
    }

    const { data: salesData, error } = await supabase
      .from('sales')
      .select(`
        *,
        sale_items (*)
      `)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: false });

    if (!error && salesData) {
      setSales(salesData as SaleWithItems[]);
      calculateStats(salesData as SaleWithItems[]);
    }
  };

  const calculateStats = (salesData: SaleWithItems[]) => {
    const totalSales = salesData.length;
    const totalRevenue = salesData.reduce((sum, sale) => sum + sale.total_amount, 0);

    const totalProfit = salesData.reduce((sum, sale) => {
      const saleProfit = sale.sale_items.reduce((itemSum, item) => {
        const profit = (item.unit_price - item.unit_cost) * item.quantity;
        return itemSum + profit;
      }, 0);
      return sum + saleProfit;
    }, 0);

    const avgTransaction = totalSales > 0 ? totalRevenue / totalSales : 0;

    setStats({
      totalSales,
      totalRevenue,
      totalProfit,
      avgTransaction,
    });
  };

  const toggleSaleDetails = (saleId: string) => {
    setExpandedSale(expandedSale === saleId ? null : saleId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Receipt className="w-7 h-7" />
          Sales History
        </h2>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent font-medium"
        >
          <option value="today">Today</option>
          <option value="week">Last 7 Days</option>
          <option value="month">Last 30 Days</option>
          <option value="all">All Time</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-slate-900 to-slate-700 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-300 text-sm">Total Sales</span>
            <Receipt className="w-5 h-5 text-slate-300" />
          </div>
          <p className="text-3xl font-bold">{stats.totalSales}</p>
        </div>

        <div className="bg-gradient-to-br from-green-600 to-green-500 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-green-100 text-sm">Total Revenue</span>
            <DollarSign className="w-5 h-5 text-green-100" />
          </div>
          <p className="text-3xl font-bold">${stats.totalRevenue.toFixed(2)}</p>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-500 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-blue-100 text-sm">Total Profit</span>
            <TrendingUp className="w-5 h-5 text-blue-100" />
          </div>
          <p className="text-3xl font-bold">${stats.totalProfit.toFixed(2)}</p>
        </div>

        <div className="bg-gradient-to-br from-orange-600 to-orange-500 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-orange-100 text-sm">Avg Transaction</span>
            <Calendar className="w-5 h-5 text-orange-100" />
          </div>
          <p className="text-3xl font-bold">${stats.avgTransaction.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-slate-700">Sale #</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-700">Date & Time</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-700">Payment</th>
                <th className="text-right py-4 px-6 font-semibold text-slate-700">Items</th>
                <th className="text-right py-4 px-6 font-semibold text-slate-700">Total</th>
                <th className="text-center py-4 px-6 font-semibold text-slate-700">Details</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <>
                  <tr key={sale.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-4 px-6 font-mono text-sm text-slate-900">
                      {sale.sale_number}
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      {new Date(sale.created_at).toLocaleString()}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        sale.payment_method === 'cash'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {sale.payment_method.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right text-slate-900">
                      {sale.sale_items.reduce((sum, item) => sum + item.quantity, 0)}
                    </td>
                    <td className="py-4 px-6 text-right font-bold text-slate-900">
                      ${sale.total_amount.toFixed(2)}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => toggleSaleDetails(sale.id)}
                        className="p-2 hover:bg-slate-100 rounded-lg transition"
                      >
                        {expandedSale === sale.id ? (
                          <ChevronUp className="w-5 h-5 text-slate-600" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-600" />
                        )}
                      </button>
                    </td>
                  </tr>
                  {expandedSale === sale.id && (
                    <tr>
                      <td colSpan={6} className="bg-slate-50 px-6 py-4">
                        <div className="space-y-2">
                          <h4 className="font-semibold text-slate-900 mb-3">Sale Items</h4>
                          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                            <table className="w-full">
                              <thead className="bg-slate-100">
                                <tr>
                                  <th className="text-left py-2 px-4 text-sm font-semibold text-slate-700">Product</th>
                                  <th className="text-right py-2 px-4 text-sm font-semibold text-slate-700">Qty</th>
                                  <th className="text-right py-2 px-4 text-sm font-semibold text-slate-700">Price</th>
                                  <th className="text-right py-2 px-4 text-sm font-semibold text-slate-700">Subtotal</th>
                                </tr>
                              </thead>
                              <tbody>
                                {sale.sale_items.map((item) => (
                                  <tr key={item.id} className="border-b border-slate-100 last:border-0">
                                    <td className="py-2 px-4 text-slate-900">{item.product_name}</td>
                                    <td className="py-2 px-4 text-right text-slate-700">{item.quantity}</td>
                                    <td className="py-2 px-4 text-right text-slate-700">${item.unit_price.toFixed(2)}</td>
                                    <td className="py-2 px-4 text-right font-semibold text-slate-900">
                                      ${item.subtotal.toFixed(2)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="flex justify-end gap-8 mt-3 px-4">
                            <div className="text-right">
                              <p className="text-sm text-slate-600">Subtotal</p>
                              <p className="font-semibold text-slate-900">${sale.subtotal.toFixed(2)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-slate-600">Tax</p>
                              <p className="font-semibold text-slate-900">${sale.tax_amount.toFixed(2)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-slate-600">Total</p>
                              <p className="font-bold text-lg text-slate-900">${sale.total_amount.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
          {sales.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              No sales found for this period
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
