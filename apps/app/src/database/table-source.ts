import { database } from "./client";

export type Row = Record<string, unknown>;

export type SortDirection = "asc" | "desc";

export interface TableQuery {
	/** A key of the source's `sortable` map. */
	sort: string;
	direction: SortDirection;
	search: string;
	offset: number;
	limit: number;
}

export interface TablePage<TRow> {
	rows: TRow[];
	/** How many rows match the search, across all pages. */
	total: number;
}

export interface TableSource<TRow> {
	/**
	 * The SQL table, and the first item of the query keys of its lists. A write
	 * to this table refreshes them.
	 */
	table: string;
	sortable: readonly string[];
	defaultSort: { column: string; direction: SortDirection };
	fetchPage(query: TableQuery): Promise<TablePage<TRow>>;
}

export interface SqlTableSourceOptions<TRow> {
	table: string;
	/** Column list of the SELECT, e.g. `"id, displayName"`. */
	select: string;
	idColumn?: string;
	/**
	 * Keys that can be sorted by, mapped to the SQL expression to sort by, e.g.
	 * `{ displayName: "displayName COLLATE NOCASE" }`.
	 */
	sortable: Record<string, string>;
	/** Columns matched by the search text, as in `LIKE`. */
	searchable: readonly string[];
	defaultSort: { column: string; direction: SortDirection };
	mapRow(row: Row): TRow;
}

/** Escapes the characters that `LIKE` treats as wildcards. */
function toLikePattern(search: string) {
	return `%${search.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

/**
 * Builds the queries of a paged, sortable and searchable list. Sort keys are
 * checked against `sortable`, because SQL can't bind identifiers as parameters.
 */
export function createSqlTableSource<TRow>({
	table,
	select,
	idColumn = "id",
	sortable,
	searchable,
	defaultSort,
	mapRow,
}: SqlTableSourceOptions<TRow>): TableSource<TRow> {
	const filter = (search: string) => {
		const term = search.trim();
		if (searchable.length === 0 || term === "") {
			return { where: "", params: [] as unknown[] };
		}
		const pattern = toLikePattern(term);
		return {
			where: `WHERE ${searchable.map((column) => `${column} LIKE ? ESCAPE '\\'`).join(" OR ")}`,
			params: searchable.map(() => pattern),
		};
	};

	return {
		table,
		sortable: Object.keys(sortable),
		defaultSort,
		async fetchPage(query) {
			const expression = sortable[query.sort];
			if (!expression) {
				throw new Error(`Cannot sort ${table} by "${query.sort}"`);
			}
			const { where, params } = filter(query.search);
			const direction = query.direction === "desc" ? "DESC" : "ASC";

			const [rows, [count]] = await Promise.all([
				database.query<Row>(
					`SELECT ${select} FROM ${table} ${where} ORDER BY ${expression} ${direction}, ${idColumn} LIMIT ? OFFSET ?`,
					[...params, query.limit, query.offset],
				),
				database.query<{ total: number }>(
					`SELECT COUNT(*) AS total FROM ${table} ${where}`,
					params,
				),
			]);

			return { rows: rows.map(mapRow), total: Number(count.total) };
		},
	};
}
