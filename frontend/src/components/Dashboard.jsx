import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { accountService } from '../services/api';
import { 
  Building2, LogOut, Wallet, ArrowDownCircle, ArrowUpCircle, History, AlertCircle
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [balance, setBalance] = useState(0);
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState(null);
  
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionType, setActionType] = useState('deposit'); // 'deposit' or 'withdraw'
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Mock transaction history since backend only tracks balance
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const storedId = localStorage.getItem('bankUserId');
    const storedName = localStorage.getItem('bankUserName');
    
    if (!storedId) {
      navigate('/login');
      return;
    }
    
    setUserId(storedId);
    setUserName(storedName);
    fetchBalance(storedId);
    
    // Load local mock transactions
    const localTx = localStorage.getItem(`tx_${storedId}`);
    if (localTx) {
      setTransactions(JSON.parse(localTx));
    }
  }, [navigate]);

  const fetchBalance = async (id) => {
    try {
      const response = await accountService.getBalance(id);
      setBalance(response.data);
    } catch (err) {
      console.error('Failed to fetch balance', err);
    }
  };

  const handleTransaction = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      setMessage({ type: 'error', text: 'Please enter a valid amount' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      const numAmount = parseFloat(amount);
      if (actionType === 'deposit') {
        await accountService.deposit(userId, numAmount);
      } else {
        await accountService.withdraw(userId, numAmount);
      }
      
      // Update balance
      await fetchBalance(userId);
      
      // Add to mock history
      const newTx = {
        id: Date.now(),
        type: actionType,
        amount: numAmount,
        date: new Date().toLocaleString()
      };
      
      const updatedTx = [newTx, ...transactions].slice(0, 50); // Keep last 50
      setTransactions(updatedTx);
      localStorage.setItem(`tx_${userId}`, JSON.stringify(updatedTx));
      
      setMessage({ type: 'success', text: `Successfully ${actionType === 'deposit' ? 'deposited' : 'withdrew'} $${numAmount.toFixed(2)}` });
      setAmount('');
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data || `Failed to process ${actionType}` });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('bankUserId');
    localStorage.removeItem('bankUserName');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Building2 className="text-blue-600 w-8 h-8 mr-2" />
              <span className="text-xl font-bold text-gray-900">Liberty Bank</span>
            </div>
            <div className="flex items-center">
              <span className="text-gray-600 mr-4 hidden sm:block">Welcome, {userName}</span>
              <button 
                onClick={handleLogout}
                className="flex items-center text-gray-500 hover:text-red-600 transition"
              >
                <LogOut className="w-5 h-5 mr-1" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content - Left Column */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Balance Card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Building2 className="w-48 h-48 transform translate-x-8 -translate-y-8" />
              </div>
              <div className="relative z-10">
                <p className="text-blue-100 font-medium mb-1">Available Balance</p>
                <h1 className="text-5xl font-bold tracking-tight mb-6">
                  ${typeof balance === 'number' ? balance.toFixed(2) : '0.00'}
                </h1>
                
                <div className="flex items-center text-sm font-medium text-blue-100 bg-white/10 w-fit px-4 py-2 rounded-full backdrop-blur-sm">
                  <Wallet className="w-4 h-4 mr-2" />
                  Account Active • ID: {String(userId).padStart(6, '0')}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900">Make a Transaction</h2>
              </div>
              
              <div className="p-6">
                {message.text && (
                  <div className={`p-4 rounded-lg flex items-center mb-6 ${
                    message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                  }`}>
                    <AlertCircle className="w-5 h-5 mr-2" />
                    {message.text}
                  </div>
                )}

                <form onSubmit={handleTransaction}>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <button
                      type="button"
                      onClick={() => setActionType('deposit')}
                      className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                        actionType === 'deposit' 
                          ? 'border-blue-600 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 hover:border-blue-300 text-gray-500'
                      }`}
                    >
                      <ArrowDownCircle className={`w-8 h-8 mb-2 ${actionType === 'deposit' ? 'text-blue-600' : ''}`} />
                      <span className="font-semibold">Deposit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActionType('withdraw')}
                      className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                        actionType === 'withdraw' 
                          ? 'border-blue-600 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 hover:border-blue-300 text-gray-500'
                      }`}
                    >
                      <ArrowUpCircle className={`w-8 h-8 mb-2 ${actionType === 'withdraw' ? 'text-blue-600' : ''}`} />
                      <span className="font-semibold">Withdraw</span>
                    </button>
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Amount ($)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-xl overflow-visible">$</span>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full pl-10 pr-4 py-4 text-xl border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition font-semibold"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl transition shadow-lg shadow-blue-600/20 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Processing...' : `Confirm ${actionType.charAt(0).toUpperCase() + actionType.slice(1)}`}
                  </button>
                </form>
              </div>
            </div>
            
          </div>

          {/* Right Column - Transctions Panel */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col max-h-[600px]">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <History className="w-5 h-5 mr-2 text-gray-500" />
                Recent Activity
              </h2>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              {transactions.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <History className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p>No recent transactions</p>
                  <p className="text-sm mt-1">Make a deposit to get started!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {transactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition">
                      <div className="flex items-center">
                        <div className={`p-2 rounded-full mr-3 ${
                          tx.type === 'deposit' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {tx.type === 'deposit' ? <ArrowDownCircle className="w-5 h-5" /> : <ArrowUpCircle className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 capitalize">{tx.type}</p>
                          <p className="text-xs text-gray-500">{tx.date}</p>
                        </div>
                      </div>
                      <span className={`font-semibold ${tx.type === 'deposit' ? 'text-green-600' : 'text-gray-900'}`}>
                        {tx.type === 'deposit' ? '+' : '-'}${tx.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
