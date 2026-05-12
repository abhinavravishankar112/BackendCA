const router = require('express').Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/task.controller');

router.get('/', auth, ctrl.getAllTasks);
router.post('/', auth, ctrl.createTask);
router.get('/:id', auth, ctrl.getTask);
router.put('/:id', auth, ctrl.updateTask);
router.delete('/:id', auth, ctrl.deleteTask);

module.exports = router;