/**
 * Personal Financial Budget Planner - Interactive Application Engine
 * Contains premium client-side interactivity, state management, and real-time updates.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. APPLICATION STATE
  // ==========================================
  const state = {
    totalBalance: 24850.00,
    monthlyExpenses: 3480.00,
    debts: {
      'credit-card': { name: 'Credit Card Balance', balance: 2400.00, initial: 2400.00 },
      'student-loan': { name: 'Student Loan', balance: 12000.00, initial: 12000.00 },
      'auto-loan': { name: 'Auto Loan', balance: 8500.00, initial: 8500.00 },
      'mortgage': { name: 'Home Mortgage', balance: 185000.00, initial: 185000.00 }
    }
  };

  // Synchronize state with DOM initial values if present
  const totalBalanceElement = document.getElementById('total-balance-value');
  const monthlyExpensesElement = document.getElementById('monthly-expenses-value');

  if (totalBalanceElement) {
    const rawVal = parseFloat(totalBalanceElement.textContent.replace(/[^0-9.-]/g, ''));
    if (!isNaN(rawVal)) state.totalBalance = rawVal;
  }

  if (monthlyExpensesElement) {
    const rawVal = parseFloat(monthlyExpensesElement.textContent.replace(/[^0-9.-]/g, ''));
    if (!isNaN(rawVal)) state.monthlyExpenses = rawVal;
  }

  // ==========================================
  // 2. HELPER FUNCTIONS
  // ==========================================
  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  function formatDate(date) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  }

  // Beautiful visual Toast Notifications
  function showToast(message, type = 'success') {
    const container = document.body;
    const toast = document.createElement('div');
    toast.className = `payment-toast ${type}`;
    
    let emoji = '🎉';
    if (type === 'warning') emoji = '⚠️';
    if (type === 'info') emoji = 'ℹ️';
    
    toast.innerHTML = `
      <span aria-hidden="true">${emoji}</span>
      <div class="toast-message">${message}</div>
    `;
    
    container.appendChild(toast);
    
    // Smooth removal
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px) translateX(0)';
      toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3600);
  }

  // ==========================================
  // 3. DEBT PAYMENT PROCESSOR
  // ==========================================
  const debtForm = document.getElementById('debt-payment-form');
  const resultPanel = document.getElementById('debt-result-panel');
  const submitBtn = document.getElementById('submit-debt-payment');

  if (debtForm) {
    debtForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const debtAccountInput = document.getElementById('debt-account');
      const debtOutstandingInput = document.getElementById('debt-outstanding-amount');
      const payAmountInput = document.getElementById('debt-pay-amount');
      const moneyProvidedInput = document.getElementById('debt-money-provided');
      
      if (!debtAccountInput || !debtOutstandingInput || !payAmountInput || !moneyProvidedInput) return;
      
      const debtName = debtAccountInput.value.trim();
      const outstandingBalance = parseFloat(debtOutstandingInput.value);
      const amountToPay = parseFloat(payAmountInput.value);
      const moneyProvided = parseFloat(moneyProvidedInput.value);
      
      // Form Validations
      if (!debtName) {
        showToast('Please enter a valid debt account name.', 'warning');
        return;
      }

      if (isNaN(outstandingBalance) || outstandingBalance <= 0) {
        showToast('Please enter a valid positive outstanding balance.', 'warning');
        return;
      }

      if (isNaN(amountToPay) || amountToPay <= 0 || isNaN(moneyProvided) || moneyProvided <= 0) {
        showToast('Please enter valid positive numbers for the payments.', 'warning');
        return;
      }

      if (moneyProvided < amountToPay) {
        showToast('Money provided is less than the target payment amount. Please enter sufficient funds.', 'warning');
        return;
      }

      // Cap target payment to actual outstanding debt balance
      let finalTargetPayment = amountToPay;
      if (amountToPay > outstandingBalance) {
        finalTargetPayment = outstandingBalance;
        showToast(`Payment capped at remaining outstanding debt of ${formatCurrency(outstandingBalance)}.`, 'info');
      }

      // Recalculate change with capped payment
      const change = moneyProvided - finalTargetPayment;

      // Premium visual feedback: Simulated processing spinner
      const originalBtnHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="spinner" width="20" height="20" viewBox="0 0 50 50" style="animation: rotate 1.5s linear infinite; margin-right: 8px; display: inline-block; vertical-align: middle;">
          <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="80, 200" stroke-linecap="round"></circle>
        </svg>
        Verifying Funds...
      `;

      // CSS keyframe injector for spinner
      if (!document.getElementById('spinner-styles')) {
        const style = document.createElement('style');
        style.id = 'spinner-styles';
        style.innerHTML = `
          @keyframes rotate { 100% { transform: rotate(360deg); } }
        `;
        document.head.appendChild(style);
      }

      setTimeout(() => {
        submitBtn.innerHTML = `💸 Settle Balance...`;
        
        setTimeout(() => {
          // Process updates
          const previousOutstanding = outstandingBalance;
          const newOutstanding = previousOutstanding - finalTargetPayment;
          
          // Deduct from local state
          state.totalBalance -= finalTargetPayment;
          state.monthlyExpenses += finalTargetPayment;

          // Update Dashboard Summary Card values
          if (totalBalanceElement) {
            totalBalanceElement.textContent = formatCurrency(state.totalBalance);
          }
          if (monthlyExpensesElement) {
            monthlyExpensesElement.textContent = formatCurrency(state.monthlyExpenses);
          }

          // Update outstanding balance input field
          debtOutstandingInput.value = newOutstanding.toFixed(2);

          // Render Results Panel
          if (resultPanel) {
            resultPanel.style.display = 'flex';
            
            const badge = document.getElementById('debt-status-badge');
            const appliedVal = document.getElementById('result-applied-payment');
            const changeVal = document.getElementById('result-change-returned');
            const remainingVal = document.getElementById('result-remaining-debt');

            // Set badge status classes and text
            if (badge) {
              if (newOutstanding === 0) {
                badge.className = 'result-status-badge success';
                badge.textContent = 'Fully Cleared! 🎉';
              } else {
                badge.className = 'result-status-badge partial';
                badge.textContent = 'Partial Payment 👍';
              }
            }

            if (appliedVal) appliedVal.textContent = formatCurrency(finalTargetPayment);
            if (changeVal) changeVal.textContent = formatCurrency(change);
            if (remainingVal) {
              remainingVal.textContent = formatCurrency(newOutstanding);
              if (newOutstanding === 0) {
                remainingVal.className = 'result-value positive';
              } else {
                remainingVal.className = 'result-value warning';
              }
            }
          }

          // Inject transaction row in ledger
          const transactionHistoryBody = document.getElementById('transaction-history-body');
          if (transactionHistoryBody) {
            const tr = document.createElement('tr');
            
            const dateStr = formatDate(new Date());
            const desc = `Paid off ${debtName}`;
            
            tr.innerHTML = `
              <td data-label="Date">${dateStr}</td>
              <td data-label="Description">${desc}</td>
              <td data-label="Category"><span class="category-badge" style="background-color: var(--color-danger-bg); color: var(--color-danger); border-color: rgba(239, 68, 68, 0.15);">Debt</span></td>
              <td data-label="Amount" class="amount-text negative">-${formatCurrency(finalTargetPayment)}</td>
            `;
            
            // Insert at the top of the transaction history body
            transactionHistoryBody.insertBefore(tr, transactionHistoryBody.firstChild);

            // Cap the table rows at 7 to keep layout neat and modern
            if (transactionHistoryBody.children.length > 7) {
              transactionHistoryBody.removeChild(transactionHistoryBody.lastChild);
            }
          }

          // Success notification
          if (newOutstanding === 0) {
            showToast(`Awesome! You have completely cleared your ${debtName}! 🏆`, 'success');
          } else {
            showToast(`Processed payment of ${formatCurrency(finalTargetPayment)} towards ${debtName}!`, 'success');
          }

          // Reset buttons and input fields
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
          payAmountInput.value = '';
          moneyProvidedInput.value = '';

          // If fully settled, clear debt name and balance fields too
          if (newOutstanding === 0) {
            debtAccountInput.value = '';
            debtOutstandingInput.value = '';
          }

        }, 400);
      }, 500);
    });
  }
});
