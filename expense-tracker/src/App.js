import { useState } from 'react';
import './theme.css';
import './App.css';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { initialUsers, initialExpenses, categoryOptions } from './data';

function App() {
  const [users, setUsers] = useState(initialUsers);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [currentUser, setCurrentUser] = useState(null);
  const [loginError, setLoginError] = useState('');

  const handleLogin = ({ username, password }) => {
    const user = users.find(
      (item) => item.username === username && item.password === password
    );
    if (!user) {
      setLoginError('Invalid username or password.');
      return;
    }
    setLoginError('');
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleAddUser = () => {
    const newUserId = users.length + 1;
    const newUser = {
      id: newUserId,
      username: `newuser${newUserId}`,
      password: 'password123',
      role: 'user',
    };
    setUsers((prev) => [...prev, newUser]);
    alert(`Added ${newUser.username} with default password password123`);
  };

  const handleAddExpense = (expense) => {
    const nextId = expenses.length > 0 ? Math.max(...expenses.map((item) => item.id)) + 1 : 1;
    setExpenses((prev) => [...prev, { id: nextId, ...expense }]);
  };

  return (
    <div className="App">
      {!currentUser ? (
        <Login onLogin={handleLogin} errorMessage={loginError} />
      ) : (
        <Dashboard
          user={currentUser}
          expenses={expenses}
          users={users}
          onLogout={handleLogout}
          onAddUser={handleAddUser}
          onAddExpense={handleAddExpense}
          categories={categoryOptions}
        />
      )}
    </div>
  );
}

export default App;
