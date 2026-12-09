import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { formatDateTime } from "@/lib/format";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Activity Log · Admin" };

export default async function AdminAuditPage() {
  const locale = await getLocale();
  const admin = createSupabaseAdminClient();
  const { data: logs } = await admin
    .from("audit_logs")
    .select("id,actor_email,action,entity,entity_id,detail,created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div>
      <AdminPageHeader
        title="Activity log"
        description="Security-relevant events. Passwords, session tokens, and payment secrets are never written here."
      />
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>When</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Entity</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {(logs ?? []).map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap text-[11px] text-faint">{formatDateTime(log.created_at, locale)}</td>
                <td className="max-w-[180px] break-all text-[11.5px] text-muted">{log.actor_email || "system"}</td>
                <td className="whitespace-nowrap font-medium text-white">{log.action}</td>
                <td className="text-[11.5px] text-faint">
                  {log.entity}
                  {log.entity_id ? ` · ${String(log.entity_id).slice(0, 8)}…` : ""}
                </td>
                <td className="max-w-[320px] truncate font-mono text-[10.5px] text-faint">{JSON.stringify(log.detail)}</td>
              </tr>
            ))}
            {(logs ?? []).length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[12px] text-muted">No activity recorded yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
