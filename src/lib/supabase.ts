"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Learner } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const cloudEnabled = Boolean(url && anon);

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient | null {
  if (!cloudEnabled) return null;
  if (!client) client = createClient(url!, anon!, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}

interface LearnerRow {
  id: string;
  owner_id: string;
  name: string;
  data: Learner;
  updated_at: string;
}

export async function pullLearners(): Promise<Learner[]> {
  const sb = supabase();
  if (!sb) return [];
  const { data, error } = await sb.from("learners").select("id, owner_id, name, data, updated_at");
  if (error) throw error;
  return (data as LearnerRow[]).map((r) => r.data);
}

export async function pushLearners(learners: Learner[]): Promise<void> {
  const sb = supabase();
  if (!sb) return;
  const { data: userData } = await sb.auth.getUser();
  const uid = userData.user?.id;
  if (!uid || !learners.length) return;
  const rows = learners.map((l) => ({
    id: l.id,
    owner_id: uid,
    name: l.name,
    data: l,
    updated_at: new Date(l.updatedAt).toISOString(),
  }));
  const { error } = await sb.from("learners").upsert(rows, { onConflict: "id" });
  if (error) throw error;
}

export async function deleteLearnerRemote(id: string): Promise<void> {
  const sb = supabase();
  if (!sb) return;
  await sb.from("learners").delete().eq("id", id);
}
