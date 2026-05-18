export interface TodoItem {
  id: string;
  name: string;
}

export type TodoItemParams = {
  id?: string;
};

export type TodoItemBody = {
  name?: string;
};

export let items: TodoItem[] = [];
