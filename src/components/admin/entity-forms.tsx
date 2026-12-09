"use client";

import { useActionState, useState } from "react";
import { Loader2, Pencil, Plus, Save, X } from "lucide-react";
import { initialState } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";
import { saveCategoryAction, saveFaqAction } from "@/lib/actions/admin-products";
import type { Category, Faq } from "@/lib/types";

type Action = (state: FormState | undefined, formData: FormData) => Promise<FormState>;

function Notice({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p
      role="status"
      className={`mb-3 rounded-lg border px-3 py-2 text-[12px] ${
        state.ok ? "border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] text-emerald-200" : "border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] text-red-200"
      }`}
    >
      {state.message}
    </p>
  );
}

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [editing, setEditing] = useState<Category | "new" | null>(null);

  return (
    <div className="space-y-3">
      {!editing && (
        <button type="button" onClick={() => setEditing("new")} className="btn btn-primary btn-sm">
          <Plus size={13} /> Add category
        </button>
      )}
      {editing && (
        <CategoryForm
          key={editing === "new" ? "new" : editing.id}
          category={editing === "new" ? null : editing}
          onDone={() => setEditing(null)}
        />
      )}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Slug</th>
              <th>Trending</th>
              <th>Active</th>
              <th>Order</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>
                  <p className="font-semibold text-white">{category.name_en}</p>
                  <p className="text-[11px] text-faint">{category.name_fil}</p>
                </td>
                <td className="font-mono text-[11.5px] text-muted">{category.slug}</td>
                <td>{category.is_trending ? <span className="badge badge-purple">Trending</span> : <span className="text-[11px] text-faint">—</span>}</td>
                <td>{category.is_active ? <span className="badge badge-success">Active</span> : <span className="badge badge-neutral">Hidden</span>}</td>
                <td className="text-[11.5px] text-muted">{category.sort_order}</td>
                <td className="text-right">
                  <button type="button" onClick={() => setEditing(category)} className="btn btn-ghost btn-sm">
                    <Pencil size={12} /> Edit
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[12px] text-muted">No categories yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CategoryForm({ category, onDone }: { category: Category | null; onDone: () => void }) {
  const [state, formAction, pending] = useActionState(saveCategoryAction as Action, initialState);
  return (
    <form action={formAction} className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[13.5px] text-white">{category ? "Edit category" : "New category"}</h2>
        <button type="button" onClick={onDone} className="rounded p-1 text-faint hover:text-white" aria-label="Close">
          <X size={15} />
        </button>
      </div>
      <Notice state={state} />
      {category && <input type="hidden" name="id" value={category.id} />}
      <div className="grid-stack gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="nameEn">Name (English) *</label>
          <input id="nameEn" name="nameEn" required defaultValue={category?.name_en ?? ""} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="nameFil">Name (Filipino)</label>
          <input id="nameFil" name="nameFil" defaultValue={category?.name_fil ?? ""} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="slug">Slug *</label>
          <input id="slug" name="slug" required defaultValue={category?.slug ?? ""} className="field font-mono" />
        </div>
        <div>
          <label className="label" htmlFor="sortOrder">Sort order</label>
          <input id="sortOrder" name="sortOrder" type="number" min={0} max={9999} defaultValue={category?.sort_order ?? 100} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="descriptionEn">Description (English)</label>
          <input id="descriptionEn" name="descriptionEn" defaultValue={category?.description_en ?? ""} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="descriptionFil">Description (Filipino)</label>
          <input id="descriptionFil" name="descriptionFil" defaultValue={category?.description_fil ?? ""} className="field" />
        </div>
        <label className="flex items-center gap-2 text-[12px] text-muted">
          <input type="checkbox" name="isTrending" value="true" defaultChecked={category?.is_trending ?? true} className="h-4 w-4 accent-[#7028E8]" /> Show as trending niche
        </label>
        <label className="flex items-center gap-2 text-[12px] text-muted">
          <input type="checkbox" name="isActive" value="true" defaultChecked={category?.is_active ?? true} className="h-4 w-4 accent-[#7028E8]" /> Active
        </label>
      </div>
      <div className="mt-3 flex gap-2">
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save category
        </button>
        <button type="button" onClick={onDone} className="btn btn-ghost btn-sm">
          Done
        </button>
      </div>
    </form>
  );
}

export function FaqManager({ faqs }: { faqs: Faq[] }) {
  const [editing, setEditing] = useState<Faq | "new" | null>(null);
  return (
    <div className="space-y-3">
      {!editing && (
        <button type="button" onClick={() => setEditing("new")} className="btn btn-primary btn-sm">
          <Plus size={13} /> Add FAQ
        </button>
      )}
      {editing && <FaqForm faq={editing === "new" ? null : editing} onDone={() => setEditing(null)} />}
      <div className="space-y-2">
        {faqs.map((faq) => (
          <div key={faq.id} className="card flex flex-wrap items-start justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="badge badge-neutral">{faq.category_en}</span>
                {!faq.is_published && <span className="badge badge-warn">Hidden</span>}
                <span className="text-[10.5px] text-faint">#{faq.sort_order}</span>
              </div>
              <p className="mt-1.5 text-[13px] font-semibold text-white">{faq.question_en}</p>
              <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted">{faq.answer_en}</p>
              {faq.question_fil && <p className="mt-1 text-[11px] italic text-faint">FIL: {faq.question_fil}</p>}
            </div>
            <button type="button" onClick={() => setEditing(faq)} className="btn btn-secondary btn-sm">
              <Pencil size={12} /> Edit
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqForm({ faq, onDone }: { faq: Faq | null; onDone: () => void }) {
  const [state, formAction, pending] = useActionState(saveFaqAction as Action, initialState);
  return (
    <form action={formAction} className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[13.5px] text-white">{faq ? "Edit FAQ" : "New FAQ"}</h2>
        <button type="button" onClick={onDone} className="rounded p-1 text-faint hover:text-white" aria-label="Close">
          <X size={15} />
        </button>
      </div>
      <Notice state={state} />
      {faq && <input type="hidden" name="id" value={faq.id} />}
      <div className="grid-stack gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="categoryEn">Category (English) *</label>
          <input id="categoryEn" name="categoryEn" required defaultValue={faq?.category_en ?? "General"} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="categoryFil">Category (Filipino)</label>
          <input id="categoryFil" name="categoryFil" defaultValue={faq?.category_fil ?? "Pangkalahatan"} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="questionEn">Question (English) *</label>
          <input id="questionEn" name="questionEn" required defaultValue={faq?.question_en ?? ""} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="answerEn">Answer (English) *</label>
          <textarea id="answerEn" name="answerEn" required defaultValue={faq?.answer_en ?? ""} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="questionFil">Question (Filipino)</label>
          <input id="questionFil" name="questionFil" defaultValue={faq?.question_fil ?? ""} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="answerFil">Answer (Filipino)</label>
          <textarea id="answerFil" name="answerFil" defaultValue={faq?.answer_fil ?? ""} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="sortOrder">Sort order</label>
          <input id="sortOrder" name="sortOrder" type="number" min={0} max={9999} defaultValue={faq?.sort_order ?? 100} className="field" />
        </div>
        <label className="flex items-end gap-2 pb-2.5 text-[12px] text-muted">
          <input type="checkbox" name="isPublished" value="true" defaultChecked={faq?.is_published ?? true} className="h-4 w-4 accent-[#7028E8]" /> Published
        </label>
      </div>
      <div className="mt-3 flex gap-2">
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save FAQ
        </button>
        <button type="button" onClick={onDone} className="btn btn-ghost btn-sm">
          Done
        </button>
      </div>
    </form>
  );
}
