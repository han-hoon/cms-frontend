"use client";

import { useEffect, useState, useCallback } from "react";
import { DataTable, ConfirmDialog, Modal, Button, Input, Badge } from "@/shared/ui";
import type { Column } from "@/shared/ui";
import { api } from "@/shared/api";
import type { ApiResponse, PageResponse } from "@/shared/types";
import type { CommonCode } from "@/entities/common-code";

export default function CommonCodesPage() {
  const [data, setData] = useState<PageResponse<CommonCode> | null>(null);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CommonCode | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CommonCode | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    groupCode: "",
    groupName: "",
    code: "",
    codeName: "",
    description: "",
    sortOrder: "0",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), size: "10" });
      if (search) params.set("search", search);
      const { data: res } = await api.get<ApiResponse<PageResponse<CommonCode>>>(
        `/common-codes?${params}`
      );
      setData(res.data ?? null);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditTarget(null);
    setForm({
      groupCode: "",
      groupName: "",
      code: "",
      codeName: "",
      description: "",
      sortOrder: "0",
    });
    setModalOpen(true);
  };

  const openEdit = (cc: CommonCode) => {
    setEditTarget(cc);
    setForm({
      groupCode: cc.groupCode,
      groupName: cc.groupName,
      code: cc.code,
      codeName: cc.codeName,
      description: cc.description ?? "",
      sortOrder: String(cc.sortOrder),
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editTarget) {
        await api.put(`/common-codes/${editTarget.id}`, {
          groupName: form.groupName,
          codeName: form.codeName,
          description: form.description,
          sortOrder: Number(form.sortOrder),
        });
      } else {
        await api.post("/common-codes", {
          ...form,
          sortOrder: Number(form.sortOrder),
        });
      }
      setModalOpen(false);
      fetchData();
    } catch {
      alert("저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/common-codes/${deleteTarget.id}`);
      setDeleteTarget(null);
      fetchData();
    } catch {
      alert("삭제에 실패했습니다.");
    }
  };

  const columns: Column<CommonCode>[] = [
    { header: "ID", accessor: "id", width: "w-16" },
    { header: "그룹코드", accessor: "groupCode", width: "w-28" },
    { header: "그룹명", accessor: "groupName", width: "w-28" },
    { header: "코드", accessor: "code", width: "w-28" },
    { header: "코드명", accessor: "codeName" },
    {
      header: "상태",
      accessor: (row) => (
        <Badge color={row.active ? "green" : "red"}>
          {row.active ? "활성" : "비활성"}
        </Badge>
      ),
      width: "w-24",
    },
    {
      header: "관리",
      accessor: (row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
            수정
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => setDeleteTarget(row)}
          >
            삭제
          </Button>
        </div>
      ),
      width: "w-40",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">공통코드 관리</h1>
        <Button onClick={openCreate}>새 코드</Button>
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
        searchPlaceholder="공통코드 검색..."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? "공통코드 수정" : "새 공통코드"}
      >
        <div className="space-y-4">
          <Input
            label="그룹코드"
            value={form.groupCode}
            onChange={(e) => setForm({ ...form, groupCode: e.target.value })}
            disabled={!!editTarget}
          />
          <Input
            label="그룹명"
            value={form.groupName}
            onChange={(e) => setForm({ ...form, groupName: e.target.value })}
          />
          <Input
            label="코드"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            disabled={!!editTarget}
          />
          <Input
            label="코드명"
            value={form.codeName}
            onChange={(e) => setForm({ ...form, codeName: e.target.value })}
          />
          <Input
            label="설명"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Input
            label="정렬순서"
            type="number"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              취소
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !form.groupCode || !form.code || !form.codeName}
            >
              {saving ? "저장 중..." : "저장"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="공통코드 삭제"
        message={`"${deleteTarget?.codeName}" 코드를 삭제하시겠습니까?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
