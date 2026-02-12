"use client";

import { useEffect, useState } from "react";
import { Card } from "@/shared/ui";
import { api } from "@/shared/api";
import type { ApiResponse } from "@/shared/types";
import type { PageViewCount } from "@/entities/log";

interface DashboardStats {
  totalSites: number;
  totalComponents: number;
  totalLayouts: number;
  totalUsers: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalSites: 0,
    totalComponents: 0,
    totalLayouts: 0,
    totalUsers: 0,
  });
  const [topPages, setTopPages] = useState<PageViewCount[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [sites, components, layouts, users] = await Promise.all([
          api.get<ApiResponse<{ totalElements: number }>>("/sites?size=1"),
          api.get<ApiResponse<{ totalElements: number }>>("/components?size=1"),
          api.get<ApiResponse<{ totalElements: number }>>("/layouts?size=1"),
          api.get<ApiResponse<{ totalElements: number }>>("/users?size=1"),
        ]);
        setStats({
          totalSites: sites.data.data?.totalElements ?? 0,
          totalComponents: components.data.data?.totalElements ?? 0,
          totalLayouts: layouts.data.data?.totalElements ?? 0,
          totalUsers: users.data.data?.totalElements ?? 0,
        });
      } catch {
        // 권한이 없는 항목은 0으로 표시
      }
    };

    const fetchTopPages = async () => {
      try {
        const today = new Date().toISOString().split("T")[0];
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0];
        const { data } = await api.get<ApiResponse<PageViewCount[]>>(
          `/logs/page-views?startDate=${weekAgo}&endDate=${today}&limit=5`
        );
        setTopPages(data.data ?? []);
      } catch {
        // ignore
      }
    };

    fetchStats();
    fetchTopPages();
  }, []);

  const statCards = [
    { label: "사이트", value: stats.totalSites, color: "bg-blue-500" },
    { label: "컴포넌트", value: stats.totalComponents, color: "bg-green-500" },
    { label: "레이아웃", value: stats.totalLayouts, color: "bg-purple-500" },
    { label: "사용자", value: stats.totalUsers, color: "bg-orange-500" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg ${card.color} flex items-center justify-center`}>
                <span className="text-white text-lg font-bold">{card.value}</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">전체 {card.label}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Card title="최근 7일 인기 페이지">
        {topPages.length === 0 ? (
          <p className="text-sm text-gray-500">데이터가 없습니다.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {topPages.map((pv) => (
              <li key={pv.id} className="flex items-center justify-between py-3">
                <span className="text-sm text-gray-700">{pv.pageUrl}</span>
                <span className="text-sm font-medium text-gray-900">{pv.viewCount}회</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
