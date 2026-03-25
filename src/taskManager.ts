/**
 * TASK MANAGER - BUSINESS LOGIC LAYER
 *
 * This is the core business logic class that manages all task operations.
 * It acts as an intermediary between the API layer and the database layer,
 * implementing the main CRUD operations and business rules.
 *
 * Key responsibilities:
 * - Task CRUD operations (Create, Read, Update, Delete)
 * - Data validation and business rule enforcement
 * - In-memory caching for fast reads
 * - Database synchronization for persistence
 */

import { Task, CreateTaskInput, UpdateTaskInput } from './types';
import { Database } from './database';
import { randomUUID } from 'crypto';

export class TaskManager {
  // In-memory storage for fast access (Map for O(1) lookups)
  private tasks: Map<string, Task> = new Map();

  // Database instance for persistence
  private database: Database;

  /**
   * Constructor - Initialize with database instance
   * @param dbFolder - Optional custom database folder path
   */
  constructor(dbFolder?: string) {
    this.database = new Database(dbFolder);
  }

  /**
   * Initialize the task manager
   * Loads existing tasks from database into memory
   * Must be called before using other methods
   */
  async initialize(): Promise<void> {
    await this.database.initialize();
    await this.loadTasksFromDatabase();
  }

  /**
   * Load tasks from database into memory cache
   * Private method called during initialization
   */
  private async loadTasksFromDatabase(): Promise<void> {
    const tasks = await this.database.loadAll();
    this.tasks.clear();

    // Convert array to Map for efficient lookups
    tasks.forEach(task => {
      this.tasks.set(task.id, task);
    });
  }

  /**
   * Save current tasks to database
   * Called after any write operation to ensure persistence
   */
  private async saveTasksToDatabase(): Promise<void> {
    const tasks = Array.from(this.tasks.values());
    await this.database.save(tasks);
  }

  /**
   * Generate a unique ID for new tasks
   * Uses crypto.randomUUID() for secure, unique identifiers
   */
  private generateId(): string {
    return randomUUID();
  }

  /**
   * Create and add a new task
   * @param input - Task creation data
   * @returns Promise resolving to created Task object
   */
  async addTask(input: CreateTaskInput): Promise<Task> {
    // Generate unique ID and timestamps
    const id = this.generateId();
    const now = new Date();

    // Create new task object with all required fields
    const task: Task = {
      id,
      title: input.title,
      description: input.description,
      completed: false,  // New tasks start as incomplete
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      createdAt: now,
      updatedAt: now,
    };

    // Add to in-memory storage
    this.tasks.set(id, task);

    // Persist to database
    await this.saveTasksToDatabase();

    return task;
  }

  /**
   * Get all tasks (read-only operation, no database call needed)
   * @returns Array of all tasks in memory
   */
  getAllTasks(): Task[] {
    return Array.from(this.tasks.values());
  }

  /**
   * Get a single task by ID
   * @param id - Task ID to retrieve
   * @returns Task object or undefined if not found
   */
  getTaskById(id: string): Task | undefined {
    return this.tasks.get(id);
  }

  /**
   * Update an existing task
   * @param id - Task ID to update
   * @param input - Partial update data
   * @returns Updated Task object or undefined if not found
   */
  async updateTask(id: string, input: UpdateTaskInput): Promise<Task | undefined> {
    const task = this.tasks.get(id);

    if (!task) {
      return undefined;  // Task not found
    }

    // Apply updates only for provided fields (partial update)
    if (input.title !== undefined) {
      task.title = input.title;
    }
    if (input.description !== undefined) {
      task.description = input.description;
    }
    if (input.completed !== undefined) {
      task.completed = input.completed;
    }
    if (input.dueDate !== undefined) {
      task.dueDate = input.dueDate ? new Date(input.dueDate) : undefined;
    }

    // Update timestamp
    task.updatedAt = new Date();

    // Update in-memory storage
    this.tasks.set(id, task);

    // Persist to database
    await this.saveTasksToDatabase();

    return task;
  }

  /**
   * Delete a task by ID
   * @param id - Task ID to delete
   * @returns true if deleted, false if not found
   */
  async deleteTask(id: string): Promise<boolean> {
    const deleted = this.tasks.delete(id);

    if (deleted) {
      // Only save if deletion was successful
      await this.saveTasksToDatabase();
    }

    return deleted;
  }

  /**
   * Delete all tasks
   * Useful for testing or data reset
   */
  async deleteAllTasks(): Promise<void> {
    this.tasks.clear();
    await this.database.clear();
  }

  /**
   * Get total number of tasks
   * @returns Number of tasks in memory
   */
  getTaskCount(): number {
    return this.tasks.size;
  }

  /**
   * Get all completed tasks
   * @returns Array of completed tasks
   */
  getCompletedTasks(): Task[] {
    return Array.from(this.tasks.values()).filter(task => task.completed);
  }

  /**
   * Get all pending (incomplete) tasks
   * @returns Array of pending tasks
   */
  getPendingTasks(): Task[] {
    return Array.from(this.tasks.values()).filter(task => !task.completed);
  }
}

/**
 * USAGE EXAMPLES:
 *
 * const manager = new TaskManager('./data');
 * await manager.initialize();
 *
 * // Create task
 * const task = await manager.addTask({
 *   title: "Learn TypeScript",
 *   description: "Master the basics",
 *   dueDate: "2026-03-25"
 * });
 *
 * // Update task
 * await manager.updateTask(task.id, { completed: true });
 *
 * // Get filtered tasks
 * const pending = manager.getPendingTasks();
 * const completed = manager.getCompletedTasks();
 *
 * DESIGN PATTERNS USED:
 * - Repository Pattern: Abstracts data access
 * - Service Layer: Contains business logic
 * - In-Memory Cache: Fast reads with database persistence
 */
