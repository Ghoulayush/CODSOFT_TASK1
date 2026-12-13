import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z
  .object({
    firstName: z.string().min(2, 'First name is required'),
    lastName: z.string().min(2, 'Last name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
    role: z.enum(['ADMIN', 'TEACHER', 'STUDENT']),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const studentSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  parentName: z.string().optional(),
  parentPhone: z.string().optional(),
  parentEmail: z.string().optional(),
  gradeLevel: z.string().optional(),
  section: z.string().optional(),
  rollNumber: z.string().optional(),
  isActive: z.boolean().default(true),
})

export const teacherSchema = z.object({
  teacherId: z.string().min(1, 'Teacher ID is required'),
  employeeId: z.string().optional(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  subject: z.string().optional(),
  department: z.string().optional(),
  qualification: z.string().optional(),
  experience: z.string().optional(),
  hireDate: z.string().optional(),
  address: z.string().optional(),
  salary: z.string().optional(),
  isActive: z.boolean().default(true),
})

export const classSchema = z.object({
  name: z.string().min(1, 'Class name is required'),
  code: z.string().min(1, 'Class code is required'),
  description: z.string().optional(),
  teacherId: z.string().min(1, 'Teacher is required'),
  gradeLevel: z.string().optional(),
  section: z.string().optional(),
  roomNumber: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isActive: z.boolean().default(true),
})

export const attendanceSchema = z.object({
  classId: z.string().min(1, 'Class is required'),
  date: z.string().min(1, 'Date is required'),
  records: z.array(
    z.object({
      studentId: z.string(),
      status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']),
      remarks: z.string().optional(),
    })
  ),
})

export const examSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  classId: z.string().min(1, 'Class is required'),
  subject: z.string().min(1, 'Subject is required'),
  examType: z.string().min(1, 'Exam type is required'),
  maxMarks: z.number().min(1, 'Max marks required'),
  passingMarks: z.number().min(0, 'Passing marks required'),
  examDate: z.string().min(1, 'Exam date is required'),
  duration: z.number().optional(),
  description: z.string().optional(),
  isPublished: z.boolean().default(false),
})

export const resultSchema = z.object({
  examId: z.string().min(1, 'Exam is required'),
  studentId: z.string().min(1, 'Student is required'),
  marksObtained: z.number().min(0, 'Marks cannot be negative'),
  grade: z.string().optional(),
  remarks: z.string().optional(),
  published: z.boolean().default(false),
})

export const feeSchema = z.object({
  studentId: z.string().min(1, 'Student is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  amount: z.string().min(1, 'Amount is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  status: z.enum(['PENDING', 'PAID', 'PARTIAL', 'OVERDUE', 'REFUNDED']),
})

export const feePaymentSchema = z.object({
  feeId: z.string().min(1, 'Fee is required'),
  studentId: z.string().min(1, 'Student is required'),
  amount: z.string().min(1, 'Amount is required'),
  method: z.string().min(1, 'Payment method is required'),
  transactionId: z.string().optional(),
  receiptUrl: z.string().optional(),
  notes: z.string().optional(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type StudentInput = z.infer<typeof studentSchema>
export type TeacherInput = z.infer<typeof teacherSchema>
export type ClassInput = z.infer<typeof classSchema>
export type AttendanceInput = z.infer<typeof attendanceSchema>
export type ExamInput = z.infer<typeof examSchema>
export type ResultInput = z.infer<typeof resultSchema>
export type FeeInput = z.infer<typeof feeSchema>
export type FeePaymentInput = z.infer<typeof feePaymentSchema>
