/**
 * TASK MANAGER - TYPE DEFINITIONS
 *
 * This file defines the core data structures used throughout the application.
 * TypeScript interfaces ensure type safety and provide clear contracts
 * for data exchange between components.
 */

// Core Task interface - represents a single task in the system
export interface Task {
  // Unique identifier for each task (UUID v4 format)
  id: string;

  // Task title - required field, displayed prominently in UI
  title: string;

  // Optional detailed description of the task
  description?: string;

  // Completion status - determines task appearance and filtering
  completed: boolean;

  // Optional due date - when the task should be completed
  // Stored as Date object in memory, ISO string in JSON
  dueDate?: Date;

  // Timestamps for audit trail and sorting
  createdAt: Date;  // When task was first created
  updatedAt: Date;  // When task was last modified
}

// Input interface for creating new tasks
// Separate from Task to allow optional fields during creation
export interface CreateTaskInput {
  title: string;           // Required: task title
  description?: string;    // Optional: task description
  dueDate?: string;        // Optional: due date as ISO string from frontend
}

// Input interface for updating existing tasks
// All fields optional since updates can be partial
export interface UpdateTaskInput {
  title?: string;          // Optional: new title
  description?: string;    // Optional: new description
  completed?: boolean;     // Optional: new completion status
  dueDate?: string;        // Optional: new due date as ISO string
}

/**
 * USAGE EXAMPLES:
 *
 * Creating a task:
 * const input: CreateTaskInput = {
 *   title: "Learn TypeScript",
 *   description: "Master TypeScript fundamentals",
 *   dueDate: "2026-03-25"
 * };
 *
 * Updating a task:
 * const update: UpdateTaskInput = {
 *   completed: true,
 *   description: "Completed successfully!"
 * };
 */
