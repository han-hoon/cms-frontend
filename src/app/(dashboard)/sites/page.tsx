"use client";

import { useEffect, useState, useCallback } from "react";
import { DataTable, ConfirmDialog, Modal, Button, Input, Select, Badge } from "@/shared/ui";
import type { Column } from "@/shared/ui";
import { api } from "@/shared/api";
import type { ApiResponse, PageResponse } from "@/shared/types";
import type { Site, SiteComponentRequest } from "@/entities/site";
import type { Layout } from "@/entities/layout";
import type { Component } from "@/entities/component";

export default function SitesPage() {
  const [data, setData] = useState<PageResponse<Site> | null>(null);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [layouts, setLayouts] = useState<Layout[]>([]);
  const [components, setComponents] = useState<Component[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Site | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Site | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    domain: "",
    layoutId: "",
  });
  const [siteComponents, setSiteComponents] = useState<SiteComponentRequest[]>(
    []
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), size: "10" });
      if (search) params.set("search", search);
      const { data: res } = await api.get<ApiResponse<PageResponse<Site>>>(
        `/sites?${params}`
      );
      setData(res.data ?? null);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  const fetchOptions = useCallback(async () => {
    try {
      const [layoutRes, compRes] = await Promise.all([
        api.get<ApiResponse<Layout[]>>("/layouts/active"),
        api.get<ApiResponse<Component[]>>("/components/active"),
      ]);
      setLayouts(layoutRes.data.data ?? []);
      setComponents(compRes.data.data ?? []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);

  const openCreate = () => {
    setEditTarget(null);
    setForm({ name: "", description: "", domain: "", layoutId: "" });
    setSiteComponents([]);
    setModalOpen(true);
  };

  const openEdit = (site: Site) => {
    setEditTarget(site);
    setForm({
      name: site.name,
      description: site.description ?? "",
      domain: site.domain,
      layoutId: String(site.layoutId),
    });
    setSiteComponents(
      site.components.map((c) => ({
        componentId: c.componentId,
        region: c.region,
        sortOrder: c.sortOrder,
        customCss: c.customCss,
        customConfig: c.customConfig,
      }))
    );
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        layoutId: Number(form.layoutId),
        components: siteComponents,
      };
      if (editTarget) {
        await api.put(`/sites/${editTarget.id}`, payload);
      } else {
        await api.post("/sites", payload);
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
      await api.delete(`/sites/${deleteTarget.id}`);
      setDeleteTarget(null);
      fetchData();
    } catch {
      alert("삭제에 실패했습니다.");
    }
  };

  const addComponent = () => {
    setSiteComponents([
      ...siteComponents,
      { componentId: 0, region: "", sortOrder: siteComponents.length + 1 },
    ]);
  };

  const removeComponent = (index: number) => {
    setSiteComponents(siteComponents.filter((_, i) => i !== index));
  };

  const updateComponent = (
    index: number,
    field: keyof SiteComponentRequest,
    value: string | number
  ) => {
    const updated = [...siteComponents];
    updated[index] = { ...updated[index], [field]: value };
    setSiteComponents(updated);
  };

  const columns: Column<Site>[] = [
    { header: "ID", accessor: "id", width: "w-16" },
    { header: "이름", accessor: "name" },
    { header: "도메인", accessor: "domain" },
    { header: "레이아웃", accessor: "layoutName", width: "w-32" },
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
        <h1 className="text-2xl font-bold text-gray-900">사이트 관리</h1>
        <Button onClick={openCreate}>새 사이트</Button>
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
        searchPlaceholder="사이트 검색..."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? "사이트 수정" : "새 사이트"}
      >
        <div className="space-y-4 max-h-[70vh] overflow-y-auto">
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
          <Input
            label="도메인"
            value={form.domain}
            onChange={(e) => setForm({ ...form, domain: e.target.value })}
          />
          <Select
            label="레이아웃"
            value={form.layoutId}
            onChange={(e) => setForm({ ...form, layoutId: e.target.value })}
            options={layouts.map((l) => ({
              value: String(l.id),
              label: l.name,
            }))}
            placeholder="레이아웃 선택"
          />

          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-700">컴포넌트 구성</h3>
              <Button size="sm" variant="secondary" onClick={addComponent}>
                + 추가
              </Button>
            </div>
            {siteComponents.map((sc, idx) => (
              <div
                key={idx}
                className="flex items-end gap-2 mb-2 p-2 bg-gray-50 rounded"
              >
                <Select
                  label="컴포넌트"
                  value={String(sc.componentId || "")}
                  onChange={(e) =>
                    updateComponent(idx, "componentId", Number(e.target.value))
                  }
                  options={components.map((c) => ({
                    value: String(c.id),
                    label: `${c.name} (${c.category})`,
                  }))}
                  placeholder="선택"
                />
                <Input
                  label="영역"
                  value={sc.region}
                  onChange={(e) =>
                    updateComponent(idx, "region", e.target.value)
                  }
                />
                <Input
                  label="순서"
                  type="number"
                  value={String(sc.sortOrder)}
                  onChange={(e) =>
                    updateComponent(idx, "sortOrder", Number(e.target.value))
                  }
                />
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => removeComponent(idx)}
                >
                  삭제
                </Button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              취소
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !form.name || !form.domain || !form.layoutId}
            >
              {saving ? "저장 중..." : "저장"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="사이트 삭제"
        message={`"${deleteTarget?.name}" 사이트를 삭제하시겠습니까?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
