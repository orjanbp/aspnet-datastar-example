export enum TodoPriority {
  Priority1 = 1,
  Priority2 = 2,
  Priority3 = 3,
  Priority4 = 4,
}

export const todoPriorityLabels: Record<TodoPriority, string> = {
  [TodoPriority.Priority1]: 'Priority 1',
  [TodoPriority.Priority2]: 'Priority 2',
  [TodoPriority.Priority3]: 'Priority 3',
  [TodoPriority.Priority4]: 'Priority 4',
};