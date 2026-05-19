import { TodoPriority } from './todoPriority';

export interface TodoItem {
  id: string;
  name: string;
  description: string;
  dueDate: string;
  priority: TodoPriority;
  completed: boolean;
}

export type TodoItemParams = {
  id?: string;
};

export type TodoItemBody = {
  name: string;
  description: string | undefined;
  dueDate: string | undefined;
  priority: TodoPriority;
};

export type TodoItemCompletedBody = {
  completed: boolean | string | string[];
};

export let items: TodoItem[] = [];
