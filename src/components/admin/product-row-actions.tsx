import { Archive, Eye, EyeOff, RotateCcw } from "lucide-react";
import { setProductStatusAction } from "@/lib/actions/admin-products";

export function ProductStatusControl({ id, status, notifyProductUpdates = true }: { id: string; status: string; notifyProductUpdates?: boolean }) {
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
    <div className="flex flex-wrap items-center gap-1">
      <form action={setProductStatusAction} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value="published" />
        <label className="flex items-center gap-1 text-[10px] text-faint"><input type="checkbox" name="notifyProductUpdates" value="yes" defaultChecked={notifyProductUpdates} className="h-3.5 w-3.5 accent-[#FF7900]" /> Notify</label>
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
