import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './components/layout/Sidebar';
import CustomerList from './pages/CustomerList';
import NewCustomer from './pages/NewCustomer';
import BulkImport from './pages/BulkImport';
import { Toaster } from 'react-hot-toast';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <Router>
      <div className="app-shell">
        <div className="mobile-header">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold">⬡</div>
             <span className="font-bold tracking-tight">CustManager</span>
          </div>
          <button 
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
        </div>

        <Sidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
        />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<CustomerList />} />
            <Route path="/customer/new" element={<NewCustomer />} />
            <Route path="/bulk-import" element={<BulkImport />} />
          </Routes>
        </main>
      </div>
      <Toaster position="top-right" />
    </Router>
  );
}

export default App;
