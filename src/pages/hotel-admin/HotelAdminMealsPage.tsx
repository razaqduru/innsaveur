import { getApiErrorMessage } from "@/lib/api-error";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { hotelService } from "@/services/hotels/hotel.service";
import { mealService, type MealWriteData } from "@/services/meals/meal.service";
import { categoryService } from "@/services/categories/category.service";
import type { Meal, MealAvailability, MealCategory } from "@/types/meal";
import { formatCurrency } from "@/utils/formatCurrency";

type FormState = {
  name: string;
  categoryId: string;
  description: string;
  price: string;
  discountedPrice: string;
  availability: MealAvailability;
  imageUrl: string;
};

const EMPTY_FORM: FormState = {
  name: "",
  categoryId: "",
  description: "",
  price: "",
  discountedPrice: "",
  availability: "available",
  imageUrl: "",
};


function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function HotelAdminMealsPage() {
  const [hotelId, setHotelId] = useState("");
  const [hotelName, setHotelName] = useState("");
  const [meals, setMeals] = useState<Meal[]>([]);
  const [categories, setCategories] = useState<MealCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const hotel = await hotelService.getMyManagedHotel();
      setHotelId(hotel.id);
      setHotelName(hotel.name);

      const [mealResults, categoryResults] = await Promise.all([
        mealService.getMealsByHotel(hotel.id, true),
        categoryService.getCategoriesByHotel(hotel.id, true),
      ]);

      setMeals(mealResults);
      setCategories(categoryResults);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load your hotel's meals."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const filteredMeals = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return meals;
    return meals.filter((meal) => {
      const category = categories.find((item) => item.id === meal.categoryId);
      return (
        meal.name.toLowerCase().includes(term) ||
        (category?.name ?? "").toLowerCase().includes(term)
      );
    });
  }, [meals, categories, search]);

  function openCreate() {
    setEditingMeal(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id ?? "",
    });
    setImageFile(null);
    setError("");
    setDialogOpen(true);
  }

  function openEdit(meal: Meal) {
    setEditingMeal(meal);
    setForm({
      name: meal.name,
      categoryId: meal.categoryId,
      description: meal.description ?? "",
      price: String(meal.price),
      discountedPrice:
        meal.discountedPrice == null ? "" : String(meal.discountedPrice),
      availability: meal.availability,
      imageUrl: meal.imageUrl ?? "",
    });
    setImageFile(null);
    setError("");
    setDialogOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hotelId) return;

    const price = Number(form.price);
    const discountedPrice =
      form.discountedPrice.trim() === ""
        ? null
        : Number(form.discountedPrice);

    if (!form.name.trim() || !form.categoryId || !Number.isFinite(price) || price <= 0) {
      setError("Enter a meal name, category, and valid price.");
      return;
    }
    if (
      discountedPrice !== null &&
      (!Number.isFinite(discountedPrice) ||
        discountedPrice <= 0 ||
        discountedPrice >= price)
    ) {
      setError("Discounted price must be greater than zero and lower than the regular price.");
      return;
    }
    if (imageFile) {
      const validType = ["image/jpeg", "image/png", "image/webp"].includes(
        imageFile.type,
      );
      if (!validType || imageFile.size > 5 * 1024 * 1024) {
        setError("Choose a JPEG, PNG, or WebP image up to 5 MB.");
        return;
      }
    }

    const payload: MealWriteData = {
      category_id: form.categoryId,
      name: form.name.trim(),
      slug: slugify(form.name),
      description: form.description.trim() || null,
      image_url: form.imageUrl.trim() || null,
      price,
      discounted_price: discountedPrice,
      currency: "TZS",
      availability: form.availability,
      dietary_tags: editingMeal?.dietaryTags ?? [],
      allergens: editingMeal?.allergens ?? [],
      preparation_time_minutes: editingMeal?.preparationTimeMinutes ?? null,
      is_featured: editingMeal?.isFeatured ?? false,
    };

    setSaving(true);
    setError("");

    try {
      const saved = editingMeal
        ? await mealService.updateMeal(hotelId, editingMeal.id, payload)
        : await mealService.createMeal(hotelId, payload);

      if (imageFile) {
        await mealService.uploadMealImage(hotelId, saved.id, imageFile);
      }

      setDialogOpen(false);
      setImageFile(null);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not save the meal."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(meal: Meal) {
    if (!hotelId || !window.confirm(`Delete "${meal.name}"?`)) return;
    setError("");
    try {
      await mealService.deleteMeal(hotelId, meal.id);
      setMeals((current) => current.filter((item) => item.id !== meal.id));
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not delete the meal."));
    }
  }

  async function toggleAvailability(meal: Meal) {
    if (!hotelId) return;
    const availability: MealAvailability =
      meal.availability === "available" ? "unavailable" : "available";
    setError("");
    try {
      const updated = await mealService.updateMeal(hotelId, meal.id, {
        availability,
      });
      setMeals((current) =>
        current.map((item) => (item.id === meal.id ? updated : item)),
      );
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not update meal availability."));
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#292522]">Meals</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage meals for {hotelName || "your hotel"}.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={!hotelId || categories.length === 0}
          className="rounded-xl bg-[#E97824] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D96516] disabled:opacity-50"
        >
          Add meal
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-white p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-orange-100 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange-100 p-4">
          <div>
            <h2 className="font-semibold text-[#292522]">Your menu</h2>
            <p className="text-xs text-slate-500">{meals.length} meals</p>
          </div>
          <div className="flex gap-2">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search meals..."
              className="w-48 rounded-lg border border-orange-100 px-3 py-2 text-sm outline-none focus:border-orange-400"
            />
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="rounded-lg border border-orange-200 px-3 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-50 disabled:opacity-50"
            >
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-slate-500">Loading meals...</p>
        ) : categories.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-slate-500">
            Create a category before adding meals.
          </div>
        ) : filteredMeals.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            No meals found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-orange-50/70 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Meal</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Availability</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMeals.map((meal) => (
                  <tr key={meal.id} className="border-t border-orange-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {meal.imageUrl ? (
                          <img
                            src={meal.imageUrl}
                            alt=""
                            className="size-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="size-12 rounded-lg bg-orange-50" />
                        )}
                        <div>
                          <p className="font-semibold text-[#292522]">{meal.name}</p>
                          <p className="max-w-xs truncate text-xs text-slate-500">
                            {meal.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {categories.find((item) => item.id === meal.categoryId)?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {formatCurrency(meal.discountedPrice ?? meal.price)}
                      {meal.discountedPrice != null && (
                        <span className="ml-2 text-xs text-slate-400 line-through">
                          {formatCurrency(meal.price)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void toggleAvailability(meal)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          meal.availability === "available"
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {meal.availability.replaceAll("_", " ")}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(meal)}
                          className="rounded-lg border border-orange-200 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(meal)}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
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
            className="my-6 w-full max-w-xl space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#292522]">
                {editingMeal ? "Edit meal" : "Add meal"}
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
              <span className="font-medium">Meal name</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-orange-100 px-3 py-2"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Category</span>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full rounded-lg border border-orange-100 px-3 py-2"
              >
                <option value="">Select category</option>
                {categories
                  .filter(
                    (category) =>
                      category.isActive !== false ||
                      category.id === form.categoryId,
                  )
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}{category.isActive === false ? " (Inactive)" : ""}
                    </option>
                  ))}
              </select>
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Price (TZS)</span>
                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-lg border border-orange-100 px-3 py-2"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Discounted price (optional)</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.discountedPrice}
                  onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
                  className="w-full rounded-lg border border-orange-100 px-3 py-2"
                />
              </label>
            </div>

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
              <span className="font-medium">Availability</span>
              <select
                value={form.availability}
                onChange={(e) =>
                  setForm({ ...form, availability: e.target.value as MealAvailability })
                }
                className="w-full rounded-lg border border-orange-100 px-3 py-2"
              >
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
                <option value="sold_out">Sold out</option>
              </select>
            </label>

            <div className="space-y-2">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Upload meal photo (JPEG, PNG, WebP; max 5 MB)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-sm"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Or use image URL</span>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-orange-100 px-3 py-2"
                />
              </label>
              {(imagePreview || form.imageUrl) && (
                <img
                  src={imagePreview || form.imageUrl}
                  alt="Meal preview"
                  className="h-32 w-40 rounded-lg object-cover"
                />
              )}
            </div>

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
                {saving ? "Saving..." : editingMeal ? "Save changes" : "Create meal"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
