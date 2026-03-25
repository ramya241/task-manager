/**
 * TASK MANAGER - DATABASE LAYER
 *
 * This module handles all data persistence operations using JSON file storage.
 * It provides a simple, file-based database that persists task data between
 * application restarts. In a production environment, this would be replaced
 * with a proper database like MongoDB or PostgreSQL.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { Task } from './types';

export class Database {
  // Path to the JSON database file
  private dbPath: string;

  // Name of the database file (stored in data/ folder)
  private dataFileName: string = 'tasks.json';

  /**
   * Constructor - Initialize database with custom or default path
   * @param dbFolder - Optional custom folder path (defaults to './data')
   */
  constructor(dbFolder: string = './data') {
    this.dbPath = path.join(dbFolder, this.dataFileName);
  }

  /**
   * Initialize the database
   * Creates the data directory if it doesn't exist and ensures database file exists
   */
  async initialize(): Promise<void> {
    try {
      // Create data directory recursively if it doesn't exist
      const dir = path.dirname(this.dbPath);
      await fs.mkdir(dir, { recursive: true });

      // Create empty database file if it doesn't exist
      try {
        await fs.access(this.dbPath);
      } catch {
        // File doesn't exist, create it with empty array
        await this.save([]);
      }
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }

  /**
   * Load all tasks from the database file
   * Converts JSON strings back to proper JavaScript objects
   * @returns Promise resolving to array of Task objects
   */
  async loadAll(): Promise<Task[]> {
    try {
      // Read JSON file as string
      const data = await fs.readFile(this.dbPath, 'utf-8');

      // Parse JSON string to JavaScript array
      const tasks = JSON.parse(data) as Task[];

      // Convert ISO date strings back to Date objects
      // This is crucial for proper date handling in the application
      return tasks.map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
      }));
    } catch (error) {
      console.error('Error loading tasks from database:', error);
      throw error;
    }
  }

  /**
   * Save all tasks to the database file
   * Converts Task objects to JSON-compatible format
   * @param tasks - Array of Task objects to save
   */
  async save(tasks: Task[]): Promise<void> {
    try {
      // Convert Task array to formatted JSON string
      // null, 2 = pretty-print with 2-space indentation
      const data = JSON.stringify(tasks, null, 2);

      // Write to file (overwrites existing file)
      await fs.writeFile(this.dbPath, data, 'utf-8');
    } catch (error) {
      console.error('Error saving tasks to database:', error);
      throw error;
    }
  }

  /**
   * Clear all tasks from the database
   * Overwrites the file with an empty array
   */
  async clear(): Promise<void> {
    try {
      await this.save([]);
    } catch (error) {
      console.error('Error clearing database:', error);
      throw error;
    }
  }

  /**
   * Get the database file path (useful for debugging)
   * @returns Absolute path to the database file
   */
  getDbPath(): string {
    return this.dbPath;
  }
}

/**
 * USAGE EXAMPLES:
 *
 * const db = new Database('./data');
 * await db.initialize();
 *
 * // Load tasks
 * const tasks = await db.loadAll();
 *
 * // Save tasks
 * await db.save(tasks);
 *
 * // Clear database
 * await db.clear();
 *
 * LIMITATIONS:
 * - Single-user only (file locking issues with concurrent access)
 * - No transactions (partial writes could corrupt data)
 * - No indexing (slow for large datasets)
 * - File system dependent (permissions, disk space)
 */
