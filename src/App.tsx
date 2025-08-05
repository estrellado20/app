import React, { useState, useEffect } from 'react';
import { PlusCircle, MinusCircle, DollarSign, TrendingUp, TrendingDown, Calendar, PiggyBank, Trash2, Edit3, Check, X, RefreshCw, Clock, AlertCircle } from 'lucide-react';

const ExpenseTracker = () => {
  const [transactions, setTransactions] = useState([]);
  const [recurringExpenses, setRecurringExpenses] = useState([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('');
  const [accumulatedSavings, setAccumulatedSavings] = useState(0);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [activeTab, setActiveTab] = useState('transactions');
  const [pendingRecurring, setPendingRecurring] = useState([]);

  const categories = {
    expense: ['Alimentación', 'Transporte', 'Vivienda', 'Entretenimiento', 'Salud', 'Educación', 'Servicios', 'Otros'],
    income: ['Salario', 'Freelance', 'Inversiones', 'Ventas', 'Otros']
  };

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Filtrar transacciones del mes actual
  const currentMonthTransactions = transactions.filter(t => {
    const transactionDate = new Date(t.date);
    return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear;
  });

  // Verificar gastos recurrentes pendientes
  useEffect(() => {
    const monthKey = `${currentYear}-${currentMonth}`;
    const pending = recurringExpenses.filter(expense => {
      const alreadyAdded = transactions.some(t => 
        t.recurringId === expense.id && 
        new Date(t.date).getMonth() === currentMonth &&
        new Date(t.date).getFullYear() === currentYear
      );
      return !alreadyAdded && !expense.validatedMonths?.includes(monthKey);
    });
    setPendingRecurring(pending);
  }, [recurringExpenses, transactions, currentMonth, currentYear]);

  // Calcular totales
  const totalIncome = currentMonthTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  const addTransaction = () => {
    if (!description || !amount || !category) {
      alert('Por favor completa todos los campos');
      return;
    }

    const newTransaction = {
      id: Date.now(),
      description,
      amount: parseFloat(amount),
      type,
      category,
      date: new Date().toISOString().split('T')[0]
    };

    setTransactions([...transactions, newTransaction]);
    setDescription('');
    setAmount('');
    setCategory('');
  };

  const addRecurringExpense = () => {
    if (!description || !amount || !category) {
      alert('Por favor completa todos los campos');
      return;
    }

    const newRecurring = {
      id: Date.now(),
      description,
      amount: parseFloat(amount),
      category,
      createdDate: new Date().toISOString().split('T')[0],
      validatedMonths: []
    };

    setRecurringExpenses([...recurringExpenses, newRecurring]);
    setDescription('');
    setAmount('');
    setCategory('');
  };

  const validateRecurringExpense = (recurringExpense, customAmount = null) => {
    const monthKey = `${currentYear}-${currentMonth}`;
    
    // Agregar como transacción
    const newTransaction = {
      id: Date.now(),
      description: recurringExpense.description,
      amount: customAmount || recurringExpense.amount,
      type: 'expense',
      category: recurringExpense.category,
      date: new Date().toISOString().split('T')[0],
      recurringId: recurringExpense.id,
      isRecurring: true
    };

    setTransactions([...transactions, newTransaction]);

    // Marcar como validado para este mes
    setRecurringExpenses(prev => prev.map(expense => 
      expense.id === recurringExpense.id 
        ? { ...expense, validatedMonths: [...(expense.validatedMonths || []), monthKey] }
        : expense
    ));

    // Remover de pendientes
    setPendingRecurring(prev => prev.filter(p => p.id !== recurringExpense.id));
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const deleteRecurringExpense = (id) => {
    setRecurringExpenses(recurringExpenses.filter(r => r.id !== id));
    // También eliminar transacciones relacionadas si se desea
    // setTransactions(transactions.filter(t => t.recurringId !== id));
  };

  const startEditing = (transaction) => {
    setEditingId(transaction.id);
    setEditValues({
      description: transaction.description,
      amount: transaction.amount,
      category: transaction.category
    });
  };

  const startEditingRecurring = (expense) => {
    setEditingId(expense.id);
    setEditValues({
      description: expense.description,
      amount: expense.amount,
      category: expense.category
    });
  };

  const saveEdit = (id) => {
    if (activeTab === 'transactions') {
      setTransactions(transactions.map(t => 
        t.id === id 
          ? { ...t, ...editValues, amount: parseFloat(editValues.amount) }
          : t
      ));
    } else {
      setRecurringExpenses(recurringExpenses.map(r => 
        r.id === id 
          ? { ...r, ...editValues, amount: parseFloat(editValues.amount) }
          : r
      ));
    }
    setEditingId(null);
    setEditValues({});
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValues({});
  };

  const transferToSavings = () => {
    if (balance > 0) {
      setAccumulatedSavings(prev => prev + balance);
      
      const transferTransaction = {
        id: Date.now(),
        description: `Transferencia automática - Excedente ${monthNames[currentMonth]} ${currentYear}`,
        amount: balance,
        type: 'expense',
        category: 'Ahorro',
        date: new Date().toISOString().split('T')[0]
      };
      
      setTransactions([...transactions, transferTransaction]);
      alert(`Se transfirieron $${balance.toFixed(2)} a tu cuenta de ahorros`);
    } else {
      alert('No hay excedente para transferir este mes');
    }
  };

  const changeMonth = (direction) => {
    if (direction === 'next') {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    } else {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    }
  };

  const RecurringExpenseCard = ({ expense, isPending = false }) => (
    <div className={`p-4 rounded-lg border-l-4 ${isPending ? 'bg-yellow-50 border-yellow-400' : 'bg-blue-50 border-blue-400'}`}>
      {editingId === expense.id ? (
        <div className="space-y-2">
          <input
            type="text"
            value={editValues.description}
            onChange={(e) => setEditValues({...editValues, description: e.target.value})}
            className="w-full p-2 border rounded"
          />
          <input
            type="number"
            value={editValues.amount}
            onChange={(e) => setEditValues({...editValues, amount: e.target.value})}
            className="w-full p-2 border rounded"
          />
          <select
            value={editValues.category}
            onChange={(e) => setEditValues({...editValues, category: e.target.value})}
            className="w-full p-2 border rounded"
          >
            {categories.expense.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              onClick={() => saveEdit(expense.id)}
              className="flex items-center gap-1 px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={cancelEdit}
              className="flex items-center gap-1 px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="font-medium text-gray-800">
                {expense.description}
              </span>
              <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                {expense.category}
              </span>
              {isPending && (
                <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-1 rounded">
                  Pendiente
                </span>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg text-blue-600">
              ${expense.amount.toFixed(2)}
            </span>
            
            {isPending ? (
              <button
                onClick={() => validateRecurringExpense(expense)}
                className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
              >
                Validar
              </button>
            ) : (
              <>
                <button
                  onClick={() => startEditingRecurring(expense)}
                  className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => deleteRecurringExpense(expense.id)}
                  className="p-1 text-red-600 hover:bg-red-100 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <DollarSign className="text-green-600" />
              Control Financiero
            </h1>
            <div className="flex items-center gap-4">
              <button
                onClick={() => changeMonth('prev')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ←
              </button>
              <div className="flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-lg">
                <Calendar className="w-5 h-5 text-indigo-600" />
                <span className="font-medium text-indigo-800">
                  {monthNames[currentMonth]} {currentYear}
                </span>
              </div>
              <button
                onClick={() => changeMonth('next')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                →
              </button>
            </div>
          </div>

          {/* Pending Recurring Expenses Alert */}
          {pendingRecurring.length > 0 && (
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2 text-yellow-800">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">
                  Tienes {pendingRecurring.length} gasto{pendingRecurring.length > 1 ? 's' : ''} recurrente{pendingRecurring.length > 1 ? 's' : ''} pendiente{pendingRecurring.length > 1 ? 's' : ''} de validar
                </span>
              </div>
            </div>
          )}

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-green-50 rounded-xl p-4 border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-700 text-sm font-medium">Ingresos</p>
                  <p className="text-2xl font-bold text-green-800">${totalIncome.toFixed(2)}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </div>

            <div className="bg-red-50 rounded-xl p-4 border border-red-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-700 text-sm font-medium">Gastos</p>
                  <p className="text-2xl font-bold text-red-800">${totalExpenses.toFixed(2)}</p>
                </div>
                <TrendingDown className="w-8 h-8 text-red-600" />
              </div>
            </div>

            <div className={`${balance >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'} rounded-xl p-4 border`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`${balance >= 0 ? 'text-blue-700' : 'text-orange-700'} text-sm font-medium`}>Balance</p>
                  <p className={`text-2xl font-bold ${balance >= 0 ? 'text-blue-800' : 'text-orange-800'}`}>
                    ${balance.toFixed(2)}
                  </p>
                </div>
                <DollarSign className={`w-8 h-8 ${balance >= 0 ? 'text-blue-600' : 'text-orange-600'}`} />
              </div>
            </div>

            <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-700 text-sm font-medium">Ahorros Acumulados</p>
                  <p className="text-2xl font-bold text-purple-800">${accumulatedSavings.toFixed(2)}</p>
                </div>
                <PiggyBank className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Transfer Button */}
          {balance > 0 && (
            <div className="mt-4 text-center">
              <button
                onClick={transferToSavings}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 mx-auto shadow-lg"
              >
                <PiggyBank className="w-5 h-5" />
                Transferir Excedente a Ahorros (${balance.toFixed(2)})
              </button>
            </div>
          )}
        </div>

        {/* Pending Recurring Expenses */}
        {pendingRecurring.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-yellow-600" />
              Gastos Recurrentes Pendientes
            </h2>
            <div className="space-y-3">
              {pendingRecurring.map(expense => (
                <RecurringExpenseCard key={expense.id} expense={expense} isPending={true} />
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-t-2xl shadow-xl">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('transactions')}
              className={`flex-1 py-4 px-6 font-medium transition-colors ${
                activeTab === 'transactions'
                  ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-500'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Transacciones
            </button>
            <button
              onClick={() => setActiveTab('recurring')}
              className={`flex-1 py-4 px-6 font-medium transition-colors ${
                activeTab === 'recurring'
                  ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-500'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Gastos Recurrentes
              </div>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Add Transaction/Recurring Form */}
          <div className="bg-white rounded-b-2xl lg:rounded-bl-2xl lg:rounded-br-none shadow-xl p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {activeTab === 'transactions' ? 'Agregar Transacción' : 'Agregar Gasto Recurrente'}
            </h2>
            
            <div className="space-y-4">
              {activeTab === 'transactions' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setType('income')}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                      type === 'income'
                        ? 'bg-green-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <PlusCircle className="inline w-4 h-4 mr-2" />
                    Ingreso
                  </button>
                  <button
                    onClick={() => setType('expense')}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                      type === 'expense'
                        ? 'bg-red-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <MinusCircle className="inline w-4 h-4 mr-2" />
                    Gasto
                  </button>
                </div>
              )}

              <input
                type="text"
                placeholder="Descripción"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />

              <input
                type="number"
                placeholder="Cantidad"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Seleccionar categoría</option>
                {(activeTab === 'transactions' ? categories[type] : categories.expense).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <button
                onClick={activeTab === 'transactions' ? addTransaction : addRecurringExpense}
                className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white py-3 rounded-lg font-medium transition-all duration-200 shadow-lg"
              >
                {activeTab === 'transactions' ? 'Agregar Transacción' : 'Agregar Gasto Recurrente'}
              </button>
            </div>
          </div>

          {/* List */}
          <div className="bg-white rounded-b-2xl lg:rounded-br-2xl lg:rounded-bl-none shadow-xl p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {activeTab === 'transactions' 
                ? `Transacciones - ${monthNames[currentMonth]} ${currentYear}`
                : 'Gastos Recurrentes Configurados'
              }
            </h2>
            
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {activeTab === 'transactions' ? (
                currentMonthTransactions.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No hay transacciones este mes</p>
                ) : (
                  currentMonthTransactions.map(transaction => (
                    <div
                      key={transaction.id}
                      className={`p-4 rounded-lg border-l-4 ${
                        transaction.type === 'income'
                          ? 'bg-green-50 border-green-400'
                          : transaction.isRecurring
                          ? 'bg-purple-50 border-purple-400'
                          : 'bg-red-50 border-red-400'
                      }`}
                    >
                      {editingId === transaction.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editValues.description}
                            onChange={(e) => setEditValues({...editValues, description: e.target.value})}
                            className="w-full p-2 border rounded"
                          />
                          <input
                            type="number"
                            value={editValues.amount}
                            onChange={(e) => setEditValues({...editValues, amount: e.target.value})}
                            className="w-full p-2 border rounded"
                          />
                          <select
                            value={editValues.category}
                            onChange={(e) => setEditValues({...editValues, category: e.target.value})}
                            className="w-full p-2 border rounded"
                          >
                            {categories[transaction.type].map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                          <div className="flex gap-2">
                            <button
                              onClick={() => saveEdit(transaction.id)}
                              className="flex items-center gap-1 px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="flex items-center gap-1 px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              {transaction.isRecurring && <RefreshCw className="w-4 h-4 text-purple-600" />}
                              <span className="font-medium text-gray-800">
                                {transaction.description}
                              </span>
                              <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                                {transaction.category}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600">{transaction.date}</p>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-bold text-lg ${
                                transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                              }`}
                            >
                              {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                            </span>
                            
                            <button
                              onClick={() => startEditing(transaction)}
                              className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            
                            <button
                              onClick={() => deleteTransaction(transaction.id)}
                              className="p-1 text-red-600 hover:bg-red-100 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )
              ) : (
                recurringExpenses.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No hay gastos recurrentes configurados</p>
                ) : (
                  recurringExpenses.map(expense => (
                    <RecurringExpenseCard key={expense.id} expense={expense} />
                  ))
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseTracker;