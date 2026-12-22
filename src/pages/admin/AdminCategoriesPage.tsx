import { useCallback, useEffect, useMemo, useState } from "react";
import { Image as ImageIcon, Pencil, Plus, Search, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { hotelService, type AdminHotel } from "@/services/hotels/hotel.service";
import { categoryService, type CategoryWriteData } from "@/services/categories/category.service";
import { mealService } from "@/services/meals/meal.service";
import type { MealCategory } from "@/types/meal";

interface CategoryRow extends MealCategory {
  hotelId: string;
  hotelName: string;
  mealCount: number;
}

interface CategoryForm {
  hotelId: string;
  name: string;
  description: string;
  imageUrl: string;
}

const EMPTY_FORM: CategoryForm = {
  hotelId: "",
  name: "",
  description: "",
  imageUrl: "",
};

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as {
      response?: { data?: { detail?: string } };
    }).response;
    if (response?.data?.detail) return response.data.detail;
  }
  return fallback;
}

export function AdminCategoriesPage() {
  const [hotels, setHotels] = useState<AdminHotel[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [search, setSearch] = useState("");
  const [hotelFilter, setHotelFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRow | null>(null);
  const [form, setForm] = useState<CategoryForm>(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const allHotels = (await hotelService.getAdminHotels()).filter(
        (hotel) => hotel.status === "approved",
      );

      const results = await Promise.all(
        allHotels.map(async (hotel) => {
          const [hotelCategories, hotelMeals] = await Promise.all([
            categoryService.getCategoriesByHotel(hotel.id, true),
            mealService.getMealsByHotel(hotel.id),
          ]);

          return { hotel, hotelCategories, hotelMeals };
        }),
      );

      setHotels(allHotels);
      setCategories(
        results.flatMap(({ hotel, hotelCategories, hotelMeals }) =>
          hotelCategories.map((category) => ({
            ...category,
            hotelId: hotel.id,
            hotelName: hotel.name,
            mealCount: hotelMeals.filter(
              (meal) => meal.categoryId === category.id,
            ).length,
          })),
        ),
      );
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Could not load categories from the server."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredCategories = useMemo(
    () =>
      categories.filter((category) => {
        const matchesSearch =
          `${category.name} ${category.description ?? ""} ${category.hotelName}`
            .toLowerCase()
            .includes(search.toLowerCase());

        return (
          matchesSearch &&
          (hotelFilter === "all" || category.hotelId === hotelFilter)
        );
      }),
    [categories, search, hotelFilter],
  );

  function updateForm<K extends keyof CategoryForm>(
    key: K,
    value: CategoryForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function openCreateDialog() {
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setDialogOpen(true);
  }

  function openEditDialog(category: CategoryRow) {
    setEditingCategory(category);
    setForm({
      hotelId: category.hotelId,
      name: category.name,
      description: category.description ?? "",
      imageUrl: category.imageUrl ?? "",
    });
    setFormError("");
    setDialogOpen(true);
  }

  async function handleSave() {
    const name = form.name.trim();

    if (!form.hotelId || !name) {
      setFormError("Select a hotel and enter a category name.");
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.hotelId === form.hotelId &&
        category.name.toLowerCase() === name.toLowerCase() &&
        category.id !== editingCategory?.id,
    );

    if (duplicate) {
      setFormError("A category with this name already exists for this hotel.");
      return;
    }

    const payload: CategoryWriteData = {
      name,
      description: form.description.trim() || null,
      image_url: form.imageUrl.trim() || null,
    };

    setSaving(true);
    setFormError("");

    try {
      if (editingCategory) {
        await categoryService.updateCategory(
          form.hotelId,
          editingCategory.id,
          payload,
        );
      } else {
        await categoryService.createCategory(form.hotelId, payload);
      }

      setDialogOpen(false);
      setEditingCategory(null);
      await loadData();
    } catch (error) {
      setFormError(
        getErrorMessage(error, "Could not save this category. Check your permissions."),
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: CategoryRow) {
    if (category.mealCount > 0) {
      window.alert(
        `Cannot delete "${category.name}" because ${category.mealCount} meal(s) still use it. Reassign those meals first.`,
      );
      return;
    }

    if (
      !window.confirm(
        `Delete "${category.name}" from ${category.hotelName}? This action cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      await categoryService.deleteCategory(category.hotelId, category.id);
      await loadData();
    } catch (error) {
      window.alert(
        getErrorMessage(
          error,
          "Could not delete this category. It may still contain meals.",
        ),
      );
      await loadData();
    }
  }

  const categoriesInUse = categories.filter(
    (category) => category.mealCount > 0,
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meal Categories</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage meal categories for each registered hotel.
          </p>
        </div>
        <Button onClick={openCreateDialog} disabled={hotels.length === 0}>
          <Plus className="mr-2 size-4" />
          Add category
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-muted-foreground">Total categories</p>
          <p className="mt-1 text-2xl font-bold">{categories.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-muted-foreground">Categories in use</p>
          <p className="mt-1 text-2xl font-bold text-green-600">
            {categoriesInUse}
          </p>
        </div>
      </div>

      {pageError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {pageError}
          <button
            className="ml-2 font-semibold underline"
            onClick={() => void loadData()}
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search categories or hotels..."
            className="pl-9"
          />
        </div>
        <select
          value={hotelFilter}
          onChange={(event) => setHotelFilter(event.target.value)}
          className="h-9 rounded-lg border bg-white px-3 text-sm"
        >
          <option value="all">All hotels</option>
          {hotels.map((hotel) => (
            <option key={hotel.id} value={hotel.id}>{hotel.name}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Hotel</th>
                <th className="px-5 py-4">Description</th>
                <th className="px-5 py-4">Meals</th>
                <th className="px-5 py-4">Image</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredCategories.map((category) => (
                <tr key={`${category.hotelId}-${category.id}`}>
                  <td className="px-5 py-4 font-semibold text-slate-800">
                    {category.name}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    {category.hotelName}
                  </td>
                  <td className="max-w-xs px-5 py-4 text-muted-foreground">
                    {category.description || "—"}
                  </td>
                  <td className="px-5 py-4">{category.mealCount}</td>
                  <td className="px-5 py-4">
                    {category.imageUrl ? (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        className="size-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex size-12 items-center justify-center rounded-lg bg-slate-100">
                        <ImageIcon className="size-5 text-slate-400" />
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Edit ${category.name}`}
                        onClick={() => openEditDialog(category)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        aria-label={`Delete ${category.name}`}
                        onClick={() => void handleDelete(category)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filteredCategories.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                    No categories found.
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                    Loading categories from server...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit category" : "Add a new category"}
            </DialogTitle>
            <DialogDescription>
              Categories are saved directly to the selected hotel's account.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Hotel</label>
              <select
                value={form.hotelId}
                disabled={Boolean(editingCategory)}
                onChange={(event) => updateForm("hotelId", event.target.value)}
                className="h-9 rounded-lg border bg-white px-3 text-sm"
              >
                <option value="">Select hotel</option>
                {hotels.map((hotel) => (
                  <option key={hotel.id} value={hotel.id}>{hotel.name}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Category name</label>
              <Input
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                placeholder="e.g. Traditional Food"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Description</label>
              <textarea
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                rows={3}
                placeholder="Describe this category..."
                className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Category image URL</label>
              <Input
                value={form.imageUrl}
                onChange={(event) => updateForm("imageUrl", event.target.value)}
                placeholder="https://example.com/category.jpg"
              />
              <p className="text-xs text-muted-foreground">
                Category image upload is not yet supported by the backend. Use an image URL.
              </p>
              {form.imageUrl && (
                <img
                  src={form.imageUrl}
                  alt="Category preview"
                  className="h-40 w-full rounded-lg object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>

            {formError && (
              <p className="text-sm font-medium text-red-600">{formError}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={() => void handleSave()} disabled={saving}>
              {saving ? "Saving..." : editingCategory ? "Save changes" : "Create category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
