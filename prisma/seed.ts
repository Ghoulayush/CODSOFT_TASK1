import { PrismaClient, Role, AttendanceStatus, PaymentStatus } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding database...")

  const passwordHash = await bcrypt.hash("admin123", 12)

  // Admin user
  const admin = await prisma.user.upsert({
    where: { email: "admin@edumanage.edu" },
    update: {},
    create: {
      email: "admin@edumanage.edu",
      passwordHash,
      firstName: "Admin",
      lastName: "User",
      role: Role.ADMIN,
    },
  })

  // Teacher users
  const teacherUsers = await Promise.all([
    prisma.user.upsert({
      where: { email: "sarah.johnson@edumanage.edu" },
      update: {},
      create: {
        email: "sarah.johnson@edumanage.edu",
        passwordHash: await bcrypt.hash("teacher123", 12),
        firstName: "Sarah",
        lastName: "Johnson",
        role: Role.TEACHER,
      },
    }),
    prisma.user.upsert({
      where: { email: "michael.chen@edumanage.edu" },
      update: {},
      create: {
        email: "michael.chen@edumanage.edu",
        passwordHash: await bcrypt.hash("teacher123", 12),
        firstName: "Michael",
        lastName: "Chen",
        role: Role.TEACHER,
      },
    }),
  ])

  const teachers = await Promise.all([
    prisma.teacher.upsert({
      where: { teacherId: "TCH-0001" },
      update: {},
      create: {
        userId: teacherUsers[0].id,
        teacherId: "TCH-0001",
        subject: "Mathematics",
        department: "Science",
        qualification: "M.Sc. Mathematics",
        experience: 8,
        phone: "+1 555-0101",
        salary: 65000,
      },
    }),
    prisma.teacher.upsert({
      where: { teacherId: "TCH-0002" },
      update: {},
      create: {
        userId: teacherUsers[1].id,
        teacherId: "TCH-0002",
        subject: "Physics",
        department: "Science",
        qualification: "M.Sc. Physics",
        experience: 5,
        phone: "+1 555-0102",
        salary: 60000,
      },
    }),
  ])

  // Student users
  const studentUsers = await Promise.all([
    prisma.user.upsert({
      where: { email: "alice.smith@student.edu" },
      update: {},
      create: {
        email: "alice.smith@student.edu",
        passwordHash: await bcrypt.hash("student123", 12),
        firstName: "Alice",
        lastName: "Smith",
        role: Role.STUDENT,
      },
    }),
    prisma.user.upsert({
      where: { email: "bob.williams@student.edu" },
      update: {},
      create: {
        email: "bob.williams@student.edu",
        passwordHash: await bcrypt.hash("student123", 12),
        firstName: "Bob",
        lastName: "Williams",
        role: Role.STUDENT,
      },
    }),
    prisma.user.upsert({
      where: { email: "carol.taylor@student.edu" },
      update: {},
      create: {
        email: "carol.taylor@student.edu",
        passwordHash: await bcrypt.hash("student123", 12),
        firstName: "Carol",
        lastName: "Taylor",
        role: Role.STUDENT,
      },
    }),
  ])

  const students = await Promise.all([
    prisma.student.upsert({
      where: { studentId: "STU-0001" },
      update: {},
      create: {
        userId: studentUsers[0].id,
        studentId: "STU-0001",
        gradeLevel: "Grade 10",
        section: "A",
        rollNumber: "01",
        parentName: "John Smith",
        parentPhone: "+1 555-0201",
      },
    }),
    prisma.student.upsert({
      where: { studentId: "STU-0002" },
      update: {},
      create: {
        userId: studentUsers[1].id,
        studentId: "STU-0002",
        gradeLevel: "Grade 10",
        section: "A",
        rollNumber: "02",
        parentName: "Linda Williams",
        parentPhone: "+1 555-0202",
      },
    }),
    prisma.student.upsert({
      where: { studentId: "STU-0003" },
      update: {},
      create: {
        userId: studentUsers[2].id,
        studentId: "STU-0003",
        gradeLevel: "Grade 10",
        section: "B",
        rollNumber: "01",
        parentName: "Robert Taylor",
        parentPhone: "+1 555-0203",
      },
    }),
  ])

  // Classes
  const mathClass = await prisma.class.upsert({
    where: { code: "MATH101" },
    update: {},
    create: {
      name: "Mathematics 101",
      code: "MATH101",
      description: "Grade 10 Mathematics",
      teacherId: teachers[0].id,
      gradeLevel: "Grade 10",
      section: "A",
      roomNumber: "101",
    },
  })

  const physicsClass = await prisma.class.upsert({
    where: { code: "PHYS101" },
    update: {},
    create: {
      name: "Physics 101",
      code: "PHYS101",
      description: "Grade 10 Physics",
      teacherId: teachers[1].id,
      gradeLevel: "Grade 10",
      section: "B",
      roomNumber: "201",
    },
  })

  // Enrollments
  await prisma.enrollment.upsert({
    where: { studentId_classId: { studentId: students[0].id, classId: mathClass.id } },
    update: {},
    create: { studentId: students[0].id, classId: mathClass.id },
  })
  await prisma.enrollment.upsert({
    where: { studentId_classId: { studentId: students[1].id, classId: mathClass.id } },
    update: {},
    create: { studentId: students[1].id, classId: mathClass.id },
  })
  await prisma.enrollment.upsert({
    where: { studentId_classId: { studentId: students[2].id, classId: physicsClass.id } },
    update: {},
    create: { studentId: students[2].id, classId: physicsClass.id },
  })

  // Exams
  const midterm = await prisma.exam.upsert({
    where: { id: "seed-midterm" },
    update: {},
    create: {
      id: "seed-midterm",
      title: "Midterm Exam",
      classId: mathClass.id,
      subject: "Mathematics",
      examType: "MIDTERM",
      maxMarks: 100,
      passingMarks: 40,
      examDate: new Date(),
      duration: 90,
      isPublished: true,
    },
  })

  // Results
  await prisma.result.upsert({
    where: { studentId_examId: { studentId: students[0].id, examId: midterm.id } },
    update: {},
    create: {
      studentId: students[0].id,
      examId: midterm.id,
      marksObtained: 85,
      grade: "A",
      published: true,
    },
  })
  await prisma.result.upsert({
    where: { studentId_examId: { studentId: students[1].id, examId: midterm.id } },
    update: {},
    create: {
      studentId: students[1].id,
      examId: midterm.id,
      marksObtained: 72,
      grade: "B",
      published: true,
    },
  })

  // Attendance
  await prisma.attendance.upsert({
    where: {
      studentId_classId_date: {
        studentId: students[0].id,
        classId: mathClass.id,
        date: new Date(),
      },
    },
    update: {},
    create: {
      studentId: students[0].id,
      classId: mathClass.id,
      date: new Date(),
      status: AttendanceStatus.PRESENT,
    },
  })
  await prisma.attendance.upsert({
    where: {
      studentId_classId_date: {
        studentId: students[1].id,
        classId: mathClass.id,
        date: new Date(),
      },
    },
    update: {},
    create: {
      studentId: students[1].id,
      classId: mathClass.id,
      date: new Date(),
      status: AttendanceStatus.ABSENT,
    },
  })

  // Fees
  await prisma.fee.upsert({
    where: { id: "seed-fee-1" },
    update: {},
    create: {
      id: "seed-fee-1",
      studentId: students[0].id,
      title: "Tuition Fee - Fall 2024",
      description: "Semester tuition fee",
      amount: 1200,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: PaymentStatus.PENDING,
    },
  })
  await prisma.fee.upsert({
    where: { id: "seed-fee-2" },
    update: {},
    create: {
      id: "seed-fee-2",
      studentId: students[1].id,
      title: "Tuition Fee - Fall 2024",
      description: "Semester tuition fee",
      amount: 1200,
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      status: PaymentStatus.OVERDUE,
    },
  })

  console.log("✅ Seed complete")
  console.log(`   Admin:    admin@edumanage.edu / admin123`)
  console.log(`   Teacher:  sarah.johnson@edumanage.edu / teacher123`)
  console.log(`   Student:  alice.smith@student.edu / student123`)
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
