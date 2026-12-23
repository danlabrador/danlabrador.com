"use client";

import type { Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListTodo,
  Quote,
  Minus,
  Link as LinkIcon,
  Image as ImageIcon,
  Table as TableIcon,
  Film,
  Undo2,
  Redo2,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { loomId } from "@/lib/tiptap/loom";

function ToolbarButton({
  onClick,
  active,
  disabled,
  label,
  icon: Icon,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  label: string;
  icon: LucideIcon;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={label}
      className={cn(active && "bg-muted text-foreground")}
    >
      <Icon className="size-3.5" />
    </Button>
  );
}

export function EditorToolbar({
  editor,
  onInsertImage,
}: {
  editor: Editor | null;
  onInsertImage: () => void;
}) {
  if (!editor) return null;

  const promptLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const raw = window.prompt("URL", previous ?? "https://");
    if (raw === null) return;
    const trimmed = raw.trim();
    // Empty, whitespace-only, or the placeholder itself → remove the link
    if (trimmed === "" || trimmed === "https://" || trimmed === "http://") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    // Auto-prepend https:// if the user typed just a hostname
    const url = /^([a-z][a-z0-9+.-]*:|\/\/|mailto:|tel:|#|\/)/i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const promptVideo = () => {
    const url = window.prompt("YouTube or Loom URL", "https://");
    if (!url) return;
    if (loomId(url)) {
      editor.chain().focus().insertContent({ type: "loom", attrs: { src: url.trim() } }).run();
      return;
    }
    editor.chain().focus().setYoutubeVideo({ src: url }).run();
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-border/60 p-1">
      <ToolbarButton
        icon={Undo2}
        label="Undo"
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
      />
      <ToolbarButton
        icon={Redo2}
        label="Redo"
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
      />
      <div className="mx-1 h-4 w-px bg-border" />
      <ToolbarButton
        icon={Heading2}
        label="Heading 2"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        active={editor.isActive("heading", { level: 2 })}
      />
      <ToolbarButton
        icon={Heading3}
        label="Heading 3"
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        active={editor.isActive("heading", { level: 3 })}
      />
      <div className="mx-1 h-4 w-px bg-border" />
      <ToolbarButton
        icon={Bold}
        label="Bold"
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive("bold")}
      />
      <ToolbarButton
        icon={Italic}
        label="Italic"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive("italic")}
      />
      <ToolbarButton
        icon={Strikethrough}
        label="Strikethrough"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        active={editor.isActive("strike")}
      />
      <ToolbarButton
        icon={Code}
        label="Inline code"
        onClick={() => editor.chain().focus().toggleCode().run()}
        active={editor.isActive("code")}
      />
      <div className="mx-1 h-4 w-px bg-border" />
      <ToolbarButton
        icon={List}
        label="Bullet list"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive("bulletList")}
      />
      <ToolbarButton
        icon={ListOrdered}
        label="Ordered list"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive("orderedList")}
      />
      <ToolbarButton
        icon={ListTodo}
        label="Task list"
        onClick={() => editor.chain().focus().toggleTaskList().run()}
        active={editor.isActive("taskList")}
      />
      <div className="mx-1 h-4 w-px bg-border" />
      <ToolbarButton
        icon={Quote}
        label="Quote"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        active={editor.isActive("blockquote")}
      />
      <ToolbarButton
        icon={Code}
        label="Code block"
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        active={editor.isActive("codeBlock")}
      />
      <ToolbarButton
        icon={Minus}
        label="Horizontal rule"
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      />
      <div className="mx-1 h-4 w-px bg-border" />
      <ToolbarButton
        icon={LinkIcon}
        label="Link"
        onClick={promptLink}
        active={editor.isActive("link")}
      />
      <ToolbarButton icon={ImageIcon} label="Insert image" onClick={onInsertImage} />
      <ToolbarButton icon={Film} label="Insert video" onClick={promptVideo} />
      <ToolbarButton
        icon={TableIcon}
        label="Insert table"
        onClick={() =>
          editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        }
      />
    </div>
  );
}
