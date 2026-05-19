import { TodoItem, TodoItemBody } from '../../../api/models/todoItem';

const getTodoApiUrl = (baseUrl: string) => `${baseUrl}/api/todo`;


export const getTodoItems = async (baseUrl: string): Promise<TodoItem[]> => {
  const response = await fetch(getTodoApiUrl(baseUrl));

  if (!response.ok) {
    return [];
  }

  return response.json();
};

export const createTodoItem = async (
  baseUrl: string,
  input: TodoItemBody
): Promise<void> => {
  await fetch(getTodoApiUrl(baseUrl), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });
};

export const deleteTodoItem = async (baseUrl: string, id: string): Promise<void> => {
  await fetch(`${getTodoApiUrl(baseUrl)}/${id}`, {
    method: 'DELETE',
  });
};

export const setTodoItemCompleted = async (
  baseUrl: string,
  id: string,
  completed: boolean
): Promise<void> => {
  await fetch(`${getTodoApiUrl(baseUrl)}/${id}/completed`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ completed }),
  });
};