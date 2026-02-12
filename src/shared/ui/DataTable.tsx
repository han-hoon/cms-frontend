"use client";

import type { ReactNode } from "react";
import Table from "./Table";
import type { Column } from "./Table";
import Pagination from "./Pagination";
import Input from "./Input";

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string | number;
  loading?: boolean;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  extra?: ReactNode;
}

export default function DataTable<T>({
  columns,
  data,
  keyExtractor,
  loading = false,
  page,
  totalPages,
  onPageChange,
  searchValue,
  onSearchChange,
  searchPlaceholder = "검색어를 입력하세요",
  extra,
}: DataTableProps<T>) {
  return (
    <div>
      {(onSearchChange || extra) && (
        <div className="flex items-center justify-between mb-4">
          {onSearchChange ? (
            <Input
              value={searchValue ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-64"
            />
          ) : (
            <div />
          )}
          {extra}
        </div>
      )}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-sm text-gray-500">로딩 중...</div>
        </div>
      ) : (
        <Table columns={columns} data={data} keyExtractor={keyExtractor} />
      )}
      {totalPages > 1 && (
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
      )}
    </div>
  );
}
