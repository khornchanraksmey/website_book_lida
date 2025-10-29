import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Auth from './components/Auth';
import POSCheckout from './components/POSCheckout';
import ProductManagement from './components/ProductManagement';
import SalesHistory from './components/SalesHistory';
import { ShoppingCart, Package, BarChart3, LogOut } from 'lucide-react';

function MainApp() {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'checkout' | 'products' | 'sales'>('checkout');

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-8 h-8" />
              <h1 className="text-2xl font-bold">Mart POS</h1>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('checkout')}
                className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
                  activeTab === 'checkout'
                    ? 'bg-white text-slate-900'
                    : 'text-white hover:bg-slate-800'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                Checkout
              </button>
              <button
                onClick={() => setActiveTab('products')}
                className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
                  activeTab === 'products'
                    ? 'bg-white text-slate-900'
                    : 'text-white hover:bg-slate-800'
                }`}
              >
                <Package className="w-5 h-5" />
                Products
              </button>
              <button
                onClick={() => setActiveTab('sales')}
                className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
                  activeTab === 'sales'
                    ? 'bg-white text-slate-900'
                    : 'text-white hover:bg-slate-800'
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                Sales
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-300">{user.email}</span>
              <button
                onClick={signOut}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg font-medium transition flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'checkout' && <POSCheckout />}
        {activeTab === 'products' && <ProductManagement />}
        {activeTab === 'sales' && <SalesHistory />}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

export default App;
