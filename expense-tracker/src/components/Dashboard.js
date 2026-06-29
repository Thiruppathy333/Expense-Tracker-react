import React, { useMemo, useState } from 'react';
import ExpenseForm from './ExpenseForm';

const chartColors = ['#38bdf8', '#8b5cf6', '#22c55e', '#fb7185', '#f97316', '#a855f7'];
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function SummaryCard({ label, value }) {
  return (
    <div className="summary-card">
      <h3>{label}</h3>
      <p>{value}</p>
    </div>
  );
}

function NavItem({ active, label, onClick }) {
  return (
    <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>
      {label}
    </button>
  );
}

function ExpenseBar({ category, amount, maxAmount }) {
  const width = maxAmount ? `${(amount / maxAmount) * 100}%` : '0%';
  return (
    <div className="bar-row">
      <span>{category}</span>
      <div className="bar-track">
        <div className="bar-fill" style={{ width }} />
      </div>
      <span>${amount.toFixed(2)}</span>
    </div>
  );
}

function ExpensePieChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.amount, 0);
  let startAngle = 0;

  const createArc = (value) => {
    const angle = (value / total) * 360;
    const start = startAngle;
    const end = start + angle;
    const largeArc = angle > 180 ? 1 : 0;
    const radius = 90;
    const center = 100;

    const startRadians = ((start - 90) * Math.PI) / 180;
    const endRadians = ((end - 90) * Math.PI) / 180;

    const x1 = center + radius * Math.cos(startRadians);
    const y1 = center + radius * Math.sin(startRadians);
    const x2 = center + radius * Math.cos(endRadians);
    const y2 = center + radius * Math.sin(endRadians);

    const path = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    startAngle += angle;
    return path;
  };

  return (
    <div className="chart-pie">
      <svg viewBox="0 0 200 200" className="pie-svg">
        {data.map((item, index) => (
          <path key={item.category} d={createArc(item.amount)} fill={chartColors[index % chartColors.length]} />
        ))}
      </svg>
      <div className="pie-legend">
        {data.map((item, index) => (
          <div className="legend-item" key={item.category}>
            <span className="legend-dot" style={{ background: chartColors[index % chartColors.length] }} />
            <span>{item.category}</span>
            <strong>${item.amount.toFixed(2)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrendLineChart({ monthlyTotals }) {
  const maxValue = Math.max(...monthlyTotals.map((item) => item.amount), 1);
  const points = monthlyTotals
    .map((item, idx) => {
      const x = 30 + idx * 70;
      const y = 200 - (item.amount / maxValue) * 160;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="chart-trend">
      <svg viewBox="0 0 520 220" className="trend-svg">
        <polyline points={points} fill="none" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" />
        {monthlyTotals.map((item, idx) => {
          const x = 30 + idx * 70;
          const y = 200 - (item.amount / maxValue) * 160;
          return <circle key={item.label} cx={x} cy={y} r="6" fill="var(--accent)" />;
        })}
      </svg>
      <div className="trend-labels">
        {monthlyTotals.map((item) => (
          <span key={item.label}>{item.label}</span>
        ))}
      </div>
    </div>
  );
}

function FeatureCard({ title, description }) {
  return (
    <div className="feature-card">
      <h4>{title}</h4>
      <p>{description}</p>
    </div>
  );
}

function ExpenseRow({ item }) {
  return (
    <div className="expense-row">
      <div>{item.description}</div>
      <div>{item.category}</div>
      <div>${item.amount.toFixed(2)}</div>
      <div>{new Date(item.date).toLocaleDateString()}</div>
    </div>
  );
}

export default function Dashboard({ user, expenses, onLogout, onAddUser, onAddExpense, users, categories }) {
  const [activeView, setActiveView] = useState('overview');
  const [activeChart, setActiveChart] = useState('pie');

  const totalExpenses = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses]
  );

  const categoryTotals = useMemo(() => {
    const grouped = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {});
    return Object.entries(grouped)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  const monthlyTotals = useMemo(() => {
    const grouped = expenses.reduce((acc, item) => {
      const date = new Date(item.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      acc[key] = (acc[key] || 0) + item.amount;
      return acc;
    }, {});

    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, amount]) => {
        const [year, month] = key.split('-');
        return {
          label: `${monthNames[Number(month) - 1]} ${year}`,
          amount,
        };
      });
  }, [expenses]);

  const recentExpenses = useMemo(
    () => [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6),
    [expenses]
  );

  const featureList = [
    { title: 'Category Budgets', description: 'Track spending limits for each category and compare actuals instantly.' },
    { title: 'Analytics Views', description: 'Switch between pie, bar, and trend charts for richer data insight.' },
    { title: 'Multi-role Access', description: 'Admins can manage users while normal users focus on expense entry.' },
    { title: 'Smart Expense Input', description: 'Add expenses quickly with category and date support.' },
    { title: 'Receipts & Notes', description: 'Record descriptions and attach receipt details to each expense.' },
    { title: 'Goal Tracking', description: 'Monitor monthly goals and overspending alerts for better budgeting.' },
    { title: 'Custom Categories', description: 'Add or rename categories to align with personal spending habits.' },
    { title: 'Rich Reporting', description: 'Generate visual reports for category, date range, and trend analysis.' },
  ];

  return (
    <div className="screen dashboard-screen">
      <header className="dashboard-header">
        <div>
          <h1>Expense Tracker</h1>
          <p>Welcome back, {user.username}! Role: {user.role}</p>
        </div>
        <div className="header-actions">
          <button className="secondary-button" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <NavItem active={activeView === 'overview'} label="Overview" onClick={() => setActiveView('overview')} />
        <NavItem active={activeView === 'add'} label="Add Expense" onClick={() => setActiveView('add')} />
        <NavItem active={activeView === 'analytics'} label="Analytics" onClick={() => setActiveView('analytics')} />
        {user.role === 'admin' && <NavItem active={activeView === 'users'} label="Users" onClick={() => setActiveView('users')} />}
      </nav>

      {activeView === 'overview' && (
        <>
          <section className="dashboard-grid">
            <SummaryCard label="Total Users" value={users.length} />
            <SummaryCard label="Transactions" value={expenses.length} />
            <SummaryCard label="Total Spent" value={`$${totalExpenses.toFixed(2)}`} />
          </section>

          <section className="stats-panel">
            <div className="stats-card">
              <h2>Top Spending Categories</h2>
              <div className="top-list">
                {categoryTotals.slice(0, 4).map((item) => (
                  <div key={item.category} className="top-item">
                    <span>{item.category}</span>
                    <strong>${item.amount.toFixed(2)}</strong>
                  </div>
                ))}
              </div>
            </div>
            <div className="stats-card">
              <h2>Recent Expenses</h2>
              <div className="recent-list">
                {recentExpenses.map((item) => (
                  <div key={item.id} className="recent-item">
                    <div>{item.description}</div>
                    <div>${item.amount.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="feature-grid">
            {featureList.map((feature) => (
              <FeatureCard key={feature.title} title={feature.title} description={feature.description} />
            ))}
          </section>
        </>
      )}

      {activeView === 'add' && (
        <section className="content-panel">
          <div className="section-header">
            <h2>Add a new expense</h2>
            <p>All users can add expenses. Use categories and date to keep spending organized.</p>
          </div>
          <ExpenseForm categories={categories} onAddExpense={onAddExpense} />
          <div className="expenses-table">
            <div className="expense-row header-row">
              <div>Description</div>
              <div>Category</div>
              <div>Amount</div>
              <div>Date</div>
            </div>
            {recentExpenses.map((item) => (
              <ExpenseRow key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {activeView === 'analytics' && (
        <section className="content-panel">
          <div className="section-header">
            <h2>Analytics</h2>
            <p>Choose a chart view to explore how expenses are distributed and trending over time.</p>
          </div>
          <div className="chart-tabs">
            <button className={`chart-tab ${activeChart === 'pie' ? 'active' : ''}`} onClick={() => setActiveChart('pie')}>
              Pie Chart
            </button>
            <button className={`chart-tab ${activeChart === 'bar' ? 'active' : ''}`} onClick={() => setActiveChart('bar')}>
              Bar Chart
            </button>
            <button className={`chart-tab ${activeChart === 'trend' ? 'active' : ''}`} onClick={() => setActiveChart('trend')}>
              Trend Line
            </button>
          </div>
          <div className="chart-panel">
            {activeChart === 'pie' && <ExpensePieChart data={categoryTotals} />}
            {activeChart === 'bar' && (
              <div className="bars-list">
                {categoryTotals.map((item) => (
                  <ExpenseBar key={item.category} category={item.category} amount={item.amount} maxAmount={categoryTotals[0]?.amount || 1} />
                ))}
              </div>
            )}
            {activeChart === 'trend' && <TrendLineChart monthlyTotals={monthlyTotals} />}
          </div>
        </section>
      )}

      {activeView === 'users' && (
        <section className="content-panel">
          <div className="section-header">
            <h2>User administration</h2>
            <p>This area is reserved for admin users.</p>
          </div>
          {user.role !== 'admin' ? (
            <div className="notice-card">
              <h3>Access denied</h3>
              <p>Normal users can add expenses and view analytics, but only admins can manage users.</p>
            </div>
          ) : (
            <div className="admin-card user-management">
              <div className="admin-card-body">
                <p>Manage account access and add new users quickly.</p>
                <button className="primary-button" onClick={onAddUser}>
                  Add New User
                </button>
              </div>
              <div className="user-list">
                {users.map((item) => (
                  <div key={item.id} className="user-row">
                    <span>{item.username}</span>
                    <span>{item.role}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
