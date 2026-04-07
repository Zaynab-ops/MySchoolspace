import {
  useQuery,
  useMutation,
  type UseQueryOptions,
  type UseQueryResult,
  type UseMutationOptions,
  type UseMutationResult,
  type QueryKey,
  type QueryFunction,
} from "@tanstack/react-query";
import { customFetch } from "./custom-fetch";

type ErrorType<E = unknown> = E & { message?: string; error?: string; status?: number };

// ── Types ──────────────────────────────────────────────────────────────────

export interface TimetableEntry {
  id: number;
  class: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  room?: string | null;
  staffId?: number | null;
  subjectId?: number | null;
  staffName?: string | null;
  subjectName?: string | null;
}

export interface Announcement {
  id: number;
  schoolId: number;
  title: string;
  body: string;
  authorName: string;
  authorRole: string;
  targetAudience: string;
  isPinned: number;
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  id: number;
  class: string;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  status: string;
  staffId: number;
  subjectId?: number | null;
  staffName?: string | null;
  subjectName?: string | null;
  createdAt: string;
}

export interface PrincipalPortalData {
  principal: {
    id: number;
    name: string;
    email?: string | null;
    role: string;
    phone?: string | null;
  };
  school: {
    id: number;
    name: string;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
  };
  academicYear?: {
    id: number;
    year: string;
    term: string;
  } | null;
  stats: {
    totalStudents: number;
    totalStaff: number;
    teacherCount: number;
    classCount: number;
    todayAttendance: Array<{ status: string; count: number }>;
    classBreakdown: Record<string, number>;
    genderBreakdown: Record<string, number>;
  };
  students: Array<{
    id: number;
    name: string;
    class: string;
    stream?: string | null;
    admissionNumber: string;
    gender?: string | null;
  }>;
  staff: Array<{
    id: number;
    name: string;
    email?: string | null;
    role: string;
    subject?: string | null;
    phone?: string | null;
    status: string;
    employeeNumber?: string | null;
  }>;
  announcements: Announcement[];
  recentAssignments: Assignment[];
}

// ── Timetable ──────────────────────────────────────────────────────────────

export const getTimetable = async (options?: RequestInit): Promise<TimetableEntry[]> =>
  customFetch<TimetableEntry[]>("/api/timetable", { ...options, method: "GET" });

export const getGetTimetableQueryKey = () => ["/api/timetable"] as const;

export function useGetTimetable<
  TData = Awaited<ReturnType<typeof getTimetable>>,
  TError = ErrorType,
>(options?: {
  query?: UseQueryOptions<Awaited<ReturnType<typeof getTimetable>>, TError, TData>;
}): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryKey = options?.query?.queryKey ?? getGetTimetableQueryKey();
  const queryFn: QueryFunction<Awaited<ReturnType<typeof getTimetable>>> = ({ signal }) =>
    getTimetable({ signal } as RequestInit);
  const query = useQuery({ queryKey, queryFn, ...options?.query }) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  query.queryKey = queryKey;
  return query;
}

export const getTimetableForClass = async (className: string): Promise<TimetableEntry[]> =>
  customFetch<TimetableEntry[]>(`/api/timetable/class/${encodeURIComponent(className)}`, { method: "GET" });

export const getGetTimetableForClassQueryKey = (className: string) =>
  [`/api/timetable/class/${className}`] as const;

export function useGetTimetableForClass<
  TData = Awaited<ReturnType<typeof getTimetableForClass>>,
  TError = ErrorType,
>(
  className: string,
  options?: { query?: UseQueryOptions<Awaited<ReturnType<typeof getTimetableForClass>>, TError, TData> }
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryKey = options?.query?.queryKey ?? getGetTimetableForClassQueryKey(className);
  const queryFn: QueryFunction<Awaited<ReturnType<typeof getTimetableForClass>>> = () =>
    getTimetableForClass(className);
  const query = useQuery({ queryKey, queryFn, enabled: !!className, ...options?.query }) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  query.queryKey = queryKey;
  return query;
}

export const createTimetableEntry = async (data: Omit<TimetableEntry, "id">): Promise<TimetableEntry> =>
  customFetch<TimetableEntry>("/api/timetable", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const useCreateTimetableEntry = <TError = ErrorType, TContext = unknown>(
  options?: { mutation?: UseMutationOptions<TimetableEntry, TError, Omit<TimetableEntry, "id">, TContext> }
): UseMutationResult<TimetableEntry, TError, Omit<TimetableEntry, "id">, TContext> =>
  useMutation({ mutationFn: createTimetableEntry, ...options?.mutation });

export const deleteTimetableEntry = async (id: number): Promise<void> =>
  customFetch<void>(`/api/timetable/${id}`, { method: "DELETE" });

export const useDeleteTimetableEntry = <TError = ErrorType, TContext = unknown>(
  options?: { mutation?: UseMutationOptions<void, TError, number, TContext> }
): UseMutationResult<void, TError, number, TContext> =>
  useMutation({ mutationFn: deleteTimetableEntry, ...options?.mutation });

// ── Announcements ──────────────────────────────────────────────────────────

export const getAnnouncements = async (): Promise<Announcement[]> =>
  customFetch<Announcement[]>("/api/announcements", { method: "GET" });

export const getGetAnnouncementsQueryKey = () => ["/api/announcements"] as const;

export function useGetAnnouncements<
  TData = Awaited<ReturnType<typeof getAnnouncements>>,
  TError = ErrorType,
>(options?: {
  query?: UseQueryOptions<Awaited<ReturnType<typeof getAnnouncements>>, TError, TData>;
}): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryKey = options?.query?.queryKey ?? getGetAnnouncementsQueryKey();
  const queryFn: QueryFunction<Awaited<ReturnType<typeof getAnnouncements>>> = () => getAnnouncements();
  const query = useQuery({ queryKey, queryFn, ...options?.query }) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  query.queryKey = queryKey;
  return query;
}

export const createAnnouncement = async (data: {
  title: string; body: string; authorName: string; authorRole: string;
  targetAudience?: string; isPinned?: boolean;
}): Promise<Announcement> =>
  customFetch<Announcement>("/api/announcements", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const useCreateAnnouncement = <TError = ErrorType, TContext = unknown>(
  options?: { mutation?: UseMutationOptions<Announcement, TError, Parameters<typeof createAnnouncement>[0], TContext> }
): UseMutationResult<Announcement, TError, Parameters<typeof createAnnouncement>[0], TContext> =>
  useMutation({ mutationFn: createAnnouncement, ...options?.mutation });

export const deleteAnnouncement = async (id: number): Promise<void> =>
  customFetch<void>(`/api/announcements/${id}`, { method: "DELETE" });

export const useDeleteAnnouncement = <TError = ErrorType, TContext = unknown>(
  options?: { mutation?: UseMutationOptions<void, TError, number, TContext> }
): UseMutationResult<void, TError, number, TContext> =>
  useMutation({ mutationFn: deleteAnnouncement, ...options?.mutation });

// ── Assignments ────────────────────────────────────────────────────────────

export const getAssignments = async (params?: { class?: string }): Promise<Assignment[]> => {
  const qs = params?.class ? `?class=${encodeURIComponent(params.class)}` : "";
  return customFetch<Assignment[]>(`/api/assignments${qs}`, { method: "GET" });
};

export const getGetAssignmentsQueryKey = (params?: { class?: string }) =>
  [`/api/assignments`, params] as const;

export function useGetAssignments<
  TData = Awaited<ReturnType<typeof getAssignments>>,
  TError = ErrorType,
>(
  params?: { class?: string },
  options?: { query?: UseQueryOptions<Awaited<ReturnType<typeof getAssignments>>, TError, TData> }
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryKey = options?.query?.queryKey ?? getGetAssignmentsQueryKey(params);
  const queryFn: QueryFunction<Awaited<ReturnType<typeof getAssignments>>> = () => getAssignments(params);
  const query = useQuery({ queryKey, queryFn, ...options?.query }) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  query.queryKey = queryKey;
  return query;
}

export const createAssignment = async (data: {
  class: string; title: string; description?: string; dueDate?: string; subjectId?: number;
}): Promise<Assignment> =>
  customFetch<Assignment>("/api/assignments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const useCreateAssignment = <TError = ErrorType, TContext = unknown>(
  options?: { mutation?: UseMutationOptions<Assignment, TError, Parameters<typeof createAssignment>[0], TContext> }
): UseMutationResult<Assignment, TError, Parameters<typeof createAssignment>[0], TContext> =>
  useMutation({ mutationFn: createAssignment, ...options?.mutation });

export const deleteAssignment = async (id: number): Promise<void> =>
  customFetch<void>(`/api/assignments/${id}`, { method: "DELETE" });

export const useDeleteAssignment = <TError = ErrorType, TContext = unknown>(
  options?: { mutation?: UseMutationOptions<void, TError, number, TContext> }
): UseMutationResult<void, TError, number, TContext> =>
  useMutation({ mutationFn: deleteAssignment, ...options?.mutation });

// ── Principal Portal ───────────────────────────────────────────────────────

export const getPrincipalMe = async (): Promise<PrincipalPortalData> =>
  customFetch<PrincipalPortalData>("/api/principal/me", { method: "GET" });

export const getGetPrincipalMeQueryKey = () => ["/api/principal/me"] as const;

export function useGetPrincipalMe<
  TData = Awaited<ReturnType<typeof getPrincipalMe>>,
  TError = ErrorType,
>(options?: {
  query?: UseQueryOptions<Awaited<ReturnType<typeof getPrincipalMe>>, TError, TData>;
}): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryKey = options?.query?.queryKey ?? getGetPrincipalMeQueryKey();
  const queryFn: QueryFunction<Awaited<ReturnType<typeof getPrincipalMe>>> = () => getPrincipalMe();
  const query = useQuery({ queryKey, queryFn, ...options?.query }) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  query.queryKey = queryKey;
  return query;
}
