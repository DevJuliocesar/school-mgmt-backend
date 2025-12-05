const asyncHandler = require("express-async-handler");
const studentsService = require("./students-service");

const handleGetAllStudents = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, search, className, sectionName } = req.query;
    const result = await studentsService.getStudents({ page, limit, search, className, sectionName });
    res.json(result);
});

const handleAddStudent = asyncHandler(async (req, res) => {
    const payload = req.body;
    const message = await studentsService.addNewStudent(payload);
    res.json(message);
});

const handleUpdateStudent = asyncHandler(async (req, res) => {
    const payload = req.body;
    payload.userId = req.params.id;
    const message = await studentsService.updateStudent(payload);
    res.json(message);
});

const handleGetStudentDetail = asyncHandler(async (req, res) => {
    //write your code

});

const handleStudentStatus = asyncHandler(async (req, res) => {
    //write your code

});

const handleDeleteStudent = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const message = await studentsService.deleteStudent(id);
    res.json(message);
});

module.exports = {
    handleGetAllStudents,
    handleGetStudentDetail,
    handleAddStudent,
    handleStudentStatus,
    handleUpdateStudent,
    handleDeleteStudent
};
