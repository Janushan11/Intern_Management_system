const router = require('express').Router();
const { createJob, getJobs, getJob, updateJob, deleteJob, applyJob, getApplicants, updateApplicantStatus } = require('../controllers/jobController');
const { verifyToken, requireRole } = require('../middleware/auth');

// Public
router.get('/', getJobs);
router.get('/:id', getJob);

// Company only
router.post('/', verifyToken, requireRole('company'), createJob);
router.put('/:id', verifyToken, requireRole('company'), updateJob);
router.delete('/:id', verifyToken, requireRole('company'), deleteJob);
router.get('/:id/applicants', verifyToken, requireRole('company'), getApplicants);
router.put('/:id/applicants/:studentId', verifyToken, requireRole('company'), updateApplicantStatus);

// Student only
router.post('/:id/apply', verifyToken, requireRole('student'), applyJob);

module.exports = router;
