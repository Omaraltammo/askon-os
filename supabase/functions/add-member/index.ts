// AskON OS: creates a login for a new team member. Admins only.
// Replaces the public sign-up, so "Allow new users to sign up" can stay off in Supabase.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const ORIGIN = "https://os.askonltd.com";
const cors = {
  "access-control-allow-origin": ORIGIN,
  "access-control-allow-headers": "authorization, apikey, content-type, x-client-info",
  "access-control-allow-methods": "POST, OPTIONS",
  "vary": "origin",
};
const reply = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...cors, "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return reply({ error: "method" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const auth = req.headers.get("authorization") ?? "";

  // Who is asking? The database decides (active admin, and second step done if they have one).
  const caller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { authorization: auth } }, auth: { persistSession: false } });
  const { data: isAdmin, error: adminErr } = await caller.rpc("askon_admin");
  if (adminErr || isAdmin !== true) return reply({ error: "admin" });

  let body: { email?: unknown; password?: unknown } = {};
  try { body = await req.json(); } catch { /* handled below */ }
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ error: "email" });
  if (password.length < 8 || password.length > 72) return reply({ error: "weak" });

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) {
    if (/already|registered|exists/i.test(error.message)) return reply({ error: "exists" });
    if (/password|weak/i.test(error.message)) return reply({ error: "weak" });
    console.error("createUser failed:", error.message);
    return reply({ error: "server" }, 500);
  }
  return reply({ id: data.user.id });
});
