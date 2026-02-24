const router = require('express').Router();
const { getDashboard, getUsers, approveUser, disableUser, deleteUser, reportApplications, reportDiary, reportFeedback } = require('../controllers/adminController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken, requireRole('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.put('/users/:id/approve', approveUser);
router.put('/users/:id/disable', disableUser);
router.delete('/users/:id', deleteUser);
router.get('/reports/applications', reportApplications);
router.get('/reports/diary', reportDiary);
router.get('/reports/feedback', reportFeedback);

module.exports = router;
