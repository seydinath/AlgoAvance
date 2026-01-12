/**
 * Task manager utilities.
 *
 * Task shape:
 * {
 *   name: string,
 *   start: Date|number, // start time (Date or epoch ms)
 *   end: Date|number,   // end time (Date or epoch ms)
 *   priority: 'elevee' | 'moyenne' | 'faible'
 * }
 */

/** @typedef {{name:string, start:Date|number, end:Date|number, priority:'elevee'|'moyenne'|'faible'}} Task */

/**
 * Normalize a date-like value to epoch milliseconds.
 * @param {Date|number} value
 * @returns {number}
 */
function toMillis(value) {
  return value instanceof Date ? value.getTime() : Number(value);
}

/**
 * Return a new array of tasks sorted by ascending start time.
 * Time: O(n log n) due to sort.
 * Space: O(n) for the copied array (Array.prototype.sort may also allocate).
 * @param {Task[]} tasks
 * @returns {Task[]}
 */
function sortTasksByStart(tasks) {
  return [...tasks].sort((a, b) => toMillis(a.start) - toMillis(b.start));
}

/**
 * Group tasks by priority using a hash map (Map).
 * Time: O(n).
 * Space: O(n) for buckets.
 * @param {Task[]} tasks
 * @returns {Map<string, Task[]>}
 */
function groupTasksByPriority(tasks) {
  const buckets = new Map();
  for (const task of tasks) {
    const key = task.priority || 'inconnue';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(task);
  }
  return buckets;
}

/**
 * Detect overlapping tasks (intervals that intersect in time).
 * Uses interval scheduling pattern: sort by start then sweep once.
 * Time: O(n log n) (sort dominates).
 * Space: O(n) for the sorted copy and overlaps list.
 * @param {Task[]} tasks
 * @returns {{first: Task, second: Task}[]}
 */
function findOverlappingTasks(tasks) {
  if (tasks.length < 2) return [];
  const sorted = sortTasksByStart(tasks);
  const overlaps = [];

  let prev = sorted[0];
  let prevEnd = toMillis(prev.end);

  for (let i = 1; i < sorted.length; i += 1) {
    const curr = sorted[i];
    const currStart = toMillis(curr.start);
    const currEnd = toMillis(curr.end);

    if (currStart < prevEnd) {
      overlaps.push({ first: prev, second: curr });
    }

    // Track the task that ends the latest to catch long-running overlaps.
    if (currEnd > prevEnd) {
      prev = curr;
      prevEnd = currEnd;
    }
  }

  return overlaps;
}

/**
 * Rough memory estimator for a task list.
 * Assumes 1 byte per ASCII character and 8 bytes per numeric value.
 * Time: O(n).
 * Space: O(1) beyond inputs.
 * @param {Task[]} tasks
 * @param {number} perTaskOverhead Additional overhead bytes per task (default 64).
 * @returns {number} Estimated bytes consumed by storing tasks.
 */
function estimateMemoryBytes(tasks, perTaskOverhead = 64) {
  let total = 0;
  for (const task of tasks) {
    const nameBytes = task.name ? task.name.length : 0;
    const priorityBytes = task.priority ? task.priority.length : 0;
    // start and end stored as numbers (8 bytes each assumed for JS number references).
    const numericBytes = 16;
    total += perTaskOverhead + nameBytes + priorityBytes + numericBytes;
  }
  return total;
}

module.exports = {
  toMillis,
  sortTasksByStart,
  groupTasksByPriority,
  findOverlappingTasks,
  estimateMemoryBytes,
};
