"use client";

import { useEffect, useState, useCallback } from "react";
import { DataTable, Badge, Input } from "@/shared/ui";
import type { Column } from "@/shared/ui";
import { api } from "@/shared/api";
import type { ApiResponse, PageResponse } from "@/shared/types";
import type { AccessLog } from "@/entities/log";

export default function LogsPage() {
  const [data, setData] = useState<PageResponse<AccessLog> | null>(null);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), size: "20" });
      if (search) params.set("search", search);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      const { data: res } = await api.get<ApiResponse<PageResponse<AccessLog>>>(
        `/logs?${params}`
      );
      setData(res.data ?? null);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [page, search, startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const statusColor = (status: number) => {
    if (status < 300) return "green";
    if (status < 400) return "blue";
    if (status < 500) return "yellow";
    return "red";
  };

  const columns: Column<AccessLog>[] = [
    { header: "ID", accessor: "id", width: "w-16" },
    {
      header: "시간",
      accessor: (row) =>
        new Date(row.requestedAt).toLocaleString("ko-KR"),
      width: "w-44",
    },
    { header: "사용자", accessor: "username", width: "w-28" },
    {
      header: "메서드",
      accessor: (row) => (
        <Badge
          color={
            row.httpMethod === "GET"
              ? "blue"
              : row.httpMethod === "POST"
              ? "green"
              : row.httpMethod === "DELETE"
              ? "red"
              : "yellow"
          }
        >
          {row.httpMethod}
        </Badge>
      ),
      width: "w-24",
    },
    { header: "URL", accessor: "requestUrl" },
    {
      header: "상태",
      accessor: (row) => (
        <Badge color={statusColor(row.responseStatus)}>
          {row.responseStatus}
        </Badge>
      ),
      width: "w-20",
    },
    { header: "IP", accessor: "ipAddress", width: "w-32" },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">접근 로그</h1>

      <div className="flex gap-4 items-end">
        <Input
          label="시작일"
          type="date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setPage(0);
          }}
        />
        <Input
          label="종료일"
          type="date"
          value={endDate}
          onChange={(e) => {
            setEndDate(e.target.value);
            setPage(0);
          }}
        />
      </div>

      <DataTable
        columns={columns}
        data={data?.content ?? []}
        keyExtractor={(row) => row.id}
        loading={loading}
        page={data?.page ?? 0}
        totalPages={data?.totalPages ?? 0}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(0);
        }}
        searchPlaceholder="URL 또는 사용자 검색..."
      />
    </div>
  );
}
