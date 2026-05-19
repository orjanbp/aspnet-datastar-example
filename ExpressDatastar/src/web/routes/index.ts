import { Router } from 'express';
import {
	createTodoFromFormAndRedirect,
	deleteTodoFromFormAndRedirect,
	renderTodoPage
} from '../features/todoFormSubmit/todoFormPageController';

const router = Router();

router.get('/', (_req, res) => {
	res.render('pages/homePage', {
	});
});

router.get('/todo-form', renderTodoPage);
router.post('/todo-form/create', createTodoFromFormAndRedirect);
router.post('/todo-form/delete/:id', deleteTodoFromFormAndRedirect);

export default router;
