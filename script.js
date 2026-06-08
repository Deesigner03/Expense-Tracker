/**
 * ============================================================
 * NairaTrack — Expense Tracker Application
 * ============================================================
 * A clean, state-driven expense tracker for managing daily
 * spending in Nigerian Naira. Uses a single source of truth
 * (expenses array) with render functions for the UI.
 * ============================================================
 */

(function () {
  'use strict';

  // ==================== STATE ====================
  /**
   * Application state — single source of truth.
   * Each expense object has: { id: string, name: string, amount: number }
   */
  let expenses = [];

  // ==================== DOM REFERENCES ====================
  const form = document.getElementById('expense-form');
  const nameInput = document.getElementById('expense-name');
  const amountInput = document.getElementById('expense-amount');
  const nameError = document.getElementById('name-error');
  const amountError = document.getElementById('amount-error');
  const expenseList = document.getElementById('expense-list');
  const emptyState = document.getElementById('empty-state');
  const totalAmountEl = document.getElementById('total-amount');
  const expenseCountEl = document.getElementById('expense-count');
  const clearAllBtn = document.getElementById('clear-all-btn');
  const toastContainer = document.getElementById('toast-container');

  // ==================== UTILITY FUNCTIONS ====================

  /**
   * Generates a unique ID for each expense.
   * Uses timestamp + random string for collision avoidance.
   */
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
  }

  /**
   * Formats a number as Nigerian Naira currency.
   * e.g., 2500 → "₦2,500.00"
   * @param {number} amount — The raw number to format.
   * @returns {string} — Formatted currency string.
   */
  function formatNaira(amount) {
    return '₦' + amount.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  /**
   * Calculates the total of all expenses in state.
   * @returns {number} — Sum of all expense amounts.
   */
  function calculateTotal() {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  // ==================== VALIDATION ====================

  /**
   * Validates form inputs and displays inline error messages.
   * Returns the cleaned values if valid, or null if invalid.
   * @returns {{ name: string, amount: number } | null}
   */
  function validateInputs() {
    let isValid = true;
    const name = nameInput.value.trim();
    const amountRaw = amountInput.value.trim();

    // Reset previous errors
    clearErrors();

    // Validate name
    if (!name) {
      showFieldError(nameInput, nameError, 'Please enter an expense name.');
      isValid = false;
    } else if (name.length < 2) {
      showFieldError(nameInput, nameError, 'Name must be at least 2 characters.');
      isValid = false;
    }

    // Validate amount
    if (!amountRaw) {
      showFieldError(amountInput, amountError, 'Please enter an amount.');
      isValid = false;
    } else {
      const amount = parseFloat(amountRaw);
      if (isNaN(amount)) {
        showFieldError(amountInput, amountError, 'Please enter a valid number.');
        isValid = false;
      } else if (amount <= 0) {
        showFieldError(amountInput, amountError, 'Amount must be greater than zero.');
        isValid = false;
      } else if (amount > 999999999) {
        showFieldError(amountInput, amountError, 'Amount is too large.');
        isValid = false;
      }
    }

    if (!isValid) return null;

    return { name, amount: parseFloat(amountRaw) };
  }

  /**
   * Shows an inline validation error on a specific field.
   */
  function showFieldError(input, errorEl, message) {
    input.classList.add('input-error');
    errorEl.textContent = message;
  }

  /**
   * Clears all validation errors from the form.
   */
  function clearErrors() {
    nameInput.classList.remove('input-error');
    amountInput.classList.remove('input-error');
    nameError.textContent = '';
    amountError.textContent = '';
  }

  // ==================== TOAST NOTIFICATIONS ====================

  /**
   * Shows a brief toast notification at the bottom of the screen.
   * @param {string} message — The text to display.
   * @param {'success' | 'error'} type — Visual style of the toast.
   */
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-dot"></span>${message}`;
    toastContainer.appendChild(toast);

    // Auto-dismiss after 2.5 seconds
    setTimeout(() => {
      toast.classList.add('toast-out');
      toast.addEventListener('animationend', () => toast.remove());
    }, 2500);
  }

  // ==================== RENDER FUNCTIONS ====================

  /**
   * Updates the summary card (total amount and expense count).
   * Adds a brief "pulse" animation when the total changes.
   */
  function renderSummary() {
    const total = calculateTotal();
    const count = expenses.length;

    totalAmountEl.textContent = formatNaira(total);
    expenseCountEl.textContent = `${count} expense${count !== 1 ? 's' : ''} recorded`;

    // Animate the total amount on update
    totalAmountEl.classList.add('updating');
    setTimeout(() => totalAmountEl.classList.remove('updating'), 300);
  }

  /**
   * Toggles the empty state and "Clear All" button visibility
   * based on whether expenses exist in state.
   */
  function renderEmptyState() {
    const hasExpenses = expenses.length > 0;
    emptyState.classList.toggle('hidden', hasExpenses);
    clearAllBtn.style.display = hasExpenses ? 'inline-block' : 'none';
  }

  /**
   * Creates the DOM element for a single expense item.
   * @param {{ id: string, name: string, amount: number }} expense
   * @returns {HTMLLIElement}
   */
  function createExpenseElement(expense) {
    const li = document.createElement('li');
    li.className = 'expense-item';
    li.dataset.id = expense.id;
    li.setAttribute('role', 'listitem');

    li.innerHTML = `
      <div class="expense-info">
        <span class="expense-name" title="${escapeHtml(expense.name)}">${escapeHtml(expense.name)}</span>
        <span class="expense-amount">${formatNaira(expense.amount)}</span>
      </div>
      <button class="btn-delete" aria-label="Delete ${escapeHtml(expense.name)}" data-id="${expense.id}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
          <path d="M10 11v6"/>
          <path d="M14 11v6"/>
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
        </svg>
      </button>
    `;

    return li;
  }

  /**
   * Escapes HTML entities to prevent XSS in user-generated content.
   * @param {string} str — Raw string to escape.
   * @returns {string} — Safe HTML string.
   */
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  // ==================== CORE ACTIONS ====================

  /**
   * Adds a new expense to state, updates the UI, and resets the form.
   * This is the main "create" action.
   */
  function addExpense(name, amount) {
    const expense = {
      id: generateId(),
      name: name,
      amount: amount,
    };

    // Update state
    expenses.push(expense);

    // Persist to localStorage
    saveToStorage();

    // Update UI
    const el = createExpenseElement(expense);
    expenseList.prepend(el); // Newest items appear at the top
    renderSummary();
    renderEmptyState();

    // Reset form
    form.reset();
    clearErrors();
    nameInput.focus();

    // Toast feedback
    showToast(`Added "${name}" — ${formatNaira(amount)}`);
  }

  /**
   * Removes an expense from state and animates its removal from the DOM.
   * @param {string} id — The unique ID of the expense to delete.
   */
  function deleteExpense(id) {
    // Find the element first for animation
    const el = expenseList.querySelector(`[data-id="${id}"]`);
    if (!el) return;

    // Animate out
    el.classList.add('removing');

    el.addEventListener('animationend', () => {
      // Update state — filter out the deleted expense
      expenses = expenses.filter((exp) => exp.id !== id);

      // Persist
      saveToStorage();

      // Remove from DOM
      el.remove();

      // Update UI
      renderSummary();
      renderEmptyState();
    });

    // Find the expense name for the toast
    const expense = expenses.find((exp) => exp.id === id);
    if (expense) {
      showToast(`Removed "${expense.name}"`, 'error');
    }
  }

  /**
   * Clears all expenses from state and the DOM.
   */
  function clearAllExpenses() {
    if (expenses.length === 0) return;

    // Animate all items out with staggered delay
    const items = expenseList.querySelectorAll('.expense-item');
    items.forEach((item, index) => {
      setTimeout(() => {
        item.classList.add('removing');
      }, index * 50);
    });

    // Wait for animations, then clear
    setTimeout(() => {
      expenses = [];
      saveToStorage();
      expenseList.innerHTML = '';
      renderSummary();
      renderEmptyState();
      showToast('All expenses cleared', 'error');
    }, items.length * 50 + 350);
  }

  // ==================== PERSISTENCE (localStorage) ====================

  /** Key used for localStorage */
  const STORAGE_KEY = 'nairatrack_expenses';

  /**
   * Saves the current expenses array to localStorage.
   */
  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch (e) {
      // localStorage might be full or unavailable — fail silently
      console.warn('Could not save to localStorage:', e);
    }
  }

  /**
   * Loads expenses from localStorage on app initialization.
   * Validates the data structure before accepting it.
   */
  function loadFromStorage() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return;

      const parsed = JSON.parse(data);

      // Validate that it's an array of properly shaped objects
      if (
        Array.isArray(parsed) &&
        parsed.every(
          (item) =>
            typeof item.id === 'string' &&
            typeof item.name === 'string' &&
            typeof item.amount === 'number' &&
            item.amount > 0
        )
      ) {
        expenses = parsed;
      }
    } catch (e) {
      console.warn('Could not load from localStorage:', e);
    }
  }

  // ==================== EVENT HANDLERS ====================

  /** Handle form submission */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const result = validateInputs();
    if (result) {
      addExpense(result.name, result.amount);
    }
  });

  /** Handle delete button clicks via event delegation on the list */
  expenseList.addEventListener('click', function (e) {
    const deleteBtn = e.target.closest('.btn-delete');
    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      deleteExpense(id);
    }
  });

  /** Handle "Clear All" button */
  clearAllBtn.addEventListener('click', function () {
    clearAllExpenses();
  });

  /** Clear field errors on input (live feedback) */
  nameInput.addEventListener('input', function () {
    if (nameInput.classList.contains('input-error')) {
      nameInput.classList.remove('input-error');
      nameError.textContent = '';
    }
  });

  amountInput.addEventListener('input', function () {
    if (amountInput.classList.contains('input-error')) {
      amountInput.classList.remove('input-error');
      amountError.textContent = '';
    }
  });

  // ==================== INITIALIZATION ====================

  /**
   * Bootstraps the application on page load.
   * Loads persisted data, renders the initial UI, and hydrates the list.
   */
  function init() {
    loadFromStorage();

    // Render existing expenses into the list (newest first)
    const reversed = [...expenses].reverse();
    reversed.forEach((expense) => {
      const el = createExpenseElement(expense);
      expenseList.appendChild(el);
    });

    renderSummary();
    renderEmptyState();
  }

  init();
})();
