/**
 * User Management Dashboard - Frontend JavaScript
 *
 * Handles:
 * - Fetching and displaying users
 * - Creating, updating, and deleting users via the REST API
 * - Form validation and UI feedback (notifications, modal, errors)
 */

(() => {
  'use strict';

  // -----------------------------
  // Configuration
  // -----------------------------
  const API_BASE_URL = '/api/users';
  const HEALTH_URL = '/api/health';

  // -----------------------------
  // State
  // -----------------------------
  let users = [];
  let editingUserId = null;
  let pendingDeleteId = null;

  // -----------------------------
  // DOM Elements
  // -----------------------------
  const userForm = document.getElementById('userForm');
  const userIdInput = document.getElementById('userId');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const ageInput = document.getElementById('age');

  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const ageError = document.getElementById('ageError');

  const formTitle = document.getElementById('formTitle');
  const formSubtitle = document.getElementById('formSubtitle');
  const formModeBadge = document.getElementById('formModeBadge');
  const submitBtn = document.getElementById('submitBtn');
  const submitBtnText = document.getElementById('submitBtnText');
  const cancelBtn = document.getElementById('cancelBtn');

  const usersTableBody = document.getElementById('usersTableBody');
  const emptyState = document.getElementById('emptyState');
  const emptyTitle = document.getElementById('emptyTitle');
  const emptyMessage = document.getElementById('emptyMessage');
  const totalUsersEl = document.getElementById('totalUsers');
  const tableSummary = document.getElementById('tableSummary');
  const searchInput = document.getElementById('searchInput');
  const refreshBtn = document.getElementById('refreshBtn');

  const apiStatus = document.getElementById('apiStatus');
  const statusText = apiStatus.querySelector('.status-text');

  const notificationContainer = document.getElementById('notificationContainer');

  const deleteModal = document.getElementById('deleteModal');
  const deleteModalMessage = document.getElementById('deleteModalMessage');
  const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

  // -----------------------------
  // Utility Functions
  // -----------------------------

  /**
   * Escape HTML to prevent unsafe content from being injected into the table.
   */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Format an ISO date string into a readable format.
   */
  function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '-';

    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  /**
   * Show a toast notification.
   */
  function showNotification(message, type = 'info', title) {
    const titles = {
      success: 'Success',
      error: 'Error',
      info: 'Info'
    };

    const icons = {
      success: '&#10003;',
      error: '&#10007;',
      info: 'i'
    };

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <div class="notification-icon">${icons[type] || icons.info}</div>
      <div class="notification-content">
        <p class="notification-title">${escapeHtml(title || titles[type] || 'Notice')}</p>
        <p class="notification-message">${escapeHtml(message)}</p>
      </div>
      <button type="button" class="notification-close" aria-label="Close notification">&times;</button>
    `;

    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => removeNotification(notification));

    notificationContainer.appendChild(notification);

    // Auto-remove after 4 seconds.
    setTimeout(() => removeNotification(notification), 4000);
  }

  function removeNotification(notification) {
    if (!notification || notification.classList.contains('hiding')) return;
    notification.classList.add('hiding');
    notification.addEventListener('animationend', () => notification.remove(), { once: true });
  }

  /**
   * Set the API status badge.
   */
  function setApiStatus(isOnline, message) {
    apiStatus.classList.toggle('online', isOnline);
    apiStatus.classList.toggle('offline', !isOnline);
    statusText.textContent = message;
  }

  /**
   * Make an API request and handle JSON parsing/errors consistently.
   */
  async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });

    // Safely parse JSON (some error responses may not be JSON).
    let data = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { success: response.ok, message: text || 'Unexpected server response.' };
    }

    if (!response.ok) {
      const error = new Error(data.message || 'Request failed.');
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  // -----------------------------
  // Validation
  // -----------------------------

  function clearFieldErrors() {
    nameError.textContent = '';
    emailError.textContent = '';
    ageError.textContent = '';
    nameInput.classList.remove('input-error');
    emailInput.classList.remove('input-error');
    ageInput.classList.remove('input-error');
  }

  function showFieldError(field, message) {
    if (field === 'name') {
      nameError.textContent = message;
      nameInput.classList.add('input-error');
    } else if (field === 'email') {
      emailError.textContent = message;
      emailInput.classList.add('input-error');
    } else if (field === 'age') {
      ageError.textContent = message;
      ageInput.classList.add('input-error');
    }
  }

  function validateForm() {
    clearFieldErrors();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const ageValue = ageInput.value.trim();
    const age = Number(ageValue);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let isValid = true;

    if (!name) {
      showFieldError('name', 'Name is required.');
      isValid = false;
    }

    if (!email) {
      showFieldError('email', 'Email is required.');
      isValid = false;
    } else if (!emailRegex.test(email)) {
      showFieldError('email', 'Please enter a valid email address.');
      isValid = false;
    }

    if (!ageValue) {
      showFieldError('age', 'Age is required.');
      isValid = false;
    } else if (Number.isNaN(age) || !Number.isInteger(age) || age <= 0) {
      showFieldError('age', 'Age must be a positive whole number.');
      isValid = false;
    } else if (age > 150) {
      showFieldError('age', 'Please enter a realistic age (150 or less).');
      isValid = false;
    }

    return {
      isValid,
      data: {
        name,
        email,
        age
      }
    };
  }

  // -----------------------------
  // Rendering
  // -----------------------------

  function getFilteredUsers() {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) return users;

    return users.filter((user) => {
      const name = String(user.name || '').toLowerCase();
      const email = String(user.email || '').toLowerCase();
      return name.includes(query) || email.includes(query);
    });
  }

  function renderUsers() {
    const filteredUsers = getFilteredUsers();
    usersTableBody.innerHTML = '';

    totalUsersEl.textContent = String(users.length);

    if (filteredUsers.length === 0) {
      emptyState.style.display = 'block';

      if (users.length === 0) {
        emptyTitle.textContent = 'No users yet';
        emptyMessage.textContent = 'Add your first user using the form on the left.';
        tableSummary.textContent = 'Showing 0 users';
      } else {
        emptyTitle.textContent = 'No matching users';
        emptyMessage.textContent = 'Try a different search term to find a user.';
        tableSummary.textContent = `Showing 0 of ${users.length} users`;
      }
      return;
    }

    emptyState.style.display = 'none';

    filteredUsers.forEach((user) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="id-cell">#${escapeHtml(user.id)}</td>
        <td class="name-cell">${escapeHtml(user.name)}</td>
        <td class="email-cell">${escapeHtml(user.email)}</td>
        <td class="age-cell">${escapeHtml(user.age)}</td>
        <td class="date-cell">${escapeHtml(formatDate(user.createdAt))}</td>
        <td class="actions-cell">
          <div class="table-actions">
            <button type="button" class="action-btn action-btn-edit" data-action="edit" data-id="${escapeHtml(user.id)}" aria-label="Edit ${escapeHtml(user.name)}">
              Edit
            </button>
            <button type="button" class="action-btn action-btn-delete" data-action="delete" data-id="${escapeHtml(user.id)}" aria-label="Delete ${escapeHtml(user.name)}">
              Delete
            </button>
          </div>
        </td>
      `;
      usersTableBody.appendChild(row);
    });

    const count = filteredUsers.length;
    const total = users.length;
    tableSummary.textContent =
      count === total
        ? `Showing ${total} user${total === 1 ? '' : 's'}`
        : `Showing ${count} of ${total} user${total === 1 ? '' : 's'}`;
  }

  function setLoadingState(isLoading) {
    if (isLoading) {
      usersTableBody.innerHTML = `
        <tr class="loading-row">
          <td colspan="6">Loading users...</td>
        </tr>
      `;
      emptyState.style.display = 'none';
    }
  }

  // -----------------------------
  // Form Mode (Create / Edit)
  // -----------------------------

  function resetForm() {
    userForm.reset();
    userIdInput.value = '';
    editingUserId = null;
    clearFieldErrors();

    formTitle.textContent = 'Add New User';
    formSubtitle.textContent = 'Fill in the details below to create a new user record.';
    formModeBadge.textContent = 'New';
    formModeBadge.classList.remove('editing');
    submitBtnText.textContent = 'Add User';
    submitBtn.querySelector('.btn-icon').textContent = '+';
    cancelBtn.style.display = 'none';
  }

  function startEditUser(userId) {
    const user = users.find((u) => u.id === userId);
    if (!user) {
      showNotification('User not found. Please refresh the list.', 'error');
      return;
    }

    editingUserId = user.id;
    userIdInput.value = String(user.id);
    nameInput.value = user.name;
    emailInput.value = user.email;
    ageInput.value = user.age;

    clearFieldErrors();

    formTitle.textContent = 'Edit User';
    formSubtitle.textContent = `Update the details for ${user.name} (ID: ${user.id}).`;
    formModeBadge.textContent = 'Editing';
    formModeBadge.classList.add('editing');
    submitBtnText.textContent = 'Update User';
    submitBtn.querySelector('.btn-icon').textContent = '&#9998;';
    cancelBtn.style.display = 'inline-flex';

    // On smaller screens, bring the form into view for convenience.
    if (window.innerWidth < 1024) {
      document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    nameInput.focus();
  }

  // -----------------------------
  // API Actions
  // -----------------------------

  async function checkApiHealth() {
    try {
      await apiRequest(HEALTH_URL);
      setApiStatus(true, 'API Connected');
    } catch (error) {
      setApiStatus(false, 'API Offline');
    }
  }

  async function loadUsers() {
    setLoadingState(true);
    try {
      const result = await apiRequest(API_BASE_URL);
      users = Array.isArray(result.data) ? result.data : [];
      renderUsers();
      setApiStatus(true, 'API Connected');
    } catch (error) {
      users = [];
      renderUsers();
      setApiStatus(false, 'API Offline');
      showNotification(
        'Could not load users. Make sure the server is running and try again.',
        'error',
        'Connection Error'
      );
      console.error('Failed to load users:', error);
    }
  }

  async function createUser(userData) {
    return apiRequest(API_BASE_URL, {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async function updateUser(userId, userData) {
    return apiRequest(`${API_BASE_URL}/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData)
    });
  }

  async function deleteUser(userId) {
    return apiRequest(`${API_BASE_URL}/${userId}`, {
      method: 'DELETE'
    });
  }

  // -----------------------------
  // Event Handlers
  // -----------------------------

  async function handleFormSubmit(event) {
    event.preventDefault();

    const { isValid, data } = validateForm();
    if (!isValid) {
      showNotification('Please fix the highlighted fields and try again.', 'error', 'Validation Error');
      return;
    }

    submitBtn.disabled = true;
    const originalText = submitBtnText.textContent;
    submitBtnText.textContent = editingUserId ? 'Updating...' : 'Adding...';

    try {
      if (editingUserId) {
        const result = await updateUser(editingUserId, data);
        showNotification(result.message || 'User updated successfully.', 'success');
      } else {
        const result = await createUser(data);
        showNotification(result.message || 'User created successfully.', 'success');
      }

      resetForm();
      await loadUsers();
    } catch (error) {
      // Show field-specific server validation errors when available.
      if (error.data && Array.isArray(error.data.errors)) {
        error.data.errors.forEach((msg) => {
          const lower = String(msg).toLowerCase();
          if (lower.includes('name')) showFieldError('name', msg);
          else if (lower.includes('email')) showFieldError('email', msg);
          else if (lower.includes('age')) showFieldError('age', msg);
        });
      }

      // If it's a duplicate email message, highlight the email field too.
      if (error.message && error.message.toLowerCase().includes('email')) {
        showFieldError('email', error.message);
      }

      showNotification(error.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtnText.textContent = originalText;
    }
  }

  function handleTableClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const userId = Number(button.dataset.id);
    const action = button.dataset.action;

    if (!Number.isInteger(userId) || userId <= 0) return;

    if (action === 'edit') {
      startEditUser(userId);
    } else if (action === 'delete') {
      openDeleteModal(userId);
    }
  }

  function openDeleteModal(userId) {
    const user = users.find((u) => u.id === userId);
    if (!user) {
      showNotification('User not found. Please refresh the list.', 'error');
      return;
    }

    pendingDeleteId = userId;
    deleteModalMessage.textContent = `Are you sure you want to delete "${user.name}" (${user.email})? This action cannot be undone.`;
    deleteModal.classList.add('show');
    confirmDeleteBtn.focus();
  }

  function closeDeleteModal() {
    pendingDeleteId = null;
    deleteModal.classList.remove('show');
  }

  async function handleConfirmDelete() {
    if (!pendingDeleteId) return;

    const userId = pendingDeleteId;
    confirmDeleteBtn.disabled = true;
    confirmDeleteBtn.textContent = 'Deleting...';

    try {
      const result = await deleteUser(userId);
      showNotification(result.message || 'User deleted successfully.', 'success');

      // If the deleted user was being edited, reset the form.
      if (editingUserId === userId) {
        resetForm();
      }

      closeDeleteModal();
      await loadUsers();
    } catch (error) {
      showNotification(error.message || 'Failed to delete user.', 'error');
    } finally {
      confirmDeleteBtn.disabled = false;
      confirmDeleteBtn.textContent = 'Delete User';
    }
  }

  // -----------------------------
  // Event Listeners
  // -----------------------------

  function bindEvents() {
    userForm.addEventListener('submit', handleFormSubmit);

    cancelBtn.addEventListener('click', () => {
      resetForm();
      showNotification('Edit cancelled.', 'info');
    });

    usersTableBody.addEventListener('click', handleTableClick);

    searchInput.addEventListener('input', renderUsers);

    refreshBtn.addEventListener('click', async () => {
      refreshBtn.disabled = true;
      await loadUsers();
      refreshBtn.disabled = false;
      showNotification('User list refreshed.', 'info');
    });

    // Modal events
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);

    confirmDeleteBtn.addEventListener('click', handleConfirmDelete);

    // Close modal when clicking outside the modal content.
    deleteModal.addEventListener('click', (event) => {
      if (event.target === deleteModal) {
        closeDeleteModal();
      }
    });

    // Close modal with Escape key.
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && deleteModal.classList.contains('show')) {
        closeDeleteModal();
      }
    });

    // Clear field error on input for better UX.
    nameInput.addEventListener('input', () => {
      nameError.textContent = '';
      nameInput.classList.remove('input-error');
    });
    emailInput.addEventListener('input', () => {
      emailError.textContent = '';
      emailInput.classList.remove('input-error');
    });
    ageInput.addEventListener('input', () => {
      ageError.textContent = '';
      ageInput.classList.remove('input-error');
    });
  }

  // -----------------------------
  // Initialize
  // -----------------------------

  async function init() {
    bindEvents();
    resetForm();
    await checkApiHealth();
    await loadUsers();
  }

  // Start the app when the DOM is ready.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
