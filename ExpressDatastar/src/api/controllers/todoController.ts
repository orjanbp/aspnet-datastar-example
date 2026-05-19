import { Request, Response, NextFunction } from 'express';
import {
  items,
  TodoItem,
  TodoItemBody,
  TodoItemCompletedBody,
  TodoItemParams,
} from '../models/todoItem';
import { TodoPriority, todoPriorityLabels } from '../models/todoPriority';

const isValidDate = (value: string): boolean => !Number.isNaN(Date.parse(value));

const isValidPriority = (value: number): value is TodoPriority => value in todoPriorityLabels;

const parseCompletedValue = (value: unknown): boolean | null => {
  const rawValue = Array.isArray(value) ? value[value.length - 1] : value;

  if (typeof rawValue === 'boolean') {
    return rawValue;
  }

  if (typeof rawValue !== 'string') {
    return null;
  }

  if (rawValue === 'true') {
    return true;
  }

  if (rawValue === 'false') {
    return false;
  }

  return null;
};

const getValidatedTodoValues = (body: TodoItemBody) => {
  const name = body.name?.trim();
  const description = body.description?.trim();
  const dueDate = body.dueDate?.trim();
    const priority = Number(body.priority);

  if (!name) {
    return { error: 'TodoItem name is required' };
  }

  if (dueDate && !isValidDate(dueDate)) {
    return { error: 'TodoItem dueDate must be a valid date' };
  }

  if (!Number.isInteger(priority) || !isValidPriority(priority)) {
    return { error: 'TodoItem priority is required' };
  }

  return {
    name,
    description: description || '',
    dueDate: dueDate || '',
    priority,
  };
};

export const createTodoItemAsync = (
  req: Request<{}, {}, TodoItemBody>,
  res: Response,
  next: NextFunction
) => {
  try {
    const validatedValues = getValidatedTodoValues(req.body);

    if ('error' in validatedValues) {
      res.status(400).json({ message: validatedValues.error });
      return;
    }

    const newTodoItem: TodoItem = {
      id: Date.now().toString(),
      completed: false,
      ...validatedValues,
    };

    items.push(newTodoItem);
    res.status(201).json(newTodoItem);
  } catch (error) {
    next(error);
  }
};

export const getAllTodoItemsAsync = (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(items);
  } catch (error) {
    next(error);
  }
};

export const getTodoItemAsync = (
  req: Request<TodoItemParams>,
  res: Response,
  next: NextFunction
) => {
  try {
    const itemId = req.params.id;

    if (itemId === null) {
      res.status(400).json({ message: 'Invalid TodoItem id' });
      return;
    }

    const todoItem = items.find((entry: TodoItem) => entry.id === itemId);

    if (!todoItem) {
      res.status(404).json({ message: 'TodoItem not found' });
      return;
    }

    res.json(todoItem);
  } catch (error) {
    next(error);
  }
};

export const updateTodoItemAsync = (
  req: Request<TodoItemParams, {}, TodoItemBody>,
  res: Response,
  next: NextFunction
) => {
  try {
    const itemId = req.params.id;

    if (itemId === null) {
      res.status(400).json({ message: 'Invalid todoItem id' });
      return;
    }

    const validatedValues = getValidatedTodoValues(req.body);

    if ('error' in validatedValues) {
      res.status(400).json({ message: validatedValues.error });
      return;
    }

    const itemIndex = items.findIndex((entry: TodoItem) => entry.id === itemId);

    if (itemIndex === -1) {
      res.status(404).json({ message: 'TodoItem not found' });
      return;
    }

    items[itemIndex] = {
      ...items[itemIndex]!,
      ...validatedValues,
    };
    res.json(items[itemIndex]);
  } catch (error) {
    next(error);
  }
};

export const deleteTodoItemAsync = (
  req: Request<TodoItemParams>,
  res: Response,
  next: NextFunction
) => {
  try {
    const itemId = req.params.id;

    if (itemId === null) {
      res.status(400).json({ message: 'Invalid todoItem id' });
      return;
    }

    const itemIndex = items.findIndex((entry: TodoItem) => entry.id === itemId);

    if (itemIndex === -1) {
      res.status(404).json({ message: 'TodoItem not found' });
      return;
    }

    const deletedTodoItem = items.splice(itemIndex, 1)[0];
    res.json(deletedTodoItem);
  } catch (error) {
    next(error);
  }
};

export const setTodoItemCompletedAsync = (
  req: Request<TodoItemParams, {}, TodoItemCompletedBody>,
  res: Response,
  next: NextFunction
) => {
  try {
    const itemId = req.params.id;

    if (itemId === null) {
      res.status(400).json({ message: 'Invalid todoItem id' });
      return;
    }

    const completed = parseCompletedValue(req.body.completed);

    if (completed === null) {
      res.status(400).json({ message: 'TodoItem completed must be a boolean value' });
      return;
    }

    const itemIndex = items.findIndex((entry: TodoItem) => entry.id === itemId);

    if (itemIndex === -1) {
      res.status(404).json({ message: 'TodoItem not found' });
      return;
    }

    items[itemIndex] = {
      ...items[itemIndex]!,
      completed,
    };

    res.json(items[itemIndex]);
  } catch (error) {
    next(error);
  }
};
