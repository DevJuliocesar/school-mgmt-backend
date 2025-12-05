const express = require("express");
const router = express.Router();
const studentController = require("./students-controller");
const { validateRequest } = require("../../utils");
const { 
    createStudentSchema, 
    updateStudentSchema, 
    getStudentDetailSchema, 
    deleteStudentSchema, 
    setStudentStatusSchema,
    getAllStudentsSchema 
} = require("./students-schema");

router.get("", validateRequest(getAllStudentsSchema), studentController.handleGetAllStudents);
router.post("", validateRequest(createStudentSchema), studentController.handleAddStudent);
router.get("/:id", validateRequest(getStudentDetailSchema), studentController.handleGetStudentDetail);
router.post("/:id/status", validateRequest(setStudentStatusSchema), studentController.handleStudentStatus);
router.put("/:id", validateRequest(updateStudentSchema), studentController.handleUpdateStudent);
router.delete("/:id", validateRequest(deleteStudentSchema), studentController.handleDeleteStudent);

module.exports = { studentsRoutes: router };
