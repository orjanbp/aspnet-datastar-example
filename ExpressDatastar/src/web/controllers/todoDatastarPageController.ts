import { NextFunction, Request, Response } from 'express';
import { TodoItem, TodoItemBody } from '../../api/models/todoItem';
import { TodoPriority } from '../../api/models/todoPriority';
import {
  createTodoItem,
  deleteTodoItem,
  getTodoItems,
  setTodoItemCompleted,
} from '../../api/clients/todoFormClient';

const getBaseUrl = (req: Request): string => `${req.protocol}://${req.get('host')}`;

type TodoPageViewModel = {
  incompleteTodos: Array<TodoItem>;
  completedTodos: Array<TodoItem>;
  todayDate: string;
};

type TodoDeleteParams = {
  id: string;
};

type TodoCompleteParams = {
  id: string;
  completed: string;
};

type TodoFormSignals = {
  todoForm?: {
    name?: string;
    description?: string;
    dueDate?: string;
    priority?: number | string;
  };
};

const trimStringValue = (value: unknown): string => {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim();
};

const parsePriorityValue = (value: unknown): number => {
  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'string') {
    return Number(value);
  }

  return Number.NaN;
};

const parseCompletedValue = (value: string): boolean | null => {
  if (value === 'true') {
    return true;
  }

  if (value === 'false') {
    return false;
  }

  return null;
};

const getTodoCreateBodyFromRequest = (body: TodoFormSignals): TodoItemBody | null => {
  const name = trimStringValue(body.todoForm?.name);
  const description = trimStringValue(body.todoForm?.description);
  const dueDate = trimStringValue(body.todoForm?.dueDate);
  const priority = parsePriorityValue(body.todoForm?.priority);

  if (!name || !(priority in TodoPriority)) {
    return null;
  }

  return {
    name,
    description,
    dueDate,
    priority: priority as TodoPriority,
  };
};

const getTodoViewModel = async (baseUrl: string): Promise<TodoPageViewModel> => {
  const items = await getTodoItems(baseUrl);
  const todayDate = new Date().toISOString().split('T')[0] ?? '';
  const todos = items.toReversed();

  return {
    incompleteTodos: todos.filter((item) => !item.completed),
    completedTodos: todos.filter((item) => item.completed),
    todayDate,
  };
};

const renderItemGroupsPatch = async (
  req: Request,
  res: Response,
) => {
  const model = await getTodoViewModel(getBaseUrl(req));
  res.type('text/html');
  res.render('components/datastar/todoDatastarItemGroupsPatch', model);
};

export const renderTodoDatastarPage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const model = await getTodoViewModel(getBaseUrl(req));

    res.render('pages/todoDatastarPage', model);
  } catch (error) {
    next(error);
  }
};

export const createTodoFromDatastarSignals = async (
  req: Request<{}, {}, TodoFormSignals>,
  res: Response,
  next: NextFunction
) => {
  try {
    const body = getTodoCreateBodyFromRequest(req.body);

    if (body) {
      await createTodoItem(getBaseUrl(req), body);
    }

    await renderItemGroupsPatch(req, res);
  } catch (error) {
    next(error);
  }
};

export const deleteTodoFromDatastarSignals = async (
  req: Request<TodoDeleteParams>,
  res: Response,
  next: NextFunction
) => {
  try {
    const todoId = req.params.id;

    if (!!todoId) {
      await deleteTodoItem(getBaseUrl(req), todoId);
    }

    await renderItemGroupsPatch(req, res);
  } catch (error) {
    next(error);
  }
};

export const setTodoCompletedFromDatastarSignals = async (
  req: Request<TodoCompleteParams>,
  res: Response,
  next: NextFunction
) => {
  try {
    const todoId = req.params.id;
    const completed = parseCompletedValue(req.params.completed);

    if (todoId && completed !== null) {
      await setTodoItemCompleted(getBaseUrl(req), todoId, completed);
    }

    await renderItemGroupsPatch(req, res);
  } catch (error) {
    next(error);
  }
};
