import { Router } from 'express';
import {
	createTodoFromFormAndRedirect,
	deleteTodoFromFormAndRedirect,
	renderTodoPage,
	setTodoCompletedFromFormAndRedirect,
} from '../features/todoFormSubmit/todoFormPageController';
import {
	createTodoFromDatastarSignals,
	deleteTodoFromDatastarSignals,
	renderTodoDatastarPage,
	setTodoCompletedFromDatastarSignals,
} from '../features/todoFormSubmit/todoDatastarPageController';

const router = Router();

router.get('/', (_req, res) => {
	res.render('pages/homePage', {
	});
});

router.get('/todo-form', renderTodoPage);
router.post('/todo-form/create', createTodoFromFormAndRedirect);
router.post('/todo-form/complete/:id', setTodoCompletedFromFormAndRedirect);
router.post('/todo-form/delete/:id', deleteTodoFromFormAndRedirect);

router.get('/todo-datastar', renderTodoDatastarPage);
router.post('/todo-datastar/create', createTodoFromDatastarSignals);
router.patch('/todo-datastar/complete/:id/:completed', setTodoCompletedFromDatastarSignals);
router.delete('/todo-datastar/delete/:id', deleteTodoFromDatastarSignals);

export default router;
