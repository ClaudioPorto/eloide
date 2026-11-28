"use client";

import { useAdmin } from "./admin-provider";

export function AdminPageState() {
  const { loading, error } = useAdmin();
  if (error) {
    return <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>;
  }
  if (loading) {
    return <p className="mb-5 text-sm text-slate-500">Carregando informações...</p>;
  }
  return null;
}
