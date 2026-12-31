import 'server-only';
import { resolveUser, ownStudent, departmentStudents, mentorStudents, studentCoding, studentAcademics, studentEvidence, studentReviews, type DepartmentStudentsData } from '@guidebook/sql-admin';
import { roleSchema, type Identity } from '@guidebook/shared';
import { sql } from './firebase';
import { ApiError } from './http';
export async function resolveIdentity(uid: string, email: string | undefined): Promise<Identity> {
  const { data } = await resolveUser(sql(), { uid }); const user = data.user;
  const role = roleSchema.safeParse(user?.role);
  if (!user || !user.active || !role.success || !email || user.verifiedEmail.toLowerCase() !== email.toLowerCase()) throw new ApiError(403, 'ACCOUNT_NOT_PROVISIONED', 'This account has not been provisioned for Guidebook.');
  let studentId: string | undefined;
  if (role.data === 'student') { const result = await ownStudent(sql(), { uid, departmentId: user.department.id }); studentId = result.data.students[0]?.id; if (!studentId) throw new ApiError(403, 'ACCOUNT_NOT_LINKED', 'Your student record has not been linked.'); }
  return { uid, role: role.data, name: user.name, department: user.department.id, connectionAdmin: user.connectionAdmin, studentId };
}
export type SqlStudent = DepartmentStudentsData['students'][number];
export async function liveStudents(identity: Identity, page = 1, limit = 50) {
  const dc = sql();
  if (identity.role === 'student') return (await ownStudent(dc, { uid: identity.uid, departmentId: identity.department })).data.students;
  if (identity.role === 'mentor') { const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); return (await mentorStudents(dc, { mentorUid: identity.uid, departmentId: identity.department, today })).data.mentorAssignments.filter(a => !a.endsAt || a.endsAt >= today).map(a => a.student); }
  return (await departmentStudents(dc, { departmentId: identity.department, limit: Math.min(limit, 50), offset: (page - 1) * limit })).data.students;
}
export async function liveDetail(identity: Identity, studentId: string) {
  // Lookup only inside the server-resolved scope, including current assignment dates.
  let student: SqlStudent | undefined;
  if (identity.role === 'hod') {
    const { data } = await sql().executeGraphqlRead<{ students: SqlStudent[] }, { department: string; id: string }>('query ScopedStudent($department: String!, $id: String!) { students(where: {id: {eq: $id}, departmentId: {eq: $department}}, limit: 1) { id name registerNumber year section academicStatus codingLevel cgpa verification nextReview supportReason projectsCompleted mockInterviews lastActivity department { id } } }', { variables: { department: identity.department, id: studentId } });
    student = data.students[0];
  } else student = (await liveStudents(identity)).find(s => s.id === studentId);
  if (!student) throw new ApiError(404, 'NOT_FOUND', 'Student record is unavailable.');
  const [coding, academics, evidence, reviews] = await Promise.all([studentCoding(sql(), { studentId }), studentAcademics(sql(), { studentId }), studentEvidence(sql(), { studentId }), studentReviews(sql(), { studentId })]);
  return { student, coding: coding.data.codingRecords, academics: academics.data.academicRecords, evidence: evidence.data.evidences, reviews: reviews.data.reviews };
}
