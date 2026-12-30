import { renderToReactElement } from "@tiptap/static-renderer/pm/react";
import type { JSONContent } from "@tiptap/react";
import { extensions } from "@/lib/extensions";
import "./body.css";
export function Body({ body }: { body: unknown }) {
  return (
    <div className="prose">
      {renderToReactElement({ extensions, content: body as JSONContent })}
    </div>
  );
}
