import { Classroom, Student, Teacher } from '../types/exam';

export const initialTeachers: Teacher[] = [
  {
    id: 'tch-01',
    name: 'Cô Nguyễn Thị Lan',
    email: 'nguyenthilan@thcsnguyendu.edu.vn',
    school: 'Trường THCS Nguyễn Du',
    role: 'teacher',
    assignedClassIds: ['class-9a1', 'class-9a2'],
  },
  {
    id: 'tch-02',
    name: 'Thầy Trần Văn Minh',
    email: 'tranvanminh@thcsnguyendu.edu.vn',
    school: 'Trường THCS Nguyễn Du',
    role: 'teacher',
    assignedClassIds: ['class-8b1'],
  },
];

export const initialClasses: Classroom[] = [
  {
    id: 'class-9a1',
    name: 'Lớp 9A1',
    grade: 'Lớp 9',
    academicYear: '2026 - 2027',
    studentCount: 42,
    homeroomTeacher: 'Cô Nguyễn Thị Lan',
    teacherId: 'tch-01',
  },
  {
    id: 'class-9a2',
    name: 'Lớp 9A2',
    grade: 'Lớp 9',
    academicYear: '2026 - 2027',
    studentCount: 40,
    homeroomTeacher: 'Cô Nguyễn Thị Lan',
    teacherId: 'tch-01',
  },
  {
    id: 'class-8b1',
    name: 'Lớp 8B1',
    grade: 'Lớp 8',
    academicYear: '2026 - 2027',
    studentCount: 38,
    homeroomTeacher: 'Thầy Trần Văn Minh',
    teacherId: 'tch-02',
  },
];

export const initialStudents: Student[] = [
  { id: 'st-01', code: 'HS-0901', name: 'Bùi Gia Bảo', classId: 'class-9a1', gender: 'Nam', birthDate: '12/03/2012', avgMathScore: 8.2 },
  { id: 'st-02', code: 'HS-0902', name: 'Nguyễn Văn An', classId: 'class-9a1', gender: 'Nam', birthDate: '05/06/2012', avgMathScore: 9.8 },
  { id: 'st-03', code: 'HS-0903', name: 'Lê Hoàng Long', classId: 'class-9a1', gender: 'Nam', birthDate: '19/11/2012', avgMathScore: 8.5 },
  { id: 'st-04', code: 'HS-0904', name: 'Phạm Thu Hà', classId: 'class-9a1', gender: 'Nữ', birthDate: '24/08/2012', avgMathScore: 9.5 },
  { id: 'st-05', code: 'HS-0905', name: 'Vũ Minh Khôi', classId: 'class-9a1', gender: 'Nam', birthDate: '02/01/2012', avgMathScore: 7.9 },
  { id: 'st-06', code: 'HS-0906', name: 'Đặng Quốc Tuấn', classId: 'class-9a1', gender: 'Nam', birthDate: '15/09/2012', avgMathScore: 9.6 },
  { id: 'st-07', code: 'HS-0907', name: 'Hoàng Minh Châu', classId: 'class-9a1', gender: 'Nữ', birthDate: '30/04/2012', avgMathScore: 8.8 },
  { id: 'st-08', code: 'HS-0908', name: 'Trần Đình Trọng', classId: 'class-9a1', gender: 'Nam', birthDate: '14/07/2012', avgMathScore: 7.5 },
  { id: 'st-09', code: 'HS-0801', name: 'Trần Thị Mai', classId: 'class-8b1', gender: 'Nữ', birthDate: '08/02/2013', avgMathScore: 9.0 },
  { id: 'st-10', code: 'HS-0802', name: 'Ngô Đức Thắng', classId: 'class-8b1', gender: 'Nam', birthDate: '21/10/2013', avgMathScore: 8.0 },
  { id: 'st-11', code: 'HS-0921', name: 'Lê Thu Trang', classId: 'class-9a2', gender: 'Nữ', birthDate: '18/05/2012', avgMathScore: 9.2 },
  { id: 'st-12', code: 'HS-0922', name: 'Đỗ Hải Nam', classId: 'class-9a2', gender: 'Nam', birthDate: '29/09/2012', avgMathScore: 8.4 },
];
