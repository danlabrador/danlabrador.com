"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalLink, Plus, Trash2, Upload } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { deleteTraining, saveTraining } from "@/app/admin/trainings/actions";

type Row = {
  id?: string;
  slug: string;
  title: string;
  summary: string;
  published: boolean;
  bytes?: number;
  publicBytes?: number | null;
  sha256?: string;
  updatedAt?: string;
};

const blank: Row = { slug: "", title: "", summary: "", published: false };

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function kb(n?: number) {
  return n ? `${Math.round(n / 1024)} KB` : "";
}

export function TrainingsManager({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState<Row[]>(initial);
  const [editing, setEditing] = useState<Row | null>(null);
  const [html, setHtml] = useState<{ name: string; text: string } | null>(null);
  const [pub, setPub] = useState<{ name: string; text: string } | null>(null);
  const [dropPub, setDropPub] = useState(false);
  const pubRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function open(row: Row) {
    setEditing({ ...row });
    setHtml(null);
    setPub(null);
    setDropPub(false);
    if (fileRef.current) fileRef.current.value = "";
    if (pubRef.current) pubRef.current.value = "";
  }

  async function pickPublic(f: File | undefined) {
    if (!f) return setPub(null);
    if (f.size > 3 * 1024 * 1024) {
      toast.error("Public file is over 3 MB");
      if (pubRef.current) pubRef.current.value = "";
      return setPub(null);
    }
    setPub({ name: f.name, text: await f.text() });
    setDropPub(false);
  }

  async function pickFile(f: File | undefined) {
    if (!f) return setHtml(null);
    if (f.size > 3 * 1024 * 1024) {
      toast.error("File is over 3 MB");
      if (fileRef.current) fileRef.current.value = "";
      return setHtml(null);
    }
    const text = await f.text();
    setHtml({ name: f.name, text });
    if (editing && !editing.slug) {
      const base = slugify(f.name.replace(/\.html?$/i, ""));
      setEditing({ ...editing, slug: base, title: editing.title || base.replace(/-/g, " ") });
    }
  }

  async function save() {
    if (!editing) return;
    setBusy(true);
    let res: Awaited<ReturnType<typeof saveTraining>>;
    try {
      res = await saveTraining({
        id: editing.id,
        slug: editing.slug,
        title: editing.title,
        summary: editing.summary,
        published: editing.published,
        html: html?.text,
        publicHtml: dropPub ? null : pub?.text,
      });
    } catch {
      toast.error("Save failed. Reload the page and try again.");
      return;
    } finally {
      setBusy(false);
    }
    if (!res.ok) return void toast.error(res.error);
    const saved: Row = {
      ...editing,
      id: res.id,
      bytes: html ? new Blob([html.text]).size : editing.bytes,
      publicBytes: dropPub ? null : pub ? new Blob([pub.text]).size : editing.publicBytes,
      updatedAt: new Date().toISOString(),
    };
    setRows((prev) => [saved, ...prev.filter((r) => r.id !== res.id)]);
    setEditing(null);
    setHtml(null);
    toast.success("Saved");
  }

  async function remove(row: Row) {
    if (!row.id || !confirm(`Delete "${row.title}"? Its link stops working.`)) return;
    try {
      await deleteTraining(row.id);
    } catch {
      return void toast.error("Delete failed. Reload the page and try again.");
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success("Deleted");
  }

  return (
    <div className="space-y-4">
      {!editing && (
        <Button onClick={() => open(blank)}>
          <Plus className="size-4" /> New training
        </Button>
      )}

      {editing && (
        <div className="space-y-4 rounded-lg border border-border/60 bg-card/40 p-4">
          <div className="space-y-1">
            <Label htmlFor="t-file">HTML file{editing.id ? " (leave empty to keep the current one)" : ""}</Label>
            <Input id="t-file" ref={fileRef} type="file" accept=".html,.htm,text/html"
              onChange={(e) => pickFile(e.target.files?.[0])} />
            {html && <p className="text-xs text-muted-foreground">{html.name}, {kb(new Blob([html.text]).size)}</p>}
          </div>
          <div className="space-y-1">
            <Label htmlFor="t-pub">Public version (optional, shown to everyone who isn&rsquo;t signed in)</Label>
            <Input id="t-pub" ref={pubRef} type="file" accept=".html,.htm,text/html"
              onChange={(e) => pickPublic(e.target.files?.[0])} />
            {pub && <p className="text-xs text-muted-foreground">{pub.name}, {kb(new Blob([pub.text]).size)}</p>}
            {editing.publicBytes ? (
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={dropPub} onChange={(e) => { setDropPub(e.target.checked); if (e.target.checked) setPub(null); }} />
                Remove the current public version ({kb(editing.publicBytes)})
              </label>
            ) : null}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="t-title">Title</Label>
              <Input id="t-title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="t-slug">Slug</Label>
              <Input id="t-slug" value={editing.slug} placeholder="review-loop"
                onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })} />
              <p className="text-xs text-muted-foreground">/paintos/trainings/{editing.slug || "<slug>"}</p>
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="t-summary">Summary</Label>
            <Textarea id="t-summary" rows={2} value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })} />
          </div>
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={editing.published} onCheckedChange={(v) => setEditing({ ...editing, published: Boolean(v) })} />
            Published (visible to the team)
          </label>
          <div className="flex gap-2">
            <Button onClick={save} disabled={busy}>
              <Upload className="size-4" /> {busy ? "Saving" : "Save"}
            </Button>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={busy}>Cancel</Button>
          </div>
        </div>
      )}

      <ul className="space-y-2">
        {rows.length === 0 && (
          <li className="rounded-lg border border-dashed border-border/60 p-6 text-sm text-muted-foreground">
            No trainings yet.
          </li>
        )}
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between gap-4 rounded-lg border border-border/60 bg-card/40 p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{row.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                /paintos/trainings/{row.slug} | {row.published ? "published" : "draft"} | {kb(row.bytes)}{row.publicBytes ? ` | public version ${kb(row.publicBytes)}` : " | team only"}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <a href={`/paintos/trainings/${row.slug}`} target="_blank" rel="noopener"
                className={buttonVariants({ variant: "ghost", size: "sm" })}>
                <ExternalLink className="size-4" /> Open
              </a>
              <Button variant="ghost" size="sm" onClick={() => open(row)}>Edit</Button>
              <Button variant="ghost" size="sm" onClick={() => remove(row)} aria-label={`Delete ${row.title}`}>
                <Trash2 className="size-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
