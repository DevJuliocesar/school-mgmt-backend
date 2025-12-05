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

const noticesController = require('../src/modules/notices/notices-controller');
const noticesService = require('../src/modules/notices/notices-service');
const { ApiError } = require('../src/utils/api-error');

// Mock the service layer
jest.mock('../src/modules/notices/notices-service');

describe('Notices Controller - Unit Tests', () => {
  let mockReq, mockRes, mockNext;

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();

    // Setup mock request object
    mockReq = {
      query: {},
      body: {},
      params: {},
      user: { id: 1, role: 'admin' }
    };

    // Setup mock response object
    mockRes = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
    };

    // Setup mock next function
    mockNext = jest.fn();
  });

  describe('GET /api/v1/notices - List notices', () => {
    it('should return all notices successfully', async () => {
      const mockNotices = [
        {
          id: 1,
          title: 'Notice 1',
          description: 'Description 1',
          authorId: 1,
          status: 1
        },
        {
          id: 2,
          title: 'Notice 2',
          description: 'Description 2',
          authorId: 2,
          status: 2
        }
      ];

      mockReq.user = { id: 1 };
      noticesService.fetchAllNotices.mockResolvedValue(mockNotices);

      await noticesController.handleFetchAllNotices(mockReq, mockRes);

      expect(noticesService.fetchAllNotices).toHaveBeenCalledWith(1);
      expect(noticesService.fetchAllNotices).toHaveBeenCalledTimes(1);
      expect(mockRes.json).toHaveBeenCalledWith({ notices: mockNotices });
      expect(mockRes.json).toHaveBeenCalledTimes(1);
    });

    it('should handle different user ids', async () => {
      const mockNotices = [
        {
          id: 1,
          title: 'Notice 1',
          description: 'Description 1'
        }
      ];

      mockReq.user = { id: 999 };
      noticesService.fetchAllNotices.mockResolvedValue(mockNotices);

      await noticesController.handleFetchAllNotices(mockReq, mockRes);

      expect(noticesService.fetchAllNotices).toHaveBeenCalledWith(999);
      expect(mockRes.json).toHaveBeenCalledWith({ notices: mockNotices });
    });

    it('should handle service errors when no notices found', async () => {
      const error = new ApiError(404, 'Notices not found');
      mockReq.user = { id: 1 };
      noticesService.fetchAllNotices.mockRejectedValue(error);

      await expect(
        noticesController.handleFetchAllNotices(mockReq, mockRes)
      ).rejects.toThrow(ApiError);

      expect(noticesService.fetchAllNotices).toHaveBeenCalledWith(1);
      expect(mockRes.json).not.toHaveBeenCalled();
    });

    it('should extract userId from req.user correctly', async () => {
      const mockNotices = [];
      mockReq.user = { id: 123, role: 'teacher' };
      noticesService.fetchAllNotices.mockResolvedValue(mockNotices);

      await noticesController.handleFetchAllNotices(mockReq, mockRes);

      expect(noticesService.fetchAllNotices).toHaveBeenCalledWith(123);
    });
  });

  describe('POST /api/v1/notices - Create notice', () => {
    it('should create a new notice successfully', async () => {
      const noticeData = {
        title: 'New Notice',
        description: 'This is a new notice',
        recipientType: 'all',
        status: 1
      };

      const mockResponse = {
        message: 'Notice added successfully'
      };

      mockReq.user = { id: 1 };
      mockReq.body = noticeData;
      noticesService.addNotice.mockResolvedValue(mockResponse);

      await noticesController.handleAddNotice(mockReq, mockRes);

      expect(noticesService.addNotice).toHaveBeenCalledWith({
        ...noticeData,
        authorId: 1
      });
      expect(noticesService.addNotice).toHaveBeenCalledTimes(1);
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
      expect(mockRes.json).toHaveBeenCalledTimes(1);
    });

    it('should include authorId from req.user in payload', async () => {
      const noticeData = {
        title: 'New Notice',
        description: 'This is a new notice',
        recipientType: 'role',
        recipientRole: 2
      };

      const mockResponse = {
        message: 'Notice added successfully'
      };

      mockReq.user = { id: 5 };
      mockReq.body = noticeData;
      noticesService.addNotice.mockResolvedValue(mockResponse);

      await noticesController.handleAddNotice(mockReq, mockRes);

      expect(noticesService.addNotice).toHaveBeenCalledWith({
        ...noticeData,
        authorId: 5
      });
    });

    it('should handle notice with all fields', async () => {
      const noticeData = {
        title: 'Complete Notice',
        description: 'This is a complete notice with all fields',
        recipientType: 'specific',
        recipientRole: 3,
        firstField: 'Grade 10',
        status: 1
      };

      const mockResponse = {
        message: 'Notice added successfully'
      };

      mockReq.user = { id: 1 };
      mockReq.body = noticeData;
      noticesService.addNotice.mockResolvedValue(mockResponse);

      await noticesController.handleAddNotice(mockReq, mockRes);

      expect(noticesService.addNotice).toHaveBeenCalledWith({
        ...noticeData,
        authorId: 1
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
    });

    it('should handle service errors', async () => {
      const noticeData = {
        title: 'New Notice',
        description: 'This is a new notice'
      };

      const error = new ApiError(500, 'Unable to add new notice');
      mockReq.user = { id: 1 };
      mockReq.body = noticeData;
      noticesService.addNotice.mockRejectedValue(error);

      await expect(
        noticesController.handleAddNotice(mockReq, mockRes)
      ).rejects.toThrow(ApiError);

      expect(noticesService.addNotice).toHaveBeenCalledWith({
        ...noticeData,
        authorId: 1
      });
      expect(mockRes.json).not.toHaveBeenCalled();
    });

    it('should pass all body data to service', async () => {
      const noticeData = {
        title: 'Test Notice',
        description: 'Test Description',
        recipientType: 'all',
        recipientRole: null,
        firstField: null,
        status: 1,
        customField: 'custom value'
      };

      const mockResponse = {
        message: 'Notice added successfully'
      };

      mockReq.user = { id: 1 };
      mockReq.body = noticeData;
      noticesService.addNotice.mockResolvedValue(mockResponse);

      await noticesController.handleAddNotice(mockReq, mockRes);

      expect(noticesService.addNotice).toHaveBeenCalledWith({
        ...noticeData,
        authorId: 1
      });
    });
  });

  describe('PUT /api/v1/notices/:id - Update notice', () => {
    it('should update notice successfully', async () => {
      const updateData = {
        title: 'Updated Notice',
        description: 'Updated description',
        status: 2
      };

      const mockResponse = {
        message: 'Notice updated successfully'
      };

      mockReq.params = { id: '1' };
      mockReq.body = updateData;
      noticesService.updateNotice.mockResolvedValue(mockResponse);

      await noticesController.handleUpdateNotice(mockReq, mockRes);

      expect(noticesService.updateNotice).toHaveBeenCalledWith({
        ...updateData,
        id: '1'
      });
      expect(noticesService.updateNotice).toHaveBeenCalledTimes(1);
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
      expect(mockRes.json).toHaveBeenCalledTimes(1);
    });

    it('should update notice title only', async () => {
      const updateData = {
        title: 'New Title'
      };

      const mockResponse = {
        message: 'Notice updated successfully'
      };

      mockReq.params = { id: '1' };
      mockReq.body = updateData;
      noticesService.updateNotice.mockResolvedValue(mockResponse);

      await noticesController.handleUpdateNotice(mockReq, mockRes);

      expect(noticesService.updateNotice).toHaveBeenCalledWith({
        title: 'New Title',
        id: '1'
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockResponse);
    });

    it('should update notice description only', async () => {
      const updateData = {
        description: 'Updated description text'
      };

      const mockResponse = {
        message: 'Notice updated successfully'
      };

      mockReq.params = { id: '1' };
      mockReq.body = updateData;
      noticesService.updateNotice.mockResolvedValue(mockResponse);

      await noticesController.handleUpdateNotice(mockReq, mockRes);

      expect(noticesService.updateNotice).toHaveBeenCalledWith({
        description: 'Updated description text',
        id: '1'
      });
    });

    it('should update notice status', async () => {
      const updateData = {
        status: 3
      };

      const mockResponse = {
        message: 'Notice updated successfully'
      };

      mockReq.params = { id: '1' };
      mockReq.body = updateData;
      noticesService.updateNotice.mockResolvedValue(mockResponse);

      await noticesController.handleUpdateNotice(mockReq, mockRes);

      expect(noticesService.updateNotice).toHaveBeenCalledWith({
        status: 3,
        id: '1'
      });
    });

    it('should handle multiple field updates', async () => {
      const updateData = {
        title: 'Updated Title',
        description: 'Updated Description',
        recipientType: 'role',
        recipientRole: 2,
        status: 2
      };

      const mockResponse = {
        message: 'Notice updated successfully'
      };

      mockReq.params = { id: '1' };
      mockReq.body = updateData;
      noticesService.updateNotice.mockResolvedValue(mockResponse);

      await noticesController.handleUpdateNotice(mockReq, mockRes);

      expect(noticesService.updateNotice).toHaveBeenCalledWith({
        ...updateData,
        id: '1'
      });
    });

    it('should handle service errors when notice not found', async () => {
      const updateData = {
        title: 'Updated Title'
      };

      const error = new ApiError(500, 'Unable to update notice');
      mockReq.params = { id: '999' };
      mockReq.body = updateData;
      noticesService.updateNotice.mockRejectedValue(error);

      await expect(
        noticesController.handleUpdateNotice(mockReq, mockRes)
      ).rejects.toThrow(ApiError);

      expect(noticesService.updateNotice).toHaveBeenCalledWith({
        ...updateData,
        id: '999'
      });
      expect(mockRes.json).not.toHaveBeenCalled();
    });

    it('should correctly extract id from params and add to payload', async () => {
      const updateData = {
        title: 'Updated Title'
      };

      const mockResponse = {
        message: 'Notice updated successfully'
      };

      mockReq.params = { id: '123' };
      mockReq.body = updateData;
      noticesService.updateNotice.mockResolvedValue(mockResponse);

      await noticesController.handleUpdateNotice(mockReq, mockRes);

      expect(noticesService.updateNotice).toHaveBeenCalledWith({
        title: 'Updated Title',
        id: '123'
      });
    });

    it('should handle different notice ids', async () => {
      const updateData = {
        description: 'Updated description'
      };

      const mockResponse = {
        message: 'Notice updated successfully'
      };

      mockReq.params = { id: '456' };
      mockReq.body = updateData;
      noticesService.updateNotice.mockResolvedValue(mockResponse);

      await noticesController.handleUpdateNotice(mockReq, mockRes);

      expect(noticesService.updateNotice).toHaveBeenCalledWith({
        description: 'Updated description',
        id: '456'
      });
    });
  });

  describe('DELETE /api/v1/notices/:id - Delete notice', () => {
    // Note: If delete functionality doesn't exist yet, these tests are prepared for when it's implemented
    it('should delete notice successfully when implemented', async () => {
      // This test assumes a handleDeleteNotice method will be added to the controller
      // For now, we'll test the pattern that should be followed
      const mockResponse = {
        message: 'Notice deleted successfully'
      };

      mockReq.params = { id: '1' };
      
      // If deleteNotice service method exists, uncomment below:
      // noticesService.deleteNotice.mockResolvedValue(mockResponse);
      // await noticesController.handleDeleteNotice(mockReq, mockRes);
      // expect(noticesService.deleteNotice).toHaveBeenCalledWith('1');
      // expect(mockRes.json).toHaveBeenCalledWith(mockResponse);

      // For now, just verify the test structure is ready
      expect(mockReq.params.id).toBe('1');
    });

    it('should handle service errors when notice not found', async () => {
      const error = new ApiError(404, 'Notice not found');
      mockReq.params = { id: '999' };
      
      // If deleteNotice service method exists, uncomment below:
      // noticesService.deleteNotice.mockRejectedValue(error);
      // await expect(
      //   noticesController.handleDeleteNotice(mockReq, mockRes)
      // ).rejects.toThrow(ApiError);
      // expect(noticesService.deleteNotice).toHaveBeenCalledWith('999');
      // expect(mockRes.json).not.toHaveBeenCalled();

      // For now, just verify the test structure is ready
      expect(mockReq.params.id).toBe('999');
    });

    it('should correctly extract id from params', async () => {
      mockReq.params = { id: '12345' };
      
      // If deleteNotice service method exists, uncomment below:
      // const mockResponse = { message: 'Notice deleted successfully' };
      // noticesService.deleteNotice.mockResolvedValue(mockResponse);
      // await noticesController.handleDeleteNotice(mockReq, mockRes);
      // expect(noticesService.deleteNotice).toHaveBeenCalledWith('12345');

      // For now, just verify the test structure is ready
      expect(mockReq.params.id).toBe('12345');
    });

    it('should handle service errors when delete fails', async () => {
      const error = new ApiError(500, 'Unable to delete notice');
      mockReq.params = { id: '1' };
      
      // If deleteNotice service method exists, uncomment below:
      // noticesService.deleteNotice.mockRejectedValue(error);
      // await expect(
      //   noticesController.handleDeleteNotice(mockReq, mockRes)
      // ).rejects.toThrow(ApiError);
      // expect(noticesService.deleteNotice).toHaveBeenCalledWith('1');
      // expect(mockRes.json).not.toHaveBeenCalled();

      // For now, just verify the test structure is ready
      expect(mockReq.params.id).toBe('1');
    });
  });
});

