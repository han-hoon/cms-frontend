"use client";

import { useEffect, useState, useCallback } from "react";
import { DataTable, Modal, Button, Input, Select, Badge } from "@/shared/ui";
import type { Column } from "@/shared/ui";
import { api } from "@/shared/api";
import type { ApiResponse, PageResponse } from "@/shared/types";
import type { User } from "@/entities/user";
import { ROLE_LABELS } from "@/shared/constants";

export default function UsersPage() {
  const [data, setData] = useState<PageResponse<User> | null>(null);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    active: "true",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), size: "10" });
      if (search) params.set("search", search);
      const { data: res } = await api.get<ApiResponse<PageResponse<User>>>(
        `/users?${params}`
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

  const openEdit = (user: User) => {
    setEditTarget(user);
    setForm({
      name: user.name,
      email: user.email ?? "",
      role: user.role,
      active: String(user.active),
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!editTarget) return;
    setSaving(true);
    try {
      await api.put(`/users/${editTarget.id}`, {
        name: form.name,
        email: form.email,
        role: form.role,
        active: form.active === "true",
      });
      setModalOpen(false);
      fetchData();
    } catch {
      alert("저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  const roleColor = (role: string) => {
    switch (role) {
      case "SYSTEM_ADMIN":
        return "red";
      case "SITE_ADMIN":
        return "blue";
      default:
        return "gray";
    }
  };

  const columns: Column<User>[] = [
    { header: "ID", accessor: "id", width: "w-16" },
    { header: "사용자명", accessor: "username" },
    { header: "이름", accessor: "name" },
    { header: "이메일", accessor: "email" },
    {
      header: "권한",
      accessor: (row) => (
        <Badge color={roleColor(row.role)}>
          {ROLE_LABELS[row.role as keyof typeof ROLE_LABELS] ?? row.role}
        </Badge>
      ),
      width: "w-32",
    },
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
        <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
          수정
        </Button>
      ),
      width: "w-24",
    },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">사용자 관리</h1>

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
        searchPlaceholder="사용자 검색..."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="사용자 수정"
      >
        <div className="space-y-4">
          <Input label="사용자명" value={editTarget?.username ?? ""} disabled />
          <Input
            label="이름"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="이메일"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Select
            label="권한"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            options={[
              { value: "SYSTEM_ADMIN", label: "시스템 관리자" },
              { value: "SITE_ADMIN", label: "사이트 관리자" },
              { value: "USER", label: "사용자" },
            ]}
          />
          <Select
            label="상태"
            value={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.value })}
            options={[
              { value: "true", label: "활성" },
              { value: "false", label: "비활성" },
            ]}
          />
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
    </div>
  );
}
