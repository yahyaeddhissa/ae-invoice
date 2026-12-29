import type { SortDirection, TableSource } from "#/database/table-source";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
	flexRender,
	getCoreRowModel,
	useReactTable,
	type ColumnDef,
	type RowData,
	type RowSelectionState,
} from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

declare module "@tanstack/react-table" {
	interface ColumnMeta<TData extends RowData, TValue> {
		/** Key of the source's `sortable` map. Makes the column sortable. */
		sortKey?: string;
	}
}

const PAGE_SIZE = 50;
const SEARCH_DELAY_MS = 300;

export interface DataTableProps<TRow> {
	source: TableSource<TRow>;
	/**
	 * Use `createColumnHelper<TRow>()` and set `meta: { sortKey }` on sortable
	 * columns. Define the array at module level or memoize it.
	 */
	columns: ColumnDef<TRow, any>[];
	getRowId: (row: TRow) => string;
	onRowClick?: (row: TRow) => void;
	searchPlaceholder?: string;
	emptyMessage?: string;
}

function selectionColumn<TRow>(): ColumnDef<TRow, unknown> {
	return {
		id: "select",
		header: ({ table }) => (
			<input
				type="checkbox"
				aria-label="Tout sélectionner"
				checked={table.getIsAllRowsSelected()}
				onChange={table.getToggleAllRowsSelectedHandler()}
			/>
		),
		cell: ({ row }) => (
			<input
				type="checkbox"
				aria-label="Sélectionner la ligne"
				checked={row.getIsSelected()}
				disabled={!row.getCanSelect()}
				onChange={row.getToggleSelectedHandler()}
				onClick={(event) => event.stopPropagation()}
			/>
		),
	};
}

/**
 * Paged, sortable and searchable list of a `TableSource`. Pages load as the
 * user scrolls to the bottom.
 */
export function DataTable<TRow>({
	source,
	columns,
	getRowId,
	onRowClick,
	searchPlaceholder = "Rechercher",
	emptyMessage = "Aucun résultat",
}: DataTableProps<TRow>) {
	const [order, setOrder] = useState<{
		sort: string;
		direction: SortDirection;
	}>({
		sort: source.defaultSort.column,
		direction: source.defaultSort.direction,
	});
	const [searchInput, setSearchInput] = useState("");
	const [search, setSearch] = useState("");
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
	const sentinelRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const timeout = setTimeout(
			() => setSearch(searchInput),
			SEARCH_DELAY_MS,
		);
		return () => clearTimeout(timeout);
	}, [searchInput]);

	const query = useInfiniteQuery({
		queryKey: [source.table, "list", order, search],
		queryFn: ({ pageParam }) =>
			source.fetchPage({
				...order,
				search,
				offset: pageParam,
				limit: PAGE_SIZE,
			}),
		initialPageParam: 0,
		getNextPageParam: (lastPage, pages) => {
			const loaded = pages.reduce(
				(count, page) => count + page.rows.length,
				0,
			);
			return loaded < lastPage.total ? loaded : undefined;
		},
	});

	const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

	useEffect(() => {
		const sentinel = sentinelRef.current;
		if (!sentinel) return;

		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
				void fetchNextPage();
			}
		});
		observer.observe(sentinel);
		return () => observer.disconnect();
	}, [hasNextPage, isFetchingNextPage, fetchNextPage]);

	const rows = useMemo(
		() => query.data?.pages.flatMap((page) => page.rows) ?? [],
		[query.data],
	);
	const total = query.data?.pages[0]?.total ?? 0;

	const allColumns = useMemo(
		() => [selectionColumn<TRow>(), ...columns],
		[columns],
	);

	const table = useReactTable({
		data: rows,
		columns: allColumns,
		getCoreRowModel: getCoreRowModel(),
		getRowId,
		state: { rowSelection },
		onRowSelectionChange: setRowSelection,
	});

	const toggleSort = (sort: string) =>
		setOrder((current) =>
			current.sort === sort
				? {
						sort,
						direction: current.direction === "asc" ? "desc" : "asc",
					}
				: { sort, direction: "asc" },
		);

	const modelRows = table.getRowModel().rows;

	return (
		<div className="flex flex-col gap-3">
			<input
				type="search"
				value={searchInput}
				onChange={(event) => setSearchInput(event.target.value)}
				placeholder={searchPlaceholder}
				className="w-full max-w-sm rounded-md border border-neutral-300 px-3 py-2"
			/>

			<div className="overflow-x-auto rounded-lg border border-neutral-300 bg-white shadow-md">
				<table className="w-full text-left text-sm">
					<thead className="border-b border-neutral-300 bg-neutral-50">
						{table.getHeaderGroups().map((headerGroup) => (
							<tr key={headerGroup.id}>
								{headerGroup.headers.map((header) => {
									const sortKey =
										header.column.columnDef.meta?.sortKey;
									const isSorted =
										sortKey !== undefined &&
										sortKey === order.sort;
									const Icon = !isSorted
										? ArrowUpDownIcon
										: order.direction === "asc"
											? ArrowUpIcon
											: ArrowDownIcon;

									return (
										<th
											key={header.id}
											className="px-3 py-2 font-medium"
											aria-sort={
												isSorted
													? order.direction === "asc"
														? "ascending"
														: "descending"
													: undefined
											}
										>
											{sortKey === undefined ? (
												flexRender(
													header.column.columnDef
														.header,
													header.getContext(),
												)
											) : (
												<button
													type="button"
													onClick={() =>
														toggleSort(sortKey)
													}
													className="inline-flex items-center gap-1"
												>
													{flexRender(
														header.column.columnDef
															.header,
														header.getContext(),
													)}
													<Icon className="size-3.5" />
												</button>
											)}
										</th>
									);
								})}
							</tr>
						))}
					</thead>
					<tbody>
						{query.isPending ? (
							<StatusRow colSpan={allColumns.length}>
								Chargement…
							</StatusRow>
						) : query.isError ? (
							<StatusRow colSpan={allColumns.length}>
								{query.error.message}
							</StatusRow>
						) : modelRows.length === 0 ? (
							<StatusRow colSpan={allColumns.length}>
								{emptyMessage}
							</StatusRow>
						) : (
							modelRows.map((row) => (
								<tr
									key={row.id}
									data-state={
										row.getIsSelected()
											? "selected"
											: undefined
									}
									onClick={
										onRowClick
											? () => onRowClick(row.original)
											: undefined
									}
									className={`border-b border-neutral-200 last:border-b-0 ${
										onRowClick
											? "cursor-pointer hover:bg-neutral-50"
											: ""
									} ${row.getIsSelected() ? "bg-neutral-100" : ""}`}
								>
									{row.getVisibleCells().map((cell) => (
										<td key={cell.id} className="px-3 py-2">
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
										</td>
									))}
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			<div className="flex items-center justify-between text-sm text-neutral-600">
				<span>
					{modelRows.length} / {total}
				</span>
				{isFetchingNextPage && <span>Chargement…</span>}
			</div>
			<div ref={sentinelRef} />
		</div>
	);
}

function StatusRow({
	colSpan,
	children,
}: {
	colSpan: number;
	children: ReactNode;
}) {
	return (
		<tr>
			<td
				colSpan={colSpan}
				className="px-3 py-6 text-center text-neutral-500"
			>
				{children}
			</td>
		</tr>
	);
}
