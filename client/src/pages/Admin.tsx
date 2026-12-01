import { useEffect, useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { startLogin } from "@/const";
import { useAuth } from "../_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type Tab = "content" | "files" | "inbox";

export default function Admin() {
  const auth = useAuth();
  const [tab, setTab] = useState<Tab>("content");
  const content = trpc.portfolio.adminGet.useQuery(undefined, { enabled: auth.user?.role === "admin" });
  const files = trpc.portfolio.files.useQuery(undefined, { enabled: auth.user?.role === "admin" });
  const inbox = trpc.portfolio.inbox.useQuery(undefined, { enabled: auth.user?.role === "admin" });
  const save = trpc.portfolio.adminSave.useMutation({ onSuccess: () => { toast.success("Portfolio saved"); content.refetch(); }, onError: e => toast.error(e.message) });
  const updateMessage = trpc.portfolio.updateMessage.useMutation({ onSuccess: () => inbox.refetch(), onError: e => toast.error(e.message) });
  const [json, setJson] = useState("");
  const [publish, setPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (content.data) setJson(JSON.stringify(content.data, null, 2)); }, [content.data]);

  const parsed = useMemo(() => { try { return JSON.parse(json); } catch { return null; } }, [json]);
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const category = file.type === "application/pdf" ? "resume" : "certificate";
      const prep = await fetch("/api/admin/assets/files/prepare", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ originalName: file.name, mimeType: file.type, sizeBytes: file.size, category, publishNow: publish }) });
      const info = await prep.json();
      if (!prep.ok) throw new Error(info.error || "Could not prepare upload");
      const sent = await fetch(info.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!sent.ok) throw new Error("Storage rejected the upload");
      const complete = await fetch(`/api/admin/assets/files/${encodeURIComponent(info.fileId)}/complete`, { method: "POST", credentials: "include" });
      if (!complete.ok) throw new Error("Upload was not finalized");
      await files.refetch();
      toast.success(`Uploaded ${file.name} (${info.visibility})`);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Upload failed"); }
    finally { setBusy(false); }
  }

  if (auth.loading || (auth.isAuthenticated && content.isLoading)) return <main className="admin-shell"><p>Loading secure workspace…</p></main>;
  if (!auth.isAuthenticated) return <main className="admin-shell"><h1>Admin access</h1><p>Sign in with the portfolio owner account to continue.</p><Button onClick={() => startLogin()}>Sign in</Button></main>;
  if (auth.user?.role !== "admin") return <main className="admin-shell"><h1>Access denied</h1><p>This workspace is restricted to the portfolio owner.</p><Button onClick={() => void auth.logout()}>Sign out</Button></main>;

  return <main className="admin-shell">
    <header className="admin-head"><div><p className="admin-kicker">PRIVATE WORKSPACE · OWNER ONLY</p><h1>Portfolio Control Room</h1><p>Update published content, manage files, and review messages.</p></div><Button variant="outline" onClick={() => { window.location.href = "/"; }}>View portfolio</Button></header>
    <nav className="admin-tabs">{(["content", "files", "inbox"] as Tab[]).map(item => <button className={tab === item ? "active" : ""} key={item} onClick={() => setTab(item)}>{item === "content" ? "Content editor" : item === "files" ? "Assets & uploads" : `Inbox${inbox.data?.filter(m => m.status === "new").length ? ` · ${inbox.data.filter(m => m.status === "new").length}` : ""}`}</button>)}</nav>
    {tab === "content" && <section className="admin-panel"><div className="panel-title"><div><h2>Portfolio content</h2><p>Edit the complete structured portfolio document. Save is validated by the server before persistence.</p></div><Button disabled={!parsed || save.isPending} onClick={() => parsed && save.mutate(parsed)}>Save changes</Button></div><Textarea className="json-editor" spellCheck={false} value={json} onChange={e => setJson(e.target.value)} aria-label="Portfolio JSON editor"/><p className="admin-hint">{parsed ? "JSON syntax is valid. Server-side schema validation runs on save." : "Fix the JSON syntax before saving."} Private phone details remain server-side unless phonePublic is explicitly set to true.</p></section>}
    {tab === "files" && <section className="admin-panel"><div className="panel-title"><div><h2>Assets & uploads</h2><p>Supporting documents are always private. Public assets require an explicit choice before upload.</p></div></div><label className="publish-choice"><input type="checkbox" checked={publish} onChange={e => setPublish(e.target.checked)}/> Make this resume/certificate public on the portfolio</label><label className="upload-box">{busy ? "Uploading securely…" : "Choose PDF, JPEG, PNG, or WebP · maximum 12 MB"}<Input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" disabled={busy} onChange={e => { void upload(e.target.files?.[0]); e.currentTarget.value = ""; }}/></label><div className="asset-list">{files.data?.map(file => <article className="asset-row" key={file.id}><div><strong>{file.originalName}</strong><small>{file.category} · {file.visibility} · {file.status} · {Math.ceil(file.sizeBytes / 1024)} KB</small></div><Button size="sm" variant="outline" disabled={file.status !== "ready"} onClick={() => window.open(`/api/admin/assets/files/${encodeURIComponent(file.id)}/download`, "_blank", "noopener,noreferrer")}>Open</Button></article>)}</div></section>}
    {tab === "inbox" && <section className="admin-panel"><div className="panel-title"><div><h2>Contact inbox</h2><p>Submissions are saved to the managed database. Owner notifications are best-effort.</p></div></div><div className="message-list">{inbox.data?.length ? inbox.data.map(message => <article className="message-card" key={message.id}><div className="message-top"><div><strong>{message.subject}</strong><span>{message.name} · <a href={`mailto:${message.email}`}>{message.email}</a></span></div><select value={message.status} onChange={e => updateMessage.mutate({ id: message.id, status: e.target.value as "new" | "read" | "archived" })}><option value="new">New</option><option value="read">Read</option><option value="archived">Archived</option></select></div><p>{message.message}</p><small>{new Date(message.createdAt).toLocaleString()}</small></article>) : <p className="empty-state">No contact messages yet.</p>}</div></section>}
  </main>;
}
