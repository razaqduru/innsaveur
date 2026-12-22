import { getApiErrorMessage } from "@/lib/api-error";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { hotelService } from "@/services/hotels/hotel.service";
import { categoryService, type CategoryWriteData } from "@/services/categories/category.service";
import { mealService } from "@/services/meals/meal.service";
import type { Meal, MealCategory } from "@/types/meal";

type CategoryForm = {
  name: string;
  description: string;
  imageUrl: string;
};

const EMPTY_FORM: CategoryForm = {
  name: "",
  description: "",
  imageUrl: "",
};

type CategoryRow = MealCategory & { mealCount: number };


export function HotelAdminCategoriesPage() {
  const [hotelId, setHotelId] = useState("");
  const [hotelName, setHotelName] = useState("");
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MealCategory | null>(null);
  const [form, setForm] = useState<CategoryForm>(EMPTY_FORM);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const hotel = await hotelService.getMyManagedHotel();
      setHotelId(hotel.id);
      setHotelName(hotel.name);

      const [categoryResults, mealResults] = await Promise.all([
        categoryService.getCategoriesByHotel(hotel.id, true),
        mealService.getMealsByHotel(hotel.id, true),
      ]);

      setCategories(
        categoryResults.map((category) => ({
          ...category,
          mealCount: mealResults.filter(
            (meal: Meal) => meal.categoryId === category.id,
          ).length,
        })),
      );
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load your hotel's categories."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function openCreate() {
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setError("");
    setDialogOpen(true);
  }

  function openEdit(category: MealCategory) {
    setEditingCategory(category);
    setForm({
      name: category.name,
      description: category.description ?? "",
      imageUrl: category.imageUrl ?? "",
    });
    setError("");
    setDialogOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hotelId || !form.name.trim()) return;

    const duplicate = categories.some(
      (category) =>
        category.name.trim().toLowerCase() === form.name.trim().toLowerCase() &&
        category.id !== editingCategory?.id,
    );
    if (duplicate) {
      setError("A category with this name already exists.");
      return;
    }

    const payload: CategoryWriteData = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      image_url: form.imageUrl.trim() || null,
    };

    setSaving(true);
    setError("");

    try {
      if (editingCategory) {
        await categoryService.updateCategory(hotelId, editingCategory.id, payload);
      } else {
        await categoryService.createCategory(hotelId, payload);
      }
      setDialogOpen(false);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not save the category."));
    } finally {
      setSaving(false);
    }
  }

  async function toggleCategoryStatus(category: CategoryRow) {
    if (!hotelId) return;
    setError("");
    try {
      await categoryService.updateCategory(hotelId, category.id, {
        is_active: !(category.isActive ?? true),
      });
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not update category status."));
    }
  }

  async function handleDelete(category: CategoryRow) {
    if (!hotelId) return;
    if (category.mealCount > 0) {
      setError("Move or delete this category's meals before deleting the category.");
      return;
    }
    if (!window.confirm(`Delete "${category.name}"?`)) return;

    setError("");
    try {
      await categoryService.deleteCategory(hotelId, category.id);
      setCategories((current) => current.filter((item) => item.id !== category.id));
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not delete the category."));
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#292522]">Categories</h1>
          <p className="mt-1 text-sm text-slate-500">
            Organise the menu for {hotelName || "your hotel"}.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={!hotelId}
          className="rounded-xl bg-[#E97824] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D96516] disabled:opacity-50"
        >
          Add category
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-white p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-orange-100 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-orange-100 p-4">
          <div>
            <h2 className="font-semibold text-[#292522]">Menu categories</h2>
            <p className="text-xs text-slate-500">{categories.length} categories</p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="rounded-lg border border-orange-200 px-3 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-50 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-slate-500">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            No categories yet. Add your first menu category.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-orange-50/70 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                  <th className="px-4 py-3 font-medium">Meals</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} className="border-t border-orange-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {category.imageUrl ? (
                          <img src={category.imageUrl} alt="" className="size-11 rounded-lg object-cover" />
                        ) : (
                          <div className="size-11 rounded-lg bg-orange-50" />
                        )}
                        <span className="font-semibold text-[#292522]">{category.name}</span>
                      </div>
                    </td>
                    <td className="max-w-sm px-4 py-3 text-slate-500">
                      {category.description || "—"}
                    </td>
                    <td className="px-4 py-3">{category.mealCount}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        category.isActive === false
                          ? "bg-slate-100 text-slate-600"
                          : "bg-orange-50 text-orange-700"
                      }`}>
                        {category.isActive === false ? "Inactive" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => void toggleCategoryStatus(category)}
                          className="rounded-lg border border-orange-200 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-50"
                        >
                          {category.isActive === false ? "Activate" : "Deactivate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          className="rounded-lg border border-orange-200 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(category)}
                          disabled={category.mealCount > 0}
                          title={category.mealCount > 0 ? "This category still has meals" : "Delete category"}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {dialogOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <form
            onSubmit={handleSave}
            className="my-6 w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#292522]">
                {editingCategory ? "Edit category" : "Add category"}
              </h2>
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="text-sm text-slate-500"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-slate-500">{hotelName}</p>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Category name</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-orange-100 px-3 py-2"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Description</span>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-orange-100 px-3 py-2"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Image URL (optional)</span>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-lg border border-orange-100 px-3 py-2"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="rounded-lg border border-orange-100 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#E97824] px-4 py-2 text-sm font-semibold text-white hover:bg-[#D96516] disabled:opacity-50"
              >
                {saving ? "Saving..." : editingCategory ? "Save changes" : "Create category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
