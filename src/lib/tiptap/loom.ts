import { Node, mergeAttributes } from "@tiptap/core";

const LOOM_URL = /^https:\/\/(?:www\.)?loom\.com\/(?:share|embed)\/(?:[\w-]+-)?([0-9a-f]{32})(?:[/?#]|$)/i;

export function loomId(url: unknown): string | null {
  return typeof url === "string" ? (LOOM_URL.exec(url.trim())?.[1] ?? null) : null;
}

/** Loom video embed. Stores the share URL and only ever renders a loom.com iframe. */
export const Loom = Node.create({
  name: "loom",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
        parseHTML: (el) => el.querySelector("iframe")?.getAttribute("src") ?? null,
        rendered: false,
      },
      title: {
        default: "Loom video",
        parseHTML: (el) => el.querySelector("iframe")?.getAttribute("title") ?? "Loom video",
        rendered: false,
      },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-loom-video]" }];
  },

  renderHTML({ node, HTMLAttributes }) {
    const attrs = mergeAttributes(HTMLAttributes, { "data-loom-video": "" });
    const id = loomId(node.attrs.src);
    if (!id) return ["div", attrs];
    return [
      "div",
      attrs,
      [
        "iframe",
        {
          src: `https://www.loom.com/embed/${id}`,
          title: node.attrs.title,
          loading: "lazy",
          allowfullscreen: "true",
        },
      ],
    ];
  },
});
