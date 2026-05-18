import { Request, Response, NextFunction } from 'express';
import { items, TodoItem, TodoItemBody, TodoItemParams } from '../models/todoItem';
import { TodoPriority, todoPriorityLabels } from '../models/todoPriority';

const isValidDate = (value: string): boolean => !Number.isNaN(Date.parse(value));

const isValidPriority = (value: number): value is TodoPriority => value in todoPriorityLabels;

const getValidatedTodoValues = (body: TodoItemBody) => {
  const name = body.name?.trim();
  const description = body.description?.trim();
  const dueDate = body.dueDate?.trim();
  const priority = Number(body.priority);

  if (!name) {
    return { error: 'TodoItem name is required' };
  }

  if (!description) {
    return { error: 'TodoItem description is required' };
  }

  if (!dueDate || !isValidDate(dueDate)) {
    return { error: 'TodoItem dueDate is required' };
  }

  if (!Number.isInteger(priority) || !isValidPriority(priority)) {
    return { error: 'TodoItem priority is required' };
  }

  return {
    name,
    description,
    dueDate,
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
