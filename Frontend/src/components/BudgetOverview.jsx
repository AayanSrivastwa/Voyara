import React, { useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { formatCurrency } from '../utils/weatherThemes';
import { Wallet, AlertTriangle, Plus, Trash2, DollarSign, TrendingUp, PieChart as PieIcon } from 'lucide-react';

const CATEGORY_COLORS = {
  Accommodation: '#10b981',
  Transportation: '#3b82f6',
  Food: '#f59e0b',
  Activities: '#8b5cf6',
  Shopping: '#ec4899',
  Emergency: '#ef4444',
  Other: '#71717a'
};

const BudgetOverview = ({ budgetData, onAddExpense, onDeleteExpense }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');

  if (!budgetData) {
    return (
      <div className="surface-card rounded-2xl p-6 text-center text-zinc-400 text-xs">
        No budget data available.
      </div>
    );
  }

  const summary = budgetData.summary || {};
  const budget = summary.budget ?? budgetData.budget ?? 0;
  const totalSpent = summary.totalSpent ?? budgetData.totalSpent ?? 0;
  const remainingBalance = summary.remainingBudget ?? budgetData.remainingBalance ?? 0;
  const utilization = summary.utilization ?? (budget > 0 ? Math.round((totalSpent / budget) * 100) : 0);
  const categoryBreakdown = budgetData.categoryData || budgetData.categoryBreakdown || [];
  const expenses = budgetData.data || budgetData.expenses || [];

  const isDanger = utilization >= 100;
  const isWarning = !isDanger && utilization >= 80;

  const handleSubmitExpense = (e) => {
    e.preventDefault();
    if (!title || !amount) return;
    onAddExpense({ title, amount: Number(amount), category });
    setTitle('');
    setAmount('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {isDanger && (
        <div role="alert" className="bg-rose-500/15 border border-rose-500/40 rounded-2xl p-4 flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" aria-hidden="true" />
          <div>
            <h4 className="text-sm font-semibold text-rose-200">Budget Exceeded ({utilization}%)</h4>
            <p className="text-xs text-rose-300 mt-0.5">
              You have exceeded your planned budget by {formatCurrency(Math.abs(remainingBalance))}.
            </p>
          </div>
        </div>
      )}

      {isWarning && (
        <div role="alert" className="bg-amber-500/15 border border-amber-500/40 rounded-2xl p-4 flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" aria-hidden="true" />
          <div>
            <h4 className="text-sm font-semibold text-amber-200">Budget Warning ({utilization}% Used)</h4>
            <p className="text-xs text-amber-300 mt-0.5">
              Only {formatCurrency(remainingBalance)} remaining in this trip&apos;s budget.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-surface card-interactive animate-fade-up rounded-2xl p-5" style={{ animationDelay: '90ms' }}>
          <span className="text-xs text-zinc-400 font-medium flex items-center space-x-1.5">
            <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Total Budget</span>
          </span>
          <p className="text-2xl font-semibold font-mono text-white mt-2">{formatCurrency(budget)}</p>
          <span className="text-xs text-zinc-500">Planned allocation</span>
        </div>

        <div className="glass-surface card-interactive animate-fade-up rounded-2xl p-5" style={{ animationDelay: '140ms' }}>
          <span className="text-xs text-zinc-400 font-medium flex items-center space-x-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>Total Spent</span>
          </span>
          <p className="text-2xl font-semibold font-mono text-amber-400 mt-2">{formatCurrency(totalSpent)}</p>
          <span className="text-xs text-zinc-500">{utilization}% utilized</span>
        </div>

        <div className="glass-surface card-interactive animate-fade-up rounded-2xl p-5" style={{ animationDelay: '190ms' }}>
          <span className="text-xs text-zinc-400 font-medium flex items-center space-x-1.5">
            <DollarSign className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
            <span>Remaining Balance</span>
          </span>
          <p className={`text-2xl font-semibold font-mono mt-2 ${remainingBalance < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {formatCurrency(remainingBalance)}
          </p>
          <span className="text-xs text-zinc-500">{remainingBalance < 0 ? 'Over budget' : 'Available balance'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-surface card-interactive animate-fade-up rounded-2xl p-5" style={{ animationDelay: '230ms' }}>
          <div className="flex items-center space-x-2 mb-3">
            <PieIcon className="w-4 h-4 text-amber-500" aria-hidden="true" />
            <h3 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Category Distribution</h3>
          </div>

          {categoryBreakdown.length > 0 ? (
            <div className="h-56 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryBreakdown} cx="50%" cy="50%" innerRadius={52} outerRadius={82} paddingAngle={4} dataKey="value">
                    {categoryBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#8b5cf6'} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Amount']}
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-xs text-zinc-500">
              No categorized expenses recorded yet.
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2 justify-center">
            {categoryBreakdown.map((c) => (
              <div key={c.name} className="flex items-center space-x-1.5 text-xs text-zinc-300">
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: CATEGORY_COLORS[c.name] || '#8b5cf6' }} />
                <span>{c.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 glass-surface card-interactive animate-fade-up rounded-2xl p-5" style={{ animationDelay: '270ms' }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Expense Ledger</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Logged transactions for this trip</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="btn-sheen flex items-center space-x-1.5 px-4 py-2 rounded-full bg-white text-zinc-950 font-medium text-xs hover:bg-zinc-200 transition-all duration-200 hover:scale-105"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Expense</span>
            </button>
          </div>

          <div className="overflow-y-auto max-h-64 space-y-2 pr-1">
            {expenses.length > 0 ? (
              expenses.map((exp) => (
                <div key={exp._id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 transition-all duration-200 hover:translate-x-1 hover:border-amber-400/40">
                  <div className="flex items-center space-x-3">
                    <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: CATEGORY_COLORS[exp.category] || '#888' }} />
                    <div>
                      <p className="text-xs font-semibold text-white">{exp.title}</p>
                      <span className="text-[11px] text-zinc-400">{exp.category} · {new Date(exp.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-sm font-semibold text-white">{formatCurrency(exp.amount)}</span>
                    {onDeleteExpense && (
                      <button type="button" onClick={() => onDeleteExpense(exp._id)} aria-label={`Delete ${exp.title}`} className="text-zinc-500 hover:text-rose-400 p-1 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-zinc-500 text-xs">No expenses logged yet.</div>
            )}
          </div>
        </div>
      </div>

      {showAddModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-base font-semibold text-white mb-1">Add Trip Expense</h3>
            <p className="text-xs text-zinc-400 mb-4">Track costs against your planned trip budget.</p>
            <form onSubmit={handleSubmitExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Description</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Museum Pass, Dinner" className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Amount (₹)</label>
                  <input type="number" required min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1500" className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-mono focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none">
                    <option value="Food">Food</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Accommodation">Accommodation</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Activities">Activities</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-full text-xs font-medium text-zinc-400 hover:text-white">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-full bg-white text-zinc-950 font-medium text-xs hover:bg-zinc-200">Save Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetOverview;
