import { Router } from 'express';
import {
	createTodoFromFormAndRedirect,
	deleteTodoFromFormAndRedirect,
	renderTodoPage,
	setTodoCompletedFromFormAndRedirect,
} from '../features/todoFormSubmit/todoFormPageController';
import {
	createTodoFromDatastarFormAndRedirect,
	deleteTodoFromDatastarFormAndRedirect,
	renderTodoDatastarPage,
	setTodoCompletedFromDatastarFormAndRedirect,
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
router.post('/todo-datastar/create', createTodoFromDatastarFormAndRedirect);
router.post('/todo-datastar/complete/:id', setTodoCompletedFromDatastarFormAndRedirect);
router.post('/todo-datastar/delete/:id', deleteTodoFromDatastarFormAndRedirect);

export default router;
