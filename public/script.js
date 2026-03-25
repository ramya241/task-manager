// API Base URL
const API_BASE = '/api';

// State
let allTasks = [];
let currentFilter = 'all';

// DOM Elements
const addTaskForm = document.getElementById('addTaskForm');
const taskTitleInput = document.getElementById('taskTitle');
const taskDescriptionInput = document.getElementById('taskDescription');
const taskDueDateInput = document.getElementById('taskDueDate');
const tasksList = document.getElementById('tasksList');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const pendingTasksEl = document.getElementById('pendingTasks');
const filterButtons = document.querySelectorAll('.filter-btn');
const refreshTasksButton = document.getElementById('refreshTasksButton');
const loadingIndicator = document.getElementById('loadingIndicator');

// ==================== Initialization ====================

document.addEventListener('DOMContentLoaded', () => {
  // Load tasks on page load
  loadTasks();

  // Event Listeners
  addTaskForm.addEventListener('submit', handleAddTask);

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      e.target.classList.add('active');
      currentFilter = e.target.dataset.filter;
      renderTasks();
    });
  });

  // No automatic polling. Refresh only after create/update/delete actions, or when user clicks refresh button.
  if (refreshTasksButton) {
    refreshTasksButton.addEventListener('click', async () => {
      await loadTasks();
      showAlert('Task list refreshed', 'success');
    });
  }
});

// ==================== API Functions ====================

async function fetchAPI(endpoint, options = {}) {
  try {
    showLoading(true);
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    showAlert('An error occurred. Please try again.', 'error');
    throw error;
  } finally {
    showLoading(false);
  }
}

async function loadTasks() {
  try {
    const result = await fetchAPI('/tasks');
    if (result.success) {
      allTasks = result.data.map((task) => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
      }));
      renderTasks();
      updateStats();
    }
  } catch (error) {
    console.error('Failed to load tasks:', error);
  }
}

async function handleAddTask(e) {
  e.preventDefault();

  const title = taskTitleInput.value.trim();
  const description = taskDescriptionInput.value.trim();
  const dueDate = taskDueDateInput.value;

  if (!title) {
    showAlert('Please enter a task title', 'error');
    return;
  }

  try {
    const result = await fetchAPI('/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title,
        description: description || undefined,
        dueDate: dueDate || undefined,
      }),
    });

    if (result.success) {
      showAlert('Task added successfully!', 'success');
      taskTitleInput.value = '';
      taskDescriptionInput.value = '';
      taskDueDateInput.value = '';
      await loadTasks();
    }
  } catch (error) {
    console.error('Failed to add task:', error);
  }
}

async function toggleTaskComplete(taskId, currentStatus) {
  try {
    const result = await fetchAPI(`/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify({ completed: !currentStatus }),
    });

    if (result.success) {
      await loadTasks();
    }
  } catch (error) {
    console.error('Failed to update task:', error);
  }
}

async function deleteTask(taskId) {
  if (!confirm('Are you sure you want to delete this task?')) {
    return;
  }

  try {
    const result = await fetchAPI(`/tasks/${taskId}`, {
      method: 'DELETE',
    });

    if (result.success) {
      showAlert('Task deleted successfully!', 'success');
      await loadTasks();
    }
  } catch (error) {
    console.error('Failed to delete task:', error);
  }
}

async function updateTaskDescription(taskId, newDescription) {
  try {
    const result = await fetchAPI(`/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify({ description: newDescription }),
    });

    if (result.success) {
      await loadTasks();
      showAlert('Task updated!', 'success');
    }
  } catch (error) {
    console.error('Failed to update task:', error);
  }
}

// ==================== UI Functions ====================

function renderTasks() {
  let filteredTasks = allTasks;

  if (currentFilter === 'completed') {
    filteredTasks = allTasks.filter((task) => task.completed);
  } else if (currentFilter === 'pending') {
    filteredTasks = allTasks.filter((task) => !task.completed);
  }

  if (filteredTasks.length === 0) {
    tasksList.innerHTML = `
      <div class="empty-state">
        <p>
          ${
            allTasks.length === 0
              ? 'No tasks yet. Add one to get started!'
              : currentFilter === 'completed'
                ? 'No completed tasks yet!'
                : 'No pending tasks. Great job!'
          }
        </p>
      </div>
    `;
    return;
  }

  tasksList.innerHTML = filteredTasks
    .map((task) => createTaskElement(task))
    .join('');

  // Attach event listeners to task elements
  document.querySelectorAll('.task-checkbox').forEach((checkbox) => {
    checkbox.addEventListener('change', (e) => {
      const taskId = e.target.dataset.taskId;
      const task = allTasks.find((t) => t.id === taskId);
      toggleTaskComplete(taskId, task?.completed || false);
    });
  });

  document.querySelectorAll('.btn-danger').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const taskId = e.target.dataset.taskId;
      deleteTask(taskId);
    });
  });
}

function createTaskElement(task) {
  const createdDate = new Date(task.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  let dueDateHtml = '';
  let dueDateStatus = '';
  if (task.dueDate) {
    const dueDate = new Date(task.dueDate);
    const formattedDueDate = dueDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    let dueDateClass = '';
    if (dueDate < today && !task.completed) {
      dueDateClass = 'overdue';
      dueDateStatus = '🔴 Overdue';
    } else if (dueDate.getTime() === today.getTime() && !task.completed) {
      dueDateClass = 'due-today';
      dueDateStatus = '🟡 Due Today';
    } else if (dueDate > today && !task.completed) {
      dueDateClass = 'upcoming';
      dueDateStatus = '🟢 Due ' + formattedDueDate;
    }

    dueDateHtml = `<div class="task-due-date ${dueDateClass}">${dueDateStatus}</div>`;
  }

  const completedClass = task.completed ? 'completed' : '';

  return `
    <div class="task-item ${completedClass}">
      <input
        type="checkbox"
        class="task-checkbox"
        ${task.completed ? 'checked' : ''}
        data-task-id="${task.id}"
      />
      <div class="task-content">
        <div class="task-title">${escapeHtml(task.title)}</div>
        ${
          task.description
            ? `<div class="task-description">${escapeHtml(task.description)}</div>`
            : ''
        }
        <div class="task-meta">
          <div class="task-date">📅 Created: ${createdDate}</div>
          <div class="task-status">
            ${task.completed ? '✓ Completed' : '⏳ Pending'}
          </div>
        </div>
        ${dueDateHtml}
      </div>
      <div class="task-actions">
        <button class="btn btn-danger" data-task-id="${task.id}">
          Delete
        </button>
      </div>
    </div>
  `;
}

function updateStats() {
  const completed = allTasks.filter((task) => task.completed).length;
  const pending = allTasks.filter((task) => !task.completed).length;

  totalTasksEl.textContent = allTasks.length;
  completedTasksEl.textContent = completed;
  pendingTasksEl.textContent = pending;
}

function showAlert(message, type = 'success') {
  const alertEl = document.createElement('div');
  alertEl.className = `alert ${type}`;
  alertEl.textContent = message;

  // Insert at top of tasks section
  const tasksSection = document.querySelector('.tasks-section');
  tasksSection.insertBefore(alertEl, tasksSection.firstChild);

  // Remove after 3 seconds
  setTimeout(() => {
    alertEl.classList.add('fade-out');
    setTimeout(() => alertEl.remove(), 300);
  }, 3000);
}

function showLoading(show) {
  if (show) {
    loadingIndicator.classList.remove('hidden');
  } else {
    loadingIndicator.classList.add('hidden');
  }
}

// ==================== Utility Functions ====================

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
