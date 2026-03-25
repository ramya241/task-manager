# Task Manager

A full-stack TypeScript task manager with Express backend REST API and modern web frontend.

## Features

- ✅ **Add Task** - Create new tasks with title and optional description
- ✅ **Delete Task** - Remove tasks with confirmation
- ✅ **Update Task** - Mark tasks as complete/incomplete
- ✅ **Get All Tasks** - View all tasks with filtering
- ✅ **Persistent Database** - Tasks saved to JSON file (`data/tasks.json`)
- ✅ **Web Frontend** - Beautiful, responsive UI for task management
- ✅ **REST API** - Full REST API for task operations
- ✅ **Real-time Stats** - View task completion statistics
- ✅ **Task Filtering** - Filter by All/Pending/Completed status

## Project Structure

```
TaskManager/
├── src/
│   ├── types.ts         # TypeScript interfaces
│   ├── database.ts      # JSON database service
│   ├── taskManager.ts   # Core task manager logic
│   ├── server.ts        # Express API server
│   └── index.ts         # Demo script
├── public/
│   ├── index.html       # Web interface
│   ├── styles.css       # Styling
│   └── script.js        # Frontend logic
├── data/
│   └── tasks.json       # Task database (auto-created)
├── dist/                # Compiled JavaScript
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript config
└── README.md            # This file
```

## Web Frontend

The frontend provides a complete task management interface with:

- **Add Tasks** - Form to create new tasks with title and description
- **Task List** - Display all tasks with timestamps
- **Mark Complete** - Click checkbox to toggle completion status
- **Delete Tasks** - Remove tasks with confirmation dialog
- **Filter View** - Filter by All, Pending, or Completed tasks
- **Statistics** - Real-time count of total, completed, and pending tasks
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Auto-refresh** - Tasks update automatically every 5 seconds

## REST API

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### Get All Tasks
```http
GET /api/tasks
Response: { success: true, data: Task[] }
```

#### Create Task
```http
POST /api/tasks
Content-Type: application/json

{
  "title": "My Task",
  "description": "Optional description"
}

Response: { success: true, data: Task }
```

#### Get Single Task
```http
GET /api/tasks/:id
Response: { success: true, data: Task }
```

#### Update Task
```http
PUT /api/tasks/:id
Content-Type: application/json

{
  "title": "Updated title",
  "description": "Updated description",
  "completed": true
}

Response: { success: true, data: Task }
```

#### Delete Task
```http
DELETE /api/tasks/:id
Response: { success: true, message: "Task deleted successfully" }
```

#### Get Statistics
```http
GET /api/stats
Response: {
  success: true,
  data: {
    total: 5,
    completed: 2,
    pending: 3
  }
}
```

## Usage as a Module

```typescript
import { TaskManager } from './src/taskManager';

const manager = new TaskManager('./data');

// Initialize (create database if needed)
await manager.initialize();

// Add a task
const task = await manager.addTask({ 
  title: 'My Task', 
  description: 'Task description' 
});

// Get all tasks
const allTasks = manager.getAllTasks();

// Update a task
await manager.updateTask(task.id, { completed: true });

// Delete a task
await manager.deleteTask(task.id);

// Get statistics
console.log(manager.getTaskCount());
console.log(manager.getCompletedTasks());
console.log(manager.getPendingTasks());
```

## Installation & Setup

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build
```

## Running the Application

### Web Frontend (Recommended)

```bash
# Start the Express server
npm run dev

# Then open http://localhost:3000 in your browser
```

The web interface will automatically load tasks from the database and sync every 5 seconds.

### Production Mode

```bash
# Build and run compiled version
npm run build
npm start
```

### Demo Script

```bash
# Run the command-line demo
npm run demo
```

This demonstrates all task operations without the web interface.

## Available Commands

```bash
npm run build      # Compile TypeScript to JavaScript
npm run dev        # Start server in development mode
npm run start      # Run compiled server in production
npm run demo       # Run demo script (CLI only)
npm run watch      # Watch TypeScript files and recompile
```

## Task Interface

```typescript
interface Task {
  id: string;              // Unique identifier
  title: string;           // Task title (required)
  description?: string;    // Optional description
  completed: boolean;      // Completion status
  createdAt: Date;         // Creation timestamp
  updatedAt: Date;         // Last update timestamp
}
```

## API Reference

### TaskManager Class

#### `constructor(dbFolder?: string)`
Creates a new TaskManager instance.

**Parameters:**
- `dbFolder` (string, optional) - Path to database folder (default: `./data`)

#### `async initialize(): Promise<void>`
Initializes the task manager and loads tasks from the database.

**Must be called before using other methods.**

#### `async addTask(input: CreateTaskInput): Promise<Task>`
Creates and saves a new task to the database.

**Parameters:**
- `input.title` (string) - Task title
- `input.description` (string, optional) - Task description

**Returns:** Promise resolving to created Task object

#### `getAllTasks(): Task[]`
Returns all tasks (loaded in memory, synchronous).

#### `getTaskById(id: string): Task | undefined`
Returns a specific task by ID.

#### `async updateTask(id: string, input: UpdateTaskInput): Promise<Task | undefined>`
Updates an existing task and saves to database.

**Parameters:**
- `input.title` (string, optional) - New title
- `input.description` (string, optional) - New description
- `input.completed` (boolean, optional) - New completion status

**Returns:** Promise resolving to updated Task object or undefined if not found

#### `async deleteTask(id: string): Promise<boolean>`
Deletes a task by ID and saves to database.

**Returns:** Promise resolving to true if deleted, false if not found

#### `async deleteAllTasks(): Promise<void>`
Deletes all tasks from database.

#### `getTaskCount(): number`
Returns the total number of tasks.

#### `getCompletedTasks(): Task[]`
Returns all completed tasks.

#### `getPendingTasks(): Task[]`
Returns all pending (not completed) tasks.

## Example

See `src/index.ts` for a complete working example with all operations demonstrated.
