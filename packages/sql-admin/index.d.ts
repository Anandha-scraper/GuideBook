import { ConnectorConfig, DataConnect, OperationOptions, ExecuteOperationResponse } from 'firebase-admin/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;


export interface AcademicRecord_Key {
  studentId: string;
  semester: number;
  subject: string;
  __typename?: 'AcademicRecord_Key';
}

export interface AcquireSourceLockData {
  source_updateMany: number;
}

export interface AcquireSourceLockVariables {
  sourceId: string;
  owner: string;
  until: TimestampString;
}

export interface AssessmentConfig_Key {
  departmentId: string;
  version: number;
  __typename?: 'AssessmentConfig_Key';
}

export interface AuditEvent_Key {
  id: UUIDString;
  __typename?: 'AuditEvent_Key';
}

export interface CodingRecord_Key {
  studentId: string;
  month: DateString;
  __typename?: 'CodingRecord_Key';
}

export interface DatedSnapshot_Key {
  sourceId: string;
  runKey: string;
  studentId: string;
  __typename?: 'DatedSnapshot_Key';
}

export interface DepartmentStudentsData {
  students: ({
    id: string;
    name: string;
    registerNumber: string;
    year: number;
    section: string;
    academicStatus?: string | null;
    codingLevel?: string | null;
    cgpa?: number | null;
    verification?: string | null;
    nextReview?: DateString | null;
    supportReason?: string | null;
    projectsCompleted?: number | null;
    mockInterviews?: number | null;
    lastActivity?: DateString | null;
    department: {
      id: string;
    } & Department_Key;
    account?: {
      uid: string;
    } & User_Key;
  } & Student_Key)[];
}

export interface DepartmentStudentsVariables {
  departmentId: string;
  limit: number;
  offset: number;
}

export interface Department_Key {
  id: string;
  __typename?: 'Department_Key';
}

export interface Evidence_Key {
  id: UUIDString;
  __typename?: 'Evidence_Key';
}

export interface GithubActivity_Key {
  studentId: string;
  date: DateString;
  __typename?: 'GithubActivity_Key';
}

export interface Goal_Key {
  studentId: string;
  key: string;
  __typename?: 'Goal_Key';
}

export interface ImportSourceData {
  source?: {
    id: string;
    approved: boolean;
    department: {
      id: string;
    } & Department_Key;
    currentRunKey?: string | null;
    lastSuccess?: TimestampString | null;
  } & Source_Key;
  syncRun?: {
    status: string;
    validCount: number;
    invalidCount: number;
  };
}

export interface ImportSourceVariables {
  id: string;
  runKey: string;
}

export interface MappingVersion_Key {
  sourceId: string;
  version: number;
  __typename?: 'MappingVersion_Key';
}

export interface MentorAssignment_Key {
  mentorUid: string;
  studentId: string;
  __typename?: 'MentorAssignment_Key';
}

export interface MentorStudentsData {
  mentorAssignments: ({
    endsAt?: DateString | null;
    student: {
      id: string;
      name: string;
      registerNumber: string;
      year: number;
      section: string;
      academicStatus?: string | null;
      codingLevel?: string | null;
      cgpa?: number | null;
      verification?: string | null;
      nextReview?: DateString | null;
      supportReason?: string | null;
      projectsCompleted?: number | null;
      mockInterviews?: number | null;
      lastActivity?: DateString | null;
      department: {
        id: string;
      } & Department_Key;
    } & Student_Key;
  })[];
}

export interface MentorStudentsVariables {
  mentorUid: string;
  departmentId: string;
  today: DateString;
}

export interface OwnStudentData {
  students: ({
    id: string;
    name: string;
    registerNumber: string;
    year: number;
    section: string;
    academicStatus?: string | null;
    codingLevel?: string | null;
    cgpa?: number | null;
    verification?: string | null;
    nextReview?: DateString | null;
    supportReason?: string | null;
    projectsCompleted?: number | null;
    mockInterviews?: number | null;
    lastActivity?: DateString | null;
    department: {
      id: string;
    } & Department_Key;
    account?: {
      uid: string;
    } & User_Key;
  } & Student_Key)[];
}

export interface OwnStudentVariables {
  uid: string;
  departmentId: string;
}

export interface Project_Key {
  id: UUIDString;
  __typename?: 'Project_Key';
}

export interface RecordFailedImportData {
  syncRun_upsert: SyncRun_Key;
}

export interface RecordFailedImportVariables {
  sourceId: string;
  runKey: string;
  owner: string;
  valid: number;
  invalid: number;
  errors: string;
  startedAt: TimestampString;
}

export interface ReleaseSourceLockData {
  source_updateMany: number;
}

export interface ReleaseSourceLockVariables {
  sourceId: string;
  owner: string;
}

export interface ResolveUserData {
  user?: {
    uid: string;
    name: string;
    role: string;
    active: boolean;
    verifiedEmail: string;
    connectionAdmin: boolean;
    department: {
      id: string;
    } & Department_Key;
  } & User_Key;
}

export interface ResolveUserVariables {
  uid: string;
}

export interface Review_Key {
  id: UUIDString;
  __typename?: 'Review_Key';
}

export interface SaveGoalData {
  goal_upsert: Goal_Key;
}

export interface SaveGoalVariables {
  studentId: string;
  key: string;
  title: string;
  complete: boolean;
}

export interface SaveReviewData {
  review_insert: Review_Key;
}

export interface SaveReviewVariables {
  studentId: string;
  authorUid: string;
  note: string;
  action: string;
  dueDate: DateString;
}

export interface SourceSnapshotData {
  datedSnapshots: ({
    studentId: string;
    recordJson: string;
    observedAt: TimestampString;
    mappingVersion: number;
  })[];
}

export interface SourceSnapshotVariables {
  sourceId: string;
  runKey: string;
}

export interface Source_Key {
  id: string;
  __typename?: 'Source_Key';
}

export interface StudentAcademicsData {
  academicRecords: ({
    semester: number;
    subject: string;
    marks?: number | null;
    maximum?: number | null;
    verification: string;
    observedAt: TimestampString;
    sourceKey: string;
  })[];
}

export interface StudentAcademicsVariables {
  studentId: string;
}

export interface StudentCodingData {
  codingRecords: ({
    month: DateString;
    newProblems?: number | null;
    easy?: number | null;
    medium?: number | null;
    hard?: number | null;
    participated?: boolean | null;
    observedAt: TimestampString;
    sourceKey: string;
    mappingVersion: number;
  })[];
}

export interface StudentCodingVariables {
  studentId: string;
}

export interface StudentEvidenceData {
  evidences: ({
    id: UUIDString;
    label: string;
    httpsUrl?: string | null;
    verification: string;
    observedAt: TimestampString;
  } & Evidence_Key)[];
}

export interface StudentEvidenceVariables {
  studentId: string;
}

export interface StudentReviewsData {
  reviews: ({
    id: UUIDString;
    note: string;
    action: string;
    dueDate: DateString;
    createdAt: TimestampString;
    author: {
      uid: string;
      name: string;
    } & User_Key;
  } & Review_Key)[];
}

export interface StudentReviewsVariables {
  studentId: string;
}

export interface Student_Key {
  id: string;
  __typename?: 'Student_Key';
}

export interface SyncRun_Key {
  sourceId: string;
  idempotencyKey: string;
  __typename?: 'SyncRun_Key';
}

export interface User_Key {
  uid: string;
  __typename?: 'User_Key';
}

/** Generated Node Admin SDK operation action function for the 'SaveReview' Mutation. Allow users to execute without passing in DataConnect. */
export function saveReview(dc: DataConnect, vars: SaveReviewVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<SaveReviewData>>;
/** Generated Node Admin SDK operation action function for the 'SaveReview' Mutation. Allow users to pass in custom DataConnect instances. */
export function saveReview(vars: SaveReviewVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<SaveReviewData>>;

/** Generated Node Admin SDK operation action function for the 'SaveGoal' Mutation. Allow users to execute without passing in DataConnect. */
export function saveGoal(dc: DataConnect, vars: SaveGoalVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<SaveGoalData>>;
/** Generated Node Admin SDK operation action function for the 'SaveGoal' Mutation. Allow users to pass in custom DataConnect instances. */
export function saveGoal(vars: SaveGoalVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<SaveGoalData>>;

/** Generated Node Admin SDK operation action function for the 'AcquireSourceLock' Mutation. Allow users to execute without passing in DataConnect. */
export function acquireSourceLock(dc: DataConnect, vars: AcquireSourceLockVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<AcquireSourceLockData>>;
/** Generated Node Admin SDK operation action function for the 'AcquireSourceLock' Mutation. Allow users to pass in custom DataConnect instances. */
export function acquireSourceLock(vars: AcquireSourceLockVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<AcquireSourceLockData>>;

/** Generated Node Admin SDK operation action function for the 'ReleaseSourceLock' Mutation. Allow users to execute without passing in DataConnect. */
export function releaseSourceLock(dc: DataConnect, vars: ReleaseSourceLockVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<ReleaseSourceLockData>>;
/** Generated Node Admin SDK operation action function for the 'ReleaseSourceLock' Mutation. Allow users to pass in custom DataConnect instances. */
export function releaseSourceLock(vars: ReleaseSourceLockVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<ReleaseSourceLockData>>;

/** Generated Node Admin SDK operation action function for the 'RecordFailedImport' Mutation. Allow users to execute without passing in DataConnect. */
export function recordFailedImport(dc: DataConnect, vars: RecordFailedImportVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<RecordFailedImportData>>;
/** Generated Node Admin SDK operation action function for the 'RecordFailedImport' Mutation. Allow users to pass in custom DataConnect instances. */
export function recordFailedImport(vars: RecordFailedImportVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<RecordFailedImportData>>;

/** Generated Node Admin SDK operation action function for the 'ResolveUser' Query. Allow users to execute without passing in DataConnect. */
export function resolveUser(dc: DataConnect, vars: ResolveUserVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<ResolveUserData>>;
/** Generated Node Admin SDK operation action function for the 'ResolveUser' Query. Allow users to pass in custom DataConnect instances. */
export function resolveUser(vars: ResolveUserVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<ResolveUserData>>;

/** Generated Node Admin SDK operation action function for the 'DepartmentStudents' Query. Allow users to execute without passing in DataConnect. */
export function departmentStudents(dc: DataConnect, vars: DepartmentStudentsVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<DepartmentStudentsData>>;
/** Generated Node Admin SDK operation action function for the 'DepartmentStudents' Query. Allow users to pass in custom DataConnect instances. */
export function departmentStudents(vars: DepartmentStudentsVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<DepartmentStudentsData>>;

/** Generated Node Admin SDK operation action function for the 'OwnStudent' Query. Allow users to execute without passing in DataConnect. */
export function ownStudent(dc: DataConnect, vars: OwnStudentVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<OwnStudentData>>;
/** Generated Node Admin SDK operation action function for the 'OwnStudent' Query. Allow users to pass in custom DataConnect instances. */
export function ownStudent(vars: OwnStudentVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<OwnStudentData>>;

/** Generated Node Admin SDK operation action function for the 'MentorStudents' Query. Allow users to execute without passing in DataConnect. */
export function mentorStudents(dc: DataConnect, vars: MentorStudentsVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<MentorStudentsData>>;
/** Generated Node Admin SDK operation action function for the 'MentorStudents' Query. Allow users to pass in custom DataConnect instances. */
export function mentorStudents(vars: MentorStudentsVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<MentorStudentsData>>;

/** Generated Node Admin SDK operation action function for the 'StudentCoding' Query. Allow users to execute without passing in DataConnect. */
export function studentCoding(dc: DataConnect, vars: StudentCodingVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<StudentCodingData>>;
/** Generated Node Admin SDK operation action function for the 'StudentCoding' Query. Allow users to pass in custom DataConnect instances. */
export function studentCoding(vars: StudentCodingVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<StudentCodingData>>;

/** Generated Node Admin SDK operation action function for the 'StudentAcademics' Query. Allow users to execute without passing in DataConnect. */
export function studentAcademics(dc: DataConnect, vars: StudentAcademicsVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<StudentAcademicsData>>;
/** Generated Node Admin SDK operation action function for the 'StudentAcademics' Query. Allow users to pass in custom DataConnect instances. */
export function studentAcademics(vars: StudentAcademicsVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<StudentAcademicsData>>;

/** Generated Node Admin SDK operation action function for the 'StudentEvidence' Query. Allow users to execute without passing in DataConnect. */
export function studentEvidence(dc: DataConnect, vars: StudentEvidenceVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<StudentEvidenceData>>;
/** Generated Node Admin SDK operation action function for the 'StudentEvidence' Query. Allow users to pass in custom DataConnect instances. */
export function studentEvidence(vars: StudentEvidenceVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<StudentEvidenceData>>;

/** Generated Node Admin SDK operation action function for the 'StudentReviews' Query. Allow users to execute without passing in DataConnect. */
export function studentReviews(dc: DataConnect, vars: StudentReviewsVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<StudentReviewsData>>;
/** Generated Node Admin SDK operation action function for the 'StudentReviews' Query. Allow users to pass in custom DataConnect instances. */
export function studentReviews(vars: StudentReviewsVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<StudentReviewsData>>;

/** Generated Node Admin SDK operation action function for the 'ImportSource' Query. Allow users to execute without passing in DataConnect. */
export function importSource(dc: DataConnect, vars: ImportSourceVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<ImportSourceData>>;
/** Generated Node Admin SDK operation action function for the 'ImportSource' Query. Allow users to pass in custom DataConnect instances. */
export function importSource(vars: ImportSourceVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<ImportSourceData>>;

/** Generated Node Admin SDK operation action function for the 'SourceSnapshot' Query. Allow users to execute without passing in DataConnect. */
export function sourceSnapshot(dc: DataConnect, vars: SourceSnapshotVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<SourceSnapshotData>>;
/** Generated Node Admin SDK operation action function for the 'SourceSnapshot' Query. Allow users to pass in custom DataConnect instances. */
export function sourceSnapshot(vars: SourceSnapshotVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<SourceSnapshotData>>;

