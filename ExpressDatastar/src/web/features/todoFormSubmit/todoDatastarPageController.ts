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

type TodoPageViewModel = {
  incompleteTodos: Array<TodoItem & { priorityLabel: string }>;
  completedTodos: Array<TodoItem & { priorityLabel: string }>;
  todayDate: string;
  statusMessage: string;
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
  signals?: {
    todoForm?: {
      name?: string;
      description?: string;
      dueDate?: string;
      priority?: number | string;
    };
  };
  'todoForm.name'?: string;
  'todoForm.description'?: string;
  'todoForm.dueDate'?: string;
  'todoForm.priority'?: number | string;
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

const getTodoCreateBodyFromRequest = (body: TodoItemBody | TodoFormSignals): TodoItemBody | null => {
  const signalBody = body as TodoFormSignals;
  const legacyBody = body as TodoItemBody;
  const nestedForm = signalBody.todoForm ?? signalBody.signals?.todoForm;

  const name = trimStringValue(nestedForm?.name ?? signalBody['todoForm.name'] ?? legacyBody.name);
  const description = trimStringValue(
    nestedForm?.description ?? signalBody['todoForm.description'] ?? legacyBody.description
  );
  const dueDate = trimStringValue(
    nestedForm?.dueDate ?? signalBody['todoForm.dueDate'] ?? legacyBody.dueDate
  );
  const priority = parsePriorityValue(
    nestedForm?.priority ?? signalBody['todoForm.priority'] ?? legacyBody.priority
  );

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

const getTodoViewModel = async (
  baseUrl: string,
  statusMessage: string = ''
): Promise<TodoPageViewModel> => {
  const items = await getTodoItems(baseUrl);
  const todayDate = new Date().toISOString().split('T')[0] ?? '';
  const todos = items.toReversed().map((item) => ({
    ...item,
    priorityLabel: todoPriorityLabels[item.priority],
  }));

  return {
    incompleteTodos: todos.filter((item) => !item.completed),
    completedTodos: todos.filter((item) => item.completed),
    todayDate,
    statusMessage,
  };
};

const renderDatastarRegionsPatch = async (
  req: Request,
  res: Response,
  statusMessage: string = ''
) => {
  const model = await getTodoViewModel(getBaseUrl(req), statusMessage);
  res.type('text/html');
  res.render('partials/todoDatastarRegions', model);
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
  req: Request<{}, {}, TodoItemBody | TodoFormSignals>,
  res: Response,
  next: NextFunction
) => {
  try {
    const body = getTodoCreateBodyFromRequest(req.body);

    if (body) {
      await createTodoItem(getBaseUrl(req), body);
      await renderDatastarRegionsPatch(req, res);
      return;
    }

    await renderDatastarRegionsPatch(req, res, 'Todo name and priority are required.');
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
      await renderDatastarRegionsPatch(req, res);
      return;
    }

    await renderDatastarRegionsPatch(req, res, 'Todo item id is missing.');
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
      await renderDatastarRegionsPatch(req, res);
      return;
    }

    await renderDatastarRegionsPatch(req, res, 'Todo completion value is invalid.');
  } catch (error) {
    next(error);
  }
};
