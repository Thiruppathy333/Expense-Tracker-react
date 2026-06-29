import { useState } from 'react';

export default function ExpenseForm({ categories, onAddExpense }) {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Misc');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!description || !amount || isNaN(Number(amount))) {
      return;
    }
    onAddExpense({
      description: description.trim(),
      category,
      amount: Number(amount),
      date,
    });
    setDescription('');
    setAmount('');
    setCategory(categories[0] || 'Misc');
  };

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label>
          Description
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Grocery shopping"
            required
          />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          Amount
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
          />
        </label>
        <label>
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>
      </div>
      <button className="primary-button" type="submit">
        Add Expense
      </button>
    </form>
  );
}
