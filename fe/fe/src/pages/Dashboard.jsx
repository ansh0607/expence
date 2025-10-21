import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { FiPlus, FiTrendingUp, FiTrendingDown, FiDollarSign, FiTag, FiFileText, FiRefreshCw, FiLogOut, FiEdit2, FiTrash2 } from "react-icons/fi";

export default function Dashboard() {
  const { logout, user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ type: "income", amount: "", description: "", category: "" });
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    setRefreshing(true);
    try {
      const res = await api.get("/gettransactions");
      setTransactions(res.data.transactions || []);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load transactions");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = { ...form, amount: Number(form.amount) };
      await api.post("/addtransaction", payload);
      await loadTransactions(); // Refresh the list
      setForm({ type: "income", amount: "", description: "", category: "" });
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to add transaction");
    } finally {
      setSubmitting(false);
    }
  };

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpenses;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <div className="bg-black/20 backdrop-blur-md border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-3xl font-bold text-white">Welcome back, {user?.name || 'User'}!</h1>
                <p className="text-gray-300 mt-1">Here's your financial overview</p>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={loadTransactions}
                  disabled={refreshing}
                  className="flex items-center px-4 py-2 bg-white/10 text-white rounded-xl hover:bg-white/20 disabled:opacity-50 transition-all duration-200"
                >
                  <FiRefreshCw className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <button
                  onClick={logout}
                  className="px-4 py-2 bg-red-500/20 text-red-300 rounded-xl hover:bg-red-500/30 transition-all duration-200"
                >
                  <FiLogOut className="mr-2 inline" /> Logout
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
              <div className="flex items-center">
                <div className="p-3 bg-green-500/20 rounded-xl">
                  <FiTrendingUp className="h-8 w-8 text-green-400" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-300 text-sm font-medium">Total Income</p>
                  <p className="text-3xl font-bold text-green-400">₹{totalIncome.toLocaleString()}</p>
                </div>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
              <div className="flex items-center">
                <div className="p-3 bg-red-500/20 rounded-xl">
                  <FiTrendingDown className="h-8 w-8 text-red-400" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-300 text-sm font-medium">Total Expenses</p>
                  <p className="text-3xl font-bold text-red-400">₹{totalExpenses.toLocaleString()}</p>
                </div>
              </div>
            </div>
            <div className={`bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300 ${balance >= 0 ? 'border-green-500/30' : 'border-red-500/30'}`}>
              <div className="flex items-center">
                <div className={`p-3 rounded-xl ${balance >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                  <FiDollarSign className={`h-8 w-8 ${balance >= 0 ? 'text-green-400' : 'text-red-400'}`} />
                </div>
                <div className="ml-4">
                  <p className="text-gray-300 text-sm font-medium">Balance</p>
                  <p className={`text-3xl font-bold ${balance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ₹{balance.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Add Transaction Form */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6">
              <div className="flex items-center mb-6">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                  <FiPlus className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-xl font-semibold text-white ml-3">Add New Transaction</h2>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6">
                  <p className="text-red-300 text-sm font-medium">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Transaction Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm"
                  >
                    <option value="income" className="bg-slate-800">Income</option>
                    <option value="expense" className="bg-slate-800">Expense</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Amount</label>
                    <input
                      type="number"
                      value={form.amount}
                      onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                    <input
                      type="text"
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                      required
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm"
                      placeholder="e.g., Food, Salary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm"
                    placeholder="Optional description"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full py-4 px-6 rounded-xl text-white font-semibold text-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] ${
                    submitting
                      ? 'bg-gray-600 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {submitting ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                      Adding...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <FiPlus className="mr-2" />
                      Add Transaction
                    </div>
                  )}
                </button>
              </form>
            </div>

            {/* Transactions List */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <FiFileText className="h-6 w-6 text-white mr-3" />
                  <h2 className="text-xl font-semibold text-white">Recent Transactions</h2>
                </div>
                <span className="text-sm text-gray-400 bg-white/10 px-3 py-1 rounded-full">
                  {transactions.length} transactions
                </span>
              </div>

              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="flex items-center space-x-3">
                    <FiRefreshCw className="animate-spin h-6 w-6 text-purple-400" />
                    <span className="text-gray-400">Loading transactions...</span>
                  </div>
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-12">
                  <FiFileText className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                  <p className="text-gray-400 mb-4">No transactions yet</p>
                  <p className="text-sm text-gray-500">Add your first transaction to get started!</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {transactions.map((t) => (
                    <div
                      key={t._id}
                      className={`p-4 rounded-xl border transition-all duration-200 hover:scale-[1.02] ${
                        t.type === 'income'
                          ? 'bg-green-500/10 border-green-500/30 hover:bg-green-500/20'
                          : 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              t.type === 'income'
                                ? 'bg-green-500/20 text-green-300'
                                : 'bg-red-500/20 text-red-300'
                            }`}>
                              {t.type === 'income' ? 'Income' : 'Expense'}
                            </span>
                            <span className="px-3 py-1 bg-white/10 text-gray-300 rounded-full text-xs">
                              {t.category}
                            </span>
                          </div>
                          {t.description && (
                            <p className="text-gray-300 text-sm mb-1">{t.description}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <span className={`text-xl font-bold ${
                            t.type === 'income' ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
