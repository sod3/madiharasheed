"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2, UserCheck, UserX } from "lucide-react";
import type { Row } from "@/db";
import { date } from "@/lib/domain";

function statusLabel(status: unknown) {
  if (status === "confirmed") return "Subscribed";
  if (status === "unsubscribed") return "Unsubscribed";
  return "Pending";
}

function statusClass(status: unknown) {
  if (status === "confirmed") return "badge status-badge-confirmed";
  if (status === "unsubscribed") return "badge status-badge-unsubscribed";
  return "badge status-badge-pending";
}

export function SubscribersTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null);

  async function handleDelete(id: number) {
    if (busyId !== null) return;
    setBusyId(id);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ module: "subscribers", id }),
      });
      const body = (await response.json().catch(() => ({}))) as { message?: string };
      if (response.ok) {
        setConfirmDeleteId(null);
        setNotice({ ok: true, message: "Subscriber deleted." });
        router.refresh();
      } else {
        setNotice({ ok: false, message: body.message || "Could not delete subscriber." });
      }
    } catch {
      setNotice({ ok: false, message: "Network error while deleting subscriber." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusToggle(row: Row) {
    if (busyId !== null) return;
    const nextStatus = row.status === "confirmed" ? "unsubscribed" : "confirmed";
    setBusyId(row.id);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/subscriber-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, status: nextStatus }),
      });
      const body = (await response.json().catch(() => ({}))) as { message?: string };
      if (response.ok) {
        setNotice({ ok: true, message: body.message || "Subscriber updated." });
        router.refresh();
      } else {
        setNotice({ ok: false, message: body.message || "Could not update subscriber." });
      }
    } catch {
      setNotice({ ok: false, message: "Network error while updating subscriber." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      {notice && (
        <p className={notice.ok ? "status" : "status error"} role={notice.ok ? "status" : "alert"} style={{ marginBottom: ".75rem" }}>
          {notice.message}
        </p>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Email address</th>
              <th scope="col">Subscription date</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const rawDate = row.confirmed_at || row.consent_at || row.created_at;
              const formattedDate = date(rawDate) || "—";
              const isBusy = busyId === row.id;
              const confirmingDelete = confirmDeleteId === row.id;
              return (
                <tr key={row.id}>
                  <td>
                    <strong>{String(row.email || "—")}</strong>
                    {(row.name || row.consent_source) && (
                      <div className="subscriber-subline">
                        {row.name ? <span>{String(row.name)}</span> : null}
                        {row.name && row.consent_source ? <span> · </span> : null}
                        {row.consent_source ? <span>{String(row.consent_source)}</span> : null}
                      </div>
                    )}
                  </td>
                  <td title={rawDate ? String(rawDate) : undefined}>{formattedDate}</td>
                  <td>
                    <span className={statusClass(row.status)}>{statusLabel(row.status)}</span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <a className="text-link" href={`/admin/subscribers?edit=${row.id}`}>
                        View
                      </a>
                      <button
                        type="button"
                        className="text-link"
                        disabled={isBusy}
                        onClick={() => handleStatusToggle(row)}
                        title={row.status === "confirmed" ? "Mark as unsubscribed" : "Reactivate subscriber"}
                      >
                        {row.status === "confirmed" ? <UserX size={14} aria-hidden="true" /> : <UserCheck size={14} aria-hidden="true" />}
                        <span>{row.status === "confirmed" ? "Unsubscribe" : "Reactivate"}</span>
                      </button>
                      {confirmingDelete ? (
                        <span className="delete-confirm">
                          <button
                            type="button"
                            className="button small danger"
                            disabled={isBusy}
                            onClick={() => handleDelete(row.id)}
                          >
                            {isBusy ? "Deleting…" : "Confirm"}
                          </button>
                          <button
                            type="button"
                            className="text-link"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="text-link error"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(row.id)}
                          aria-label={`Delete ${String(row.email || "subscriber")}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
