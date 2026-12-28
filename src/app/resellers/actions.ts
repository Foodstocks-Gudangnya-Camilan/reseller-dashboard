"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function createResellerAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const status = String(formData.get("status") ?? "active");

  if (!name) throw new Error("Nama reseller wajib diisi");

  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("resellers")
    .insert({ name, phone, notes, status })
    .select("id")
    .single();
  if (error) throw error;

  redirect(`/resellers/${data.id}`);
}

export async function updateResellerAction(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const status = String(formData.get("status") ?? "active");

  if (!name) throw new Error("Nama reseller wajib diisi");

  const sb = supabaseAdmin();
  const { error } = await sb.from("resellers").update({ name, phone, notes, status }).eq("id", id);
  if (error) throw error;

  redirect(`/resellers/${id}`);
}
