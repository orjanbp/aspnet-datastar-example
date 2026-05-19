import { NextFunction, Request, Response } from 'express';
import { TodoItem, TodoItemBody } from '../../../api/models/todoItem';
import { TodoPriority, todoPriorityLabels } from '../../../api/models/todoPriority';
import { createTodoItem, deleteTodoItem, getTodoItems } from './todoFormClient';

const getBaseUrl = (req: Request): string => `${req.protocol}://${req.get('host')}`;

const refreshTodoPage = (res: Response) => {
  res.redirect('/todo-form');
};

type TodoPageViewModel = {
  todos: Array<TodoItem & { priorityLabel: string }>;
  todayDate: string;
};
export const renderTodoPage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await getTodoItems(getBaseUrl(req));
    const todayDate = new Date().toISOString().split('T')[0] ?? "";

    const model: TodoPageViewModel = {
      todos: items.toReversed().map((item) => ({
        ...item,
        priorityLabel: todoPriorityLabels[item.priority], // TODO: this should be done in the UI
      })),
    todayDate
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

    refreshTodoPage(res);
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

    refreshTodoPage(res);
  } catch (error) {
    next(error);
  }
};