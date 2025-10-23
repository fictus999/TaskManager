// Task class using Java-style OOP principles
class Task {
    constructor(id, text, priority) {
        this.id = id;
        this.text = text;
        this.priority = priority;
        this.completed = false;
        this.createdAt = new Date();
    }

    toggleComplete() {
        this.completed = !this.completed;
    }

    getFormattedTime() {
        const now = new Date();
        const diff = now - this.createdAt;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days}d ago`;
        if (hours > 0) return `${hours}h ago`;
        if (minutes > 0) return `${minutes}m ago`;
        return 'Just now';
    }
}

// TaskManager class
class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.nextId = 1;
        this.loadFromStorage();
    }

    addTask(text, priority) {
        if (text.trim() === '') return false;

        const task = new Task(this.nextId++, text, priority);
        this.tasks.push(task);
        this.saveToStorage();
        this.render();
        return true;
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveToStorage();
        this.render();
    }

    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.toggleComplete();
            this.saveToStorage();
            this.render();
        }
    }

    clearCompleted() {
        this.tasks = this.tasks.filter(task => !task.completed);
        this.saveToStorage();
        this.render();
    }

    clearAll() {
        if (confirm('Are you sure you want to delete all tasks?')) {
            this.tasks = [];
            this.saveToStorage();
            this.render();
        }
    }

    filterTasks(filter) {
        this.currentFilter = filter;
        this.render();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'high':
                return this.tasks.filter(task => task.priority === 'high');
            default:
                return this.tasks;
        }
    }

    getStats() {
        return {
            total: this.tasks.length,
            completed: this.tasks.filter(task => task.completed).length,
            pending: this.tasks.filter(task => !task.completed).length
        };
    }

    saveToStorage() {
        const data = {
            tasks: this.tasks.map(task => ({
                id: task.id,
                text: task.text,
                priority: task.priority,
                completed: task.completed,
                createdAt: task.createdAt.toISOString()
            })),
            nextId: this.nextId
        };
        localStorage.setItem('taskManagerData', JSON.stringify(data));
    }

    loadFromStorage() {
        const data = localStorage.getItem('taskManagerData');
        if (data) {
            const parsed = JSON.parse(data);
            this.tasks = parsed.tasks.map(taskData => {
                const task = new Task(taskData.id, taskData.text, taskData.priority);
                task.completed = taskData.completed;
                task.createdAt = new Date(taskData.createdAt);
                return task;
            });
            this.nextId = parsed.nextId;
        }
    }

    render() {
        this.renderStats();
        this.renderTasks();
        this.updateFilterButtons();
    }

    renderStats() {
        const stats = this.getStats();
        document.getElementById('totalTasks').textContent = stats.total;
        document.getElementById('completedTasks').textContent = stats.completed;
        document.getElementById('pendingTasks').textContent = stats.pending;
    }

    renderTasks() {
        const container = document.getElementById('tasksContainer');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <div class="empty-state-text">No tasks to display</div>
                </div>
            `;
            return;
        }

        container.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    onchange="taskManager.toggleTask(${task.id})"
                >
                <div class="task-content">
                    <div class="task-text">${task.text}</div>
                    <div class="task-meta">
                        <span class="priority-badge priority-${task.priority}">
                            ${task.priority.toUpperCase()}
                        </span>
                        <span class="task-time">${task.getFormattedTime()}</span>
                    </div>
                </div>
                <button class="task-delete" onclick="taskManager.deleteTask(${task.id})">
                    Delete
                </button>
            </div>
        `).join('');
    }

    updateFilterButtons() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[onclick="filterTasks('${this.currentFilter}')"]`)?.classList.add('active');
    }
}

// Initialize TaskManager
const taskManager = new TaskManager();

// Global functions for HTML
function addTask() {
    const input = document.getElementById('taskInput');
    const priority = document.getElementById('prioritySelect').value;
    
    if (taskManager.addTask(input.value, priority)) {
        input.value = '';
        input.focus();
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        addTask();
    }
}

function filterTasks(filter) {
    taskManager.filterTasks(filter);
}

function clearCompleted() {
    taskManager.clearCompleted();
}

function clearAll() {
    taskManager.clearAll();
}

// Initial render
taskManager.render();