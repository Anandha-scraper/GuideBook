'use client';
import { useUIRuntime } from './runtime';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, flexRender, type ColumnDef, type SortingState } from '@tanstack/react-table';
import { Search, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';
import { solvedAt, type Student, type Role } from '@guidebook/shared';
import { Badge, Empty, number } from './ui';
export function StudentList({ students, role, month, title = 'Student directory', onlyReviews = false }: { students: Student[]; role: Role; month: number; title?: string; onlyReviews?: boolean }) {
  const runtime = useUIRuntime();
  const [query, setQuery] = useState(''), [status, setStatus] = useState('all'), [level, setLevel] = useState('all'), [sorting, setSorting] = useState<SortingState>([]);
  const data = useMemo(() => students.filter(s => (s.name + ' ' + s.registerNumber).toLowerCase().includes(query.toLowerCase()) && (status === 'all' || s.academicStatus === status) && (level === 'all' || s.codingLevel === level) && (!onlyReviews || s.nextReview <= '2026-12-31' || s.verification === 'Pending review')), [students, query, status, level, onlyReviews]);
  const link = (student: Student) => runtime.studentHref(role, student.id);
  const columns = useMemo<ColumnDef<Student>[]>(() => [
    { accessorKey: 'name', header: 'Student', cell: ({ row }) => <Link className="student-name" href={link(row.original)}><span className="student-initials">{row.original.name.split(' ').map(n => n[0]).slice(0, 2).join('')}</span><span><strong>{row.original.name}</strong><small>{row.original.registerNumber}</small></span></Link> },
    { accessorKey: 'year', header: 'Year / section', cell: ({ row }) => <span>Year {row.original.year} · {row.original.section}</span> },
    { accessorKey: 'academicStatus', header: 'Academic status', cell: ({ row }) => <Badge status={row.original.academicStatus}/> },
    { accessorKey: 'codingLevel', header: 'Coding', cell: ({ row }) => row.original.codingLevel ?? 'Unassigned' },
    { id: 'solved', accessorFn: row => solvedAt(row, month), header: 'Solved', cell: ({ getValue }) => <span className="mono">{number(getValue<number | null>())}</span> },
    { accessorKey: 'verification', header: 'Evidence', cell: ({ row }) => <Badge status={row.original.verification}/> },
    { id: 'action', header: 'Next step', cell: ({ row }) => <Link className="table-action" href={link(row.original)}>{role === 'mentor' ? row.original.academicStatus === 'At risk' ? 'Follow up' : 'Review student' : 'View record'}<ChevronRight size={13}/></Link> },
  // link only uses the current role.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [role, month]);
  // TanStack v8 is intentionally outside React Compiler memoization.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({ data, columns, state: { sorting }, onSortingChange: setSorting, getCoreRowModel: getCoreRowModel(), getPaginationRowModel: getPaginationRowModel(), getSortedRowModel: getSortedRowModel(), initialState: { pagination: { pageSize: 8 } } });
  const pageRows = table.getRowModel().rows;
  return <section className="card student-list"><div className="card-heading"><div><p className="eyebrow">{role === 'mentor' ? 'YOUR ASSIGNED STUDENTS' : 'DEPARTMENT RECORDS'}</p><h2>{title}</h2></div><span className="count-pill">{data.length} records</span></div><div className="list-toolbar"><label className="search-field"><Search size={16}/><span className="sr-only">Search students</span><input placeholder={role === 'mentor' ? 'Search mentees…' : 'Name or register number…'} value={query} onChange={e => setQuery(e.target.value)} aria-label="Search students"/></label><label><span className="sr-only">Academic status filter</span><select value={status} onChange={e => setStatus(e.target.value)} aria-label="Academic status filter"><option value="all">All statuses</option>{['On track', 'At risk', 'Not assessed'].map(s => <option key={s}>{s}</option>)}</select></label><label><span className="sr-only">Coding level filter</span><select value={level} onChange={e => setLevel(e.target.value)} aria-label="Coding level filter"><option value="all">All coding</option>{['L1', 'L2', 'L3', 'L4'].map(s => <option key={s}>{s}</option>)}</select></label></div>
  {!data.length ? <Empty title="No students match these filters."/> : <><div className="desktop-table"><table><caption className="sr-only">{title}. Synthetic records with scoped access.</caption><thead>{table.getHeaderGroups().map(group => <tr key={group.id}>{group.headers.map(header => <th key={header.id} scope="col">{header.column.getCanSort() ? <button className="sort-button" onClick={header.column.getToggleSortingHandler()}>{flexRender(header.column.columnDef.header, header.getContext())}<ArrowUpDown size={11}/></button> : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{pageRows.map(row => <tr key={row.id}>{row.getVisibleCells().map(cell => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table></div><div className="mobile-students">{pageRows.map(({ original: s }) => <Link className="mobile-student" key={s.id} href={link(s)}><div className="mobile-student-top"><strong>{s.name}</strong><Badge status={s.academicStatus}/></div><p>Year {s.year} · Section {s.section} <span> {s.codingLevel ?? 'Coding unassigned'}</span></p><div className="mobile-student-bottom"><span>{s.verification}</span><ChevronRight size={16}/></div></Link>)}</div></>}
  <div className="pagination"><p>Showing {data.length ? table.getState().pagination.pageIndex * 8 + 1 : 0}–{Math.min((table.getState().pagination.pageIndex + 1) * 8, data.length)} of {data.length} students</p><div><button className="icon-button" aria-label="Previous page" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft size={17}/></button><span>{table.getState().pagination.pageIndex + 1} / {Math.max(table.getPageCount(), 1)}</span><button className="icon-button" aria-label="Next page" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight size={17}/></button></div></div></section>;
}
