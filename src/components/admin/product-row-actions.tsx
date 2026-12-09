import { Archive, Eye, EyeOff, RotateCcw } from "lucide-react";
import { setProductStatusAction } from "@/lib/actions/admin-products";

export function ProductStatusControl({ id, status }: { id: string; status: string }) {
  if (status === "published") {
    return (
      <form action={setProductStatusAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value="draft" />
        <button type="submit" className="btn btn-ghost btn-sm" title="Unpublish">
          <EyeOff size={12} /> Unpublish
        </button>
      </form>
    );
  }
  if (status === "archived") {
    return (
      <form action={setProductStatusAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value="draft" />
        <button type="submit" className="btn btn-ghost btn-sm" title="Restore to draft">
          <RotateCcw size={12} /> Restore
        </button>
      </form>
    );
  }
  return (
    <div className="flex gap-1">
      <form action={setProductStatusAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value="published" />
        <button type="submit" className="btn btn-primary btn-sm" title="Publish">
          <Eye size={12} /> Publish
        </button>
      </form>
      <form action={setProductStatusAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value="archived" />
        <button type="submit" className="btn btn-ghost btn-sm" title="Archive">
          <Archive size={12} />
        </button>
      </form>
    </div>
  );
}
