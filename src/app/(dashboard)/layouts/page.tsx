"use client";

import { useEffect, useState, useCallback } from "react";
import { DataTable, ConfirmDialog, Modal, Button, Input, Badge } from "@/shared/ui";
import type { Column } from "@/shared/ui";
import { api } from "@/shared/api";
import type { ApiResponse, PageResponse } from "@/shared/types";
import type { Layout } from "@/entities/layout";

export default function LayoutsPage() {
  const [data, setData] = useState<PageResponse<Layout> | null>(null);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Layout | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Layout | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    htmlTemplate: "",
    cssContent: "",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), size: "10" });
      if (search) params.set("search", search);
      const { data: res } = await api.get<ApiResponse<PageResponse<Layout>>>(
        `/layouts?${params}`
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
    setForm({ name: "", description: "", htmlTemplate: "", cssContent: "" });
    setModalOpen(true);
  };

  const openEdit = (layout: Layout) => {
    setEditTarget(layout);
    setForm({
      name: layout.name,
      description: layout.description ?? "",
      htmlTemplate: layout.htmlTemplate ?? "",
      cssContent: layout.cssContent ?? "",
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editTarget) {
        await api.put(`/layouts/${editTarget.id}`, form);
      } else {
        await api.post("/layouts", form);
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
      await api.delete(`/layouts/${deleteTarget.id}`);
      setDeleteTarget(null);
      fetchData();
    } catch {
      alert("삭제에 실패했습니다.");
    }
  };

  const columns: Column<Layout>[] = [
    { header: "ID", accessor: "id", width: "w-16" },
    { header: "이름", accessor: "name" },
    { header: "설명", accessor: "description" },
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
        <h1 className="text-2xl font-bold text-gray-900">레이아웃 관리</h1>
        <Button onClick={openCreate}>새 레이아웃</Button>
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
        searchPlaceholder="레이아웃 검색..."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? "레이아웃 수정" : "새 레이아웃"}
      >
        <div className="space-y-4">
          <Input
            label="이름"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="설명"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              HTML 템플릿
            </label>
            <textarea
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-mono min-h-[120px]"
              value={form.htmlTemplate}
              onChange={(e) =>
                setForm({ ...form, htmlTemplate: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              CSS
            </label>
            <textarea
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-mono min-h-[80px]"
              value={form.cssContent}
              onChange={(e) =>
                setForm({ ...form, cssContent: e.target.value })
              }
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              취소
            </Button>
            <Button onClick={handleSave} disabled={saving || !form.name}>
              {saving ? "저장 중..." : "저장"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="레이아웃 삭제"
        message={`"${deleteTarget?.name}" 레이아웃을 삭제하시겠습니까?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
