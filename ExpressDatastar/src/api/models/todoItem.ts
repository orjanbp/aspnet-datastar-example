import { TodoPriority } from './todoPriority';

export interface TodoItem {
  id: string;
  name: string;
  description: string;
  dueDate: string;
  priority: TodoPriority;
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

export let items: TodoItem[] = [];
