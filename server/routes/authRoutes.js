const express = require('express');
const {
    loginUser,
    createAdminQrSession,
    getAdminQrSessionStatus,
    getAdminQrApprovalDetails,
    approveAdminQrSession,
} = require('../controllers/authController');

const router = express.Router();

router.post('/login', loginUser);
router.post('/admin-qr-session', createAdminQrSession);
router.get('/admin-qr-session/:sessionToken/status', getAdminQrSessionStatus);
router.get('/admin-qr-approve/:approveToken', getAdminQrApprovalDetails);
router.post('/admin-qr-approve/:approveToken', approveAdminQrSession);

module.exports = router;
