import { NextFunction, Request, Response } from 'express';
import { TodoItem, TodoItemBody } from '../../../api/models/todoItem';
import { TodoPriority, todoPriorityLabels } from '../../../api/models/todoPriority';
import {
  createTodoItem,
  deleteTodoItem,
  getTodoItems,
  setTodoItemCompleted,
} from './todoFormClient';

const getBaseUrl = (req: Request): string => `${req.protocol}://${req.get('host')}`;

const refreshTodoPage = (res: Response, routePath: string) => {
  res.redirect(routePath);
};

type TodoPageViewModel = {
  incompleteTodos: Array<TodoItem & { priorityLabel: string }>;
  completedTodos: Array<TodoItem & { priorityLabel: string }>;
  todayDate: string;
};
export const renderTodoPage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await getTodoItems(getBaseUrl(req));
    const todayDate = new Date().toISOString().split('T')[0] ?? '';
    const todos = items.toReversed().map((item) => ({
      ...item,
      priorityLabel: todoPriorityLabels[item.priority], // TODO: this should be done in the UI
    }));

    const model: TodoPageViewModel = {
      incompleteTodos: todos.filter((item) => !item.completed),
      completedTodos: todos.filter((item) => item.completed),
      todayDate,
    };

    res.render('pages/todoFormPage', model);
  } catch (error) {
    next(error);
  }
};

export const createTodoFromFormAndRedirect = async (
  req: Request<{}, {}, TodoItemBody>,
  res: Response,
  next: NextFunction
) => {
  try {
    const name = req.body.name?.trim();
    const description = req.body.description?.trim();
    const dueDate = req.body.dueDate?.trim();
    const priority = Number(req.body.priority);

    if (name && priority in TodoPriority) {
      const body: TodoItemBody = {
        name,
        description,
        dueDate,
        priority,
      };
      await createTodoItem(getBaseUrl(req), body);
    }

    refreshTodoPage(res, '/todo-form');
  } catch (error) {
    next(error);
  }
};

type TodoDeleteParams = {
  id: string;
};
export const deleteTodoFromFormAndRedirect = async (
  req: Request<TodoDeleteParams>,
  res: Response,
  next: NextFunction
) => {
  try {
    const todoId = req.params.id;

    if (!!todoId) {
      await deleteTodoItem(getBaseUrl(req), todoId);
    }

    refreshTodoPage(res, '/todo-form');
  } catch (error) {
    next(error);
  }
};

type TodoCompleteParams = {
  id: string;
};

type TodoCompleteBody = {
  completed?: string | string[];
};

const parseFormCompletedValue = (value: string | string[] | undefined): boolean | null => {
  const rawValue = Array.isArray(value) ? value[value.length - 1] : value;

  if (rawValue === 'true') {
    return true;
  }

  if (rawValue === 'false') {
    return false;
  }

  return null;
};

export const setTodoCompletedFromFormAndRedirect = async (
  req: Request<TodoCompleteParams, {}, TodoCompleteBody>,
  res: Response,
  next: NextFunction
) => {
  try {
    const todoId = req.params.id;
    const completed = parseFormCompletedValue(req.body.completed);

    if (todoId && completed !== null) {
      await setTodoItemCompleted(getBaseUrl(req), todoId, completed);
    }

    refreshTodoPage(res, '/todo-form');
  } catch (error) {
    next(error);
  }
};

