const { z } = require("zod");

const createStudentSchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Name is required'),
        email: z.string().email('Invalid email'),
        gender: z.string().optional(),
        phone: z.string().optional(),
        currentAddress: z.string().optional(),
        permanentAddress: z.string().optional(),
        motherName: z.string().optional(),
        motherPhone: z.string().optional(),
        guardianName: z.string().optional(),
        guardianPhone: z.string().optional(),
        relationOfGuardian: z.string().optional(),
        class: z.string().optional(),
        section: z.string().optional(),
        roll: z.number().int().positive().optional(),
        dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
        fatherName: z.string().optional(),
        fatherPhone: z.string().optional()
    })
});

const updateStudentSchema = z.object({
    params: z.object({
        id: z.string().regex(/^\d+$/, 'ID must be a number')
    }),
    body: z.object({
        name: z.string().min(1, 'Name is required').optional(),
        email: z.string().email('Invalid email').optional(),
        gender: z.string().optional(),
        phone: z.string().optional(),
        currentAddress: z.string().optional(),
        permanentAddress: z.string().optional(),
        motherName: z.string().optional(),
        motherPhone: z.string().optional(),
        guardianName: z.string().optional(),
        guardianPhone: z.string().optional(),
        relationOfGuardian: z.string().optional(),
        class: z.string().optional(),
        section: z.string().optional(),
        roll: z.number().int().positive().optional(),
        dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
        fatherName: z.string().optional(),
        fatherPhone: z.string().optional(),
        systemAccess: z.boolean().optional()
    })
});

const getStudentDetailSchema = z.object({
    params: z.object({
        id: z.string().regex(/^\d+$/, 'ID must be a number')
    })
});

const deleteStudentSchema = z.object({
    params: z.object({
        id: z.string().regex(/^\d+$/, 'ID must be a number')
    })
});

const setStudentStatusSchema = z.object({
    params: z.object({
        id: z.string().regex(/^\d+$/, 'ID must be a number')
    }),
    body: z.object({
        status: z.boolean({ required_error: 'Status is required' }),
        reviewerId: z.number().int().positive({ message: 'Reviewer ID must be a positive integer' }).optional()
    })
});

const getAllStudentsSchema = z.object({
    query: z.object({
        page: z.string().regex(/^\d+$/, 'Page must be a number').optional(),
        limit: z.string().regex(/^\d+$/, 'Limit must be a number').optional(),
        search: z.string().optional(),
        className: z.string().optional(),
        sectionName: z.string().optional()
    })
});

module.exports = {
    createStudentSchema,
    updateStudentSchema,
    getStudentDetailSchema,
    deleteStudentSchema,
    setStudentStatusSchema,
    getAllStudentsSchema
};

