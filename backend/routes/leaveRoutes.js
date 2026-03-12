const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');

router.post('/', leaveController.applyLeave); // Student
router.get('/student/:studentId', leaveController.getStudentLeaves); // Student view
router.get('/', leaveController.getLeaves); // Teacher view
router.patch('/:id/review', leaveController.reviewLeave); // Teacher review

module.exports = router;
