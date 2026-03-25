import { TaskManager } from './taskManager';

async function main() {
  // Create an instance of TaskManager with database
  const manager = new TaskManager('./data');

  // Initialize the manager (create database and load existing tasks)
  await manager.initialize();

  // Example usage
  console.log('=== Task Manager Demo with Database ===\n');

  // 1. Add tasks
  console.log('1. Adding tasks...');
  const task1 = await manager.addTask({ 
    title: 'Learn TypeScript', 
    description: 'Master the basics of TypeScript' 
  });
  console.log('Added:', task1.id, task1.title);

  const task2 = await manager.addTask({ 
    title: 'Build a REST API', 
    description: 'Create a REST API with Node.js and Express' 
  });
  console.log('Added:', task2.id, task2.title);

  const task3 = await manager.addTask({ 
    title: 'Deploy to production' 
  });
  console.log('Added:', task3.id, task3.title);

  // 2. Get all tasks
  console.log('\n2. All tasks:');
  const allTasks = manager.getAllTasks();
  console.log(`Total tasks: ${allTasks.length}`);
  allTasks.forEach(task => {
    console.log(`  - [${task.completed ? 'x' : ' '}] ${task.title} (${task.id})`);
  });

  // 3. Update a task
  console.log('\n3. Updating task...');
  const updatedTask = await manager.updateTask(task1.id, { 
    completed: true,
    description: 'Successfully learned TypeScript!' 
  });
  console.log('Updated:', updatedTask?.id, updatedTask?.title, `(completed: ${updatedTask?.completed})`);

  // 4. Get all tasks again
  console.log('\n4. Tasks after update:');
  manager.getAllTasks().forEach(task => {
    console.log(`  - [${task.completed ? 'x' : ' '}] ${task.title}`);
  });

  // 5. Get completed and pending tasks
  console.log('\n5. Task statistics:');
  console.log(`Completed tasks: ${manager.getCompletedTasks().length}`);
  console.log(`Pending tasks: ${manager.getPendingTasks().length}`);

  // 6. Delete a task
  console.log('\n6. Deleting a task...');
  const deleted = await manager.deleteTask(task3.id);
  console.log(`Task deleted: ${deleted}`);

  // 7. Get all tasks after deletion
  console.log('\n7. Remaining tasks:');
  manager.getAllTasks().forEach(task => {
    console.log(`  - [${task.completed ? 'x' : ' '}] ${task.title}`);
  });

  console.log('\n8. Tasks are now persisted in ./data/tasks.json');
  console.log('   Try running the script again - tasks will still be there!\n');

  console.log('=== Demo Complete ===');
}

// Run the main function
main().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
