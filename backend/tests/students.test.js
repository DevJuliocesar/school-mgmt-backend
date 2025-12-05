// Mock dependencies before any imports to prevent initialization errors
jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: {
      send: jest.fn().mockResolvedValue({ data: { id: 'test-id' }, error: null })
    }
  }))
}));

jest.mock('../src/utils/send-email', () => ({
  sendMail: jest.fn().mockResolvedValue(true)
}));

jest.mock('../src/utils/send-account-verification-email', () => ({
  sendAccountVerificationEmail: jest.fn().mockResolvedValue(true)
}));

// Mock config to avoid environment variable issues
jest.mock('../src/config/env', () => ({
  env: {
    RESEND_API_KEY: 'test-api-key',
    JWT_ACCESS_TOKEN_SECRET: 'test-secret',
    JWT_REFRESH_TOKEN_SECRET: 'test-refresh-secret',
    CSRF_TOKEN_SECRET: 'test-csrf-secret',
    DATABASE_URL: 'test-db-url',
    COOKIE_DOMAIN: 'localhost'
  }
}));

const studentsController = require('../src/modules/students/students-controller');
const studentsService = require('../src/modules/students/students-service');
const { ApiError } = require('../src/utils/api-error');

// Mock the service layer
jest.mock('../src/modules/students/students-service');

describe('Students Controller - Unit Tests', () => {
  let mockReq, mockRes, mockNext;

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();

    // Setup mock request object
    mockReq = {
      query: {},
      body: {},
      params: {},
      user: { id: 1 }
    };

    // Setup mock response object
    mockRes = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
    };

    // Setup mock next function
    mockNext = jest.fn();
  });

  describe('GET /api/v1/students - List all students', () => {
    it('should return paginated students successfully', async () => {
      const mockStudents = {
        data: [
          { id: 1, name: 'John Doe', email: 'john@example.com' },
          { id: 2, name: 'Jane Doe', email: 'jane@example.com' }
        ],
        pagination: { page: 1, limit: 10, total: 2 }
      };

      mockReq.query = { page: 1, limit: 10 };
      studentsService.getStudents.mockResolvedValue(mockStudents);

      await studentsController.handleGetAllStudents(mockReq, mockRes);

      expect(studentsService.getStudents).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: undefined,
        className: undefined,
        sectionName: undefined
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockStudents);
      expect(mockRes.json).toHaveBeenCalledTimes(1);
    });

    it('should handle default pagination values', async () => {
      const mockStudents = {
        data: [{ id: 1, name: 'John Doe' }],
        pagination: { page: 1, limit: 10, total: 1 }
      };

      mockReq.query = {};
      studentsService.getStudents.mockResolvedValue(mockStudents);

      await studentsController.handleGetAllStudents(mockReq, mockRes);

      expect(studentsService.getStudents).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: undefined,
        className: undefined,
        sectionName: undefined
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockStudents);
    });

    it('should handle search query parameter', async () => {
      const mockStudents = {
        data: [{ id: 1, name: 'John Doe' }],
        pagination: { page: 1, limit: 10, total: 1 }
      };

      mockReq.query = { page: 1, limit: 10, search: 'John' };
      studentsService.getStudents.mockResolvedValue(mockStudents);

      await studentsController.handleGetAllStudents(mockReq, mockRes);

      expect(studentsService.getStudents).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: 'John',
        className: undefined,
        sectionName: undefined
      });
    });

    it('should handle className filter', async () => {
      const mockStudents = {
        data: [{ id: 1, name: 'John Doe' }],
        pagination: { page: 1, limit: 10, total: 1 }
      };

      mockReq.query = { page: 1, limit: 10, className: 'Grade 10' };
      studentsService.getStudents.mockResolvedValue(mockStudents);

      await studentsController.handleGetAllStudents(mockReq, mockRes);

      expect(studentsService.getStudents).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: undefined,
        className: 'Grade 10',
        sectionName: undefined
      });
    });

    it('should handle sectionName filter', async () => {
      const mockStudents = {
        data: [{ id: 1, name: 'John Doe' }],
        pagination: { page: 1, limit: 10, total: 1 }
      };

      mockReq.query = { page: 1, limit: 10, sectionName: 'A' };
      studentsService.getStudents.mockResolvedValue(mockStudents);

      await studentsController.handleGetAllStudents(mockReq, mockRes);

      expect(studentsService.getStudents).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: undefined,
        className: undefined,
        sectionName: 'A'
      });
    });

    it('should handle multiple filters together', async () => {
      const mockStudents = {
        data: [{ id: 1, name: 'John Doe' }],
        pagination: { page: 1, limit: 10, total: 1 }
      };

      mockReq.query = {
        page: 2,
        limit: 20,
        search: 'John',
        className: 'Grade 10',
        sectionName: 'A'
      };
      studentsService.getStudents.mockResolvedValue(mockStudents);

      await studentsController.handleGetAllStudents(mockReq, mockRes);

      expect(studentsService.getStudents).toHaveBeenCalledWith({
        page: 2,
        limit: 20,
        search: 'John',
        className: 'Grade 10',
        sectionName: 'A'
      });
    });

    it('should handle service errors', async () => {
      const error = new ApiError(404, 'Students not found');
      mockReq.query = { page: 1, limit: 10 };
      studentsService.getStudents.mockRejectedValue(error);

      await expect(
        studentsController.handleGetAllStudents(mockReq, mockRes)
      ).rejects.toThrow(ApiError);

      expect(studentsService.getStudents).toHaveBeenCalled();
      expect(mockRes.json).not.toHaveBeenCalled();
    });
  });

  describe('POST /api/v1/students - Create new student', () => {
    it('should create a new student successfully', async () => {
      const studentData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        gender: 'Male',
        phone: '1234567890',
        currentAddress: '123 Main St',
        permanentAddress: '123 Main St',
        motherName: 'Jane Doe',
        motherPhone: '0987654321',
        fatherName: 'John Doe Sr',
        fatherPhone: '1122334455',
        class: 'Grade 10',
        section: 'A',
        roll: 1,
        dob: '2010-01-01'
      };

      const mockResponse = {
        message: 'Student added and verification email sent successfully.'
      };

      mockReq.body = studentData;
      studentsService.addNewStudent.mockResolvedValue(mockResponse);

      await studentsController.handleAddStudent(mockReq, mockRes);

      expect(studentsService.addNewStudent).toHaveBeenCalledWith(studentData);
      expect(studentsService.addNewStudent).toHaveBeenCalledTimes(1);
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
      expect(mockRes.json).toHaveBeenCalledTimes(1);
    });

    it('should handle student creation with minimal required fields', async () => {
      const studentData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
      };

      const mockResponse = {
        message: 'Student added and verification email sent successfully.'
      };

      mockReq.body = studentData;
      studentsService.addNewStudent.mockResolvedValue(mockResponse);

      await studentsController.handleAddStudent(mockReq, mockRes);

      expect(studentsService.addNewStudent).toHaveBeenCalledWith(studentData);
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
    });

    it('should handle email send failure gracefully', async () => {
      const studentData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
      };

      const mockResponse = {
        message: 'Student added, but failed to send verification email.'
      };

      mockReq.body = studentData;
      studentsService.addNewStudent.mockResolvedValue(mockResponse);

      await studentsController.handleAddStudent(mockReq, mockRes);

      expect(studentsService.addNewStudent).toHaveBeenCalledWith(studentData);
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
    });

    it('should handle service errors', async () => {
      const studentData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
      };

      const error = new ApiError(500, 'Unable to add student');
      mockReq.body = studentData;
      studentsService.addNewStudent.mockRejectedValue(error);

      await expect(
        studentsController.handleAddStudent(mockReq, mockRes)
      ).rejects.toThrow(ApiError);

      expect(studentsService.addNewStudent).toHaveBeenCalledWith(studentData);
      expect(mockRes.json).not.toHaveBeenCalled();
    });

    it('should pass all student data to service', async () => {
      const studentData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        gender: 'Male',
        phone: '1234567890',
        currentAddress: '123 Main St',
        permanentAddress: '456 Main St',
        motherName: 'Jane Doe',
        motherPhone: '0987654321',
        guardianName: 'Guardian Name',
        guardianPhone: '1122334455',
        relationOfGuardian: 'Uncle',
        class: 'Grade 10',
        section: 'A',
        roll: 1,
        dob: '2010-01-01',
        fatherName: 'John Doe Sr',
        fatherPhone: '9988776655'
      };

      const mockResponse = {
        message: 'Student added and verification email sent successfully.'
      };

      mockReq.body = studentData;
      studentsService.addNewStudent.mockResolvedValue(mockResponse);

      await studentsController.handleAddStudent(mockReq, mockRes);

      expect(studentsService.addNewStudent).toHaveBeenCalledWith(studentData);
    });
  });

  describe('PUT /api/v1/students/:id - Update student', () => {
    it('should update student successfully', async () => {
      const updateData = {
        name: 'John Updated',
        phone: '9999999999',
        currentAddress: '456 Updated St'
      };

      const mockResponse = {
        message: 'Student updated successfully'
      };

      mockReq.params = { id: '1' };
      mockReq.body = updateData;
      studentsService.updateStudent.mockResolvedValue(mockResponse);

      await studentsController.handleUpdateStudent(mockReq, mockRes);

      expect(studentsService.updateStudent).toHaveBeenCalledWith({
        ...updateData,
        userId: '1'
      });
      expect(studentsService.updateStudent).toHaveBeenCalledTimes(1);
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
      expect(mockRes.json).toHaveBeenCalledTimes(1);
    });

    it('should update student email', async () => {
      const updateData = {
        email: 'john.updated@example.com'
      };

      const mockResponse = {
        message: 'Student updated successfully'
      };

      mockReq.params = { id: '1' };
      mockReq.body = updateData;
      studentsService.updateStudent.mockResolvedValue(mockResponse);

      await studentsController.handleUpdateStudent(mockReq, mockRes);

      expect(studentsService.updateStudent).toHaveBeenCalledWith({
        email: 'john.updated@example.com',
        userId: '1'
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
    });

    it('should update student systemAccess', async () => {
      const updateData = {
        systemAccess: true
      };

      const mockResponse = {
        message: 'Student updated successfully'
      };

      mockReq.params = { id: '1' };
      mockReq.body = updateData;
      studentsService.updateStudent.mockResolvedValue(mockResponse);

      await studentsController.handleUpdateStudent(mockReq, mockRes);

      expect(studentsService.updateStudent).toHaveBeenCalledWith({
        systemAccess: true,
        userId: '1'
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
    });

    it('should handle multiple field updates', async () => {
      const updateData = {
        name: 'John Updated',
        email: 'john.updated@example.com',
        phone: '9999999999',
        currentAddress: '456 Updated St',
        systemAccess: false
      };

      const mockResponse = {
        message: 'Student updated successfully'
      };

      mockReq.params = { id: '1' };
      mockReq.body = updateData;
      studentsService.updateStudent.mockResolvedValue(mockResponse);

      await studentsController.handleUpdateStudent(mockReq, mockRes);

      expect(studentsService.updateStudent).toHaveBeenCalledWith({
        ...updateData,
        userId: '1'
      });
    });

    it('should handle service errors', async () => {
      const updateData = {
        name: 'John Updated'
      };

      const error = new ApiError(404, 'Student not found');
      mockReq.params = { id: '999' };
      mockReq.body = updateData;
      studentsService.updateStudent.mockRejectedValue(error);

      await expect(
        studentsController.handleUpdateStudent(mockReq, mockRes)
      ).rejects.toThrow(ApiError);

      expect(studentsService.updateStudent).toHaveBeenCalledWith({
        ...updateData,
        userId: '999'
      });
      expect(mockRes.json).not.toHaveBeenCalled();
    });

    it('should correctly extract id from params and add to payload', async () => {
      const updateData = {
        name: 'John Updated'
      };

      const mockResponse = {
        message: 'Student updated successfully'
      };

      mockReq.params = { id: '123' };
      mockReq.body = updateData;
      studentsService.updateStudent.mockResolvedValue(mockResponse);

      await studentsController.handleUpdateStudent(mockReq, mockRes);

      expect(studentsService.updateStudent).toHaveBeenCalledWith({
        name: 'John Updated',
        userId: '123'
      });
    });
  });

  describe('DELETE /api/v1/students/:id - Delete student', () => {
    it('should delete student successfully', async () => {
      const mockResponse = {
        message: 'Student deleted successfully'
      };

      mockReq.params = { id: '1' };
      studentsService.deleteStudent.mockResolvedValue(mockResponse);

      await studentsController.handleDeleteStudent(mockReq, mockRes);

      expect(studentsService.deleteStudent).toHaveBeenCalledWith('1');
      expect(studentsService.deleteStudent).toHaveBeenCalledTimes(1);
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
      expect(mockRes.json).toHaveBeenCalledTimes(1);
    });

    it('should handle different student ids', async () => {
      const mockResponse = {
        message: 'Student deleted successfully'
      };

      mockReq.params = { id: '999' };
      studentsService.deleteStudent.mockResolvedValue(mockResponse);

      await studentsController.handleDeleteStudent(mockReq, mockRes);

      expect(studentsService.deleteStudent).toHaveBeenCalledWith('999');
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
    });

    it('should handle service errors when student not found', async () => {
      const error = new ApiError(404, 'Student not found');
      mockReq.params = { id: '999' };
      studentsService.deleteStudent.mockRejectedValue(error);

      await expect(
        studentsController.handleDeleteStudent(mockReq, mockRes)
      ).rejects.toThrow(ApiError);

      expect(studentsService.deleteStudent).toHaveBeenCalledWith('999');
      expect(mockRes.json).not.toHaveBeenCalled();
    });

    it('should handle service errors when delete fails', async () => {
      const error = new ApiError(500, 'Unable to delete student');
      mockReq.params = { id: '1' };
      studentsService.deleteStudent.mockRejectedValue(error);

      await expect(
        studentsController.handleDeleteStudent(mockReq, mockRes)
      ).rejects.toThrow(ApiError);

      expect(studentsService.deleteStudent).toHaveBeenCalledWith('1');
      expect(mockRes.json).not.toHaveBeenCalled();
    });

    it('should correctly extract id from params', async () => {
      const mockResponse = {
        message: 'Student deleted successfully'
      };

      mockReq.params = { id: '12345' };
      studentsService.deleteStudent.mockResolvedValue(mockResponse);

      await studentsController.handleDeleteStudent(mockReq, mockRes);

      expect(studentsService.deleteStudent).toHaveBeenCalledWith('12345');
      expect(studentsService.deleteStudent).toHaveBeenCalledTimes(1);
    });
  });
});
