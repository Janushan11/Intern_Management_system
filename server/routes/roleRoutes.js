const express = require('express');
const {
    getRoles,
    getPermissions,
    createRole,
    updateRole,
    deleteRole,
} = require('../controllers/roleController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

// All role routes are admin-only
router.use(verifyToken);
router.use(requireRole('admin'));

router.get('/', getRoles);
router.get('/permissions', getPermissions);
router.post('/', createRole);
router.put('/:id', updateRole);
router.delete('/:id', deleteRole);

module.exports = router;
