document.addEventListener('DOMContentLoaded', () => {
  const balanceAmount = document.getElementById('balanceAmount');
  const transactionList = document.getElementById('transactionList');
  const fundPaystackBtn = document.getElementById('fundPaystackBtn');
  const fundFlutterwaveBtn = document.getElementById('fundFlutterwaveBtn');
  const fundModal = document.getElementById('fundModal');
  const fundProvider = document.getElementById('fundProvider');
  const fundAmountInput = document.getElementById('fundAmount');
  const confirmFundBtn = document.getElementById('confirmFundBtn');
  const cancelFundBtn = document.getElementById('cancelFundBtn');

  let currentProvider = '';

  function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser'));
  }

  function updateUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = user;
      localStorage.setItem('users', JSON.stringify(users));
    }
  }

  function displayBalance() {
    const user = getCurrentUser();
    balanceAmount.textContent = user.balance.toFixed(2);
  }

  function displayTransactions() {
    const user = getCurrentUser();
    transactionList.innerHTML = '';

    if (!user.transactions || user.transactions.length === 0) {
      transactionList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">💳</div>
          <div class="empty-state-text">No transactions yet</div>
        </div>
      `;
      return;
    }

    const sortedTransactions = [...user.transactions].sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    );

    sortedTransactions.forEach(transaction => {
      const transactionItem = document.createElement('div');
      transactionItem.className = 'transaction-item';
      
      const date = new Date(transaction.date);
      const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
      
      transactionItem.innerHTML = `
        <div>
          <div class="transaction-type">${transaction.type}</div>
          <div class="transaction-date">${formattedDate}</div>
        </div>
        <div class="transaction-amount ${transaction.isCredit ? 'credit' : 'debit'}">
          ${transaction.isCredit ? '+' : '-'}₦${Math.abs(transaction.amount).toFixed(2)}
        </div>
      `;
      
      transactionList.appendChild(transactionItem);
    });
  }

  function openFundModal(provider) {
    currentProvider = provider;
    fundProvider.textContent = `Fund via ${provider}`;
    fundAmountInput.value = '';
    fundModal.classList.remove('hidden');
  }

  function closeFundModal() {
    fundModal.classList.add('hidden');
    currentProvider = '';
  }

  fundPaystackBtn.addEventListener('click', () => openFundModal('Paystack'));
  fundFlutterwaveBtn.addEventListener('click', () => openFundModal('Flutterwave'));
  cancelFundBtn.addEventListener('click', closeFundModal);

  confirmFundBtn.addEventListener('click', () => {
    const amount = parseFloat(fundAmountInput.value);
    
    if (isNaN(amount) || amount <= 0) {
      showNotification('Please enter a valid amount');
      return;
    }

    if (amount < 100) {
      alert('Minimum funding amount is ₦100');
      showNotification('No user found with this email.');
      return;
    }

    const user = getCurrentUser();
    user.balance += amount;
    
    const transaction = {
      id: Date.now().toString(),
      type: `Funded via ${currentProvider}`,
      amount: amount,
      date: new Date().toISOString(),
      isCredit: true
    };
    
    user.transactions.push(transaction);
    updateUser(user);
    
    displayBalance();
    displayTransactions();
    closeFundModal();
    
    alert(`Successfully funded ₦${amount.toFixed(2)} via ${currentProvider}!`);
  });

  fundModal.addEventListener('click', (e) => {
    if (e.target === fundModal) {
      closeFundModal();
    }
  });

  displayBalance();
  displayTransactions();

  window.refreshWallet = function() {
    displayBalance();
    displayTransactions();
  };

  fundPaystackBtn.addEventListener('click', () => {
  console.log('Paystack button clicked');
  openFundModal('Paystack');
});

fundFlutterwaveBtn.addEventListener('click', () => {
  console.log('Flutterwave button clicked');
  openFundModal('Flutterwave');
});

});

//show notification
function showNotification(message, duration = 4000) {
  const toast = document.getElementById("miNotification");
  const messageEl = document.getElementById("miToastMessage");

  if (!toast || !messageEl) return;

  messageEl.textContent = message;
  toast.classList.remove("hidden");
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.classList.add("hidden");
    }, 400); // Wait for transition
  }, duration);
}