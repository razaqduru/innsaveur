import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";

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
import { mealService, type MealWriteData } from "@/services/meals/meal.service";
import { categoryService } from "@/services/categories/category.service";
import type { Meal, MealAvailability, MealCategory, MealSummary } from "@/types/meal";
import { formatCurrency } from "@/utils/formatCurrency";

interface MealForm {
  hotelId: string;
  name: string;
  categoryId: string;
  description: string;
  price: string;
  discountedPrice: string;
  availability: MealAvailability;
  imageUrl: string;
}

const EMPTY_FORM: MealForm = {
  hotelId: "",
  name: "",
  categoryId: "",
  description: "",
  price: "",
  discountedPrice: "",
  availability: "available",
  imageUrl: "",
};

interface MealRow extends MealSummary {
  slug: string;
}

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getErrorMessage(error: unknown, fallback: string) {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (error as {
      response?: { data?: { detail?: string } };
    }).response;
    if (response?.data?.detail) return response.data.detail;
  }
  return fallback;
}

export function AdminMealsPage() {
  const [hotels, setHotels] = useState<AdminHotel[]>([]);
  const [meals, setMeals] = useState<MealRow[]>([]);
  const [categories, setCategories] = useState<
    (MealCategory & { hotelId: string; hotelName: string })[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [search, setSearch] = useState("");
  const [hotelFilter, setHotelFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingMeal, setEditingMeal] = useState<MealRow | null>(null);
  const [form, setForm] = useState<MealForm>(EMPTY_FORM);
  const [formCategories, setFormCategories] = useState<MealCategory[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState("");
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
          const [hotelMeals, hotelCategories] = await Promise.all([
            mealService.getMealsByHotel(hotel.id),
            categoryService.getCategoriesByHotel(hotel.id, true),
          ]);

          return {
            hotel,
            meals: hotelMeals,
            categories: hotelCategories,
          };
        }),
      );

      setHotels(allHotels);
      setMeals(
        results.flatMap(({ hotel, meals: hotelMeals }) =>
          hotelMeals.map((meal) => ({
            id: meal.id,
            hotelId: hotel.id,
            hotelName: hotel.name,
            categoryId: meal.categoryId,
            name: meal.name,
            slug: meal.slug,
            description: meal.description,
            imageUrl: meal.imageUrl,
            price: meal.price,
            discountedPrice: meal.discountedPrice,
            availability: meal.availability,
            dietaryTags: meal.dietaryTags,
            allergens: meal.allergens,
            preparationTimeMinutes: meal.preparationTimeMinutes,
          })),
        ),
      );
      setCategories(
        results.flatMap(({ hotel, categories: hotelCategories }) =>
          hotelCategories.map((category) => ({
            ...category,
            hotelId: hotel.id,
            hotelName: hotel.name,
          })),
        ),
      );
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Could not load hotels and meals from the server."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!selectedFile) {
      setFilePreview("");
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const filteredMeals = useMemo(
    () =>
      meals.filter((meal) => {
        const matchesSearch =
          meal.name.toLowerCase().includes(search.toLowerCase()) ||
          meal.hotelName.toLowerCase().includes(search.toLowerCase());

        return (
          matchesSearch &&
          (hotelFilter === "all" || meal.hotelId === hotelFilter) &&
          (categoryFilter === "all" || meal.categoryId === categoryFilter) &&
          (availabilityFilter === "all" ||
            meal.availability === availabilityFilter)
        );
      }),
    [meals, search, hotelFilter, categoryFilter, availabilityFilter],
  );

  function updateForm<K extends keyof MealForm>(key: K, value: MealForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function loadFormCategories(hotelId: string) {
    if (!hotelId) {
      setFormCategories([]);
      return;
    }

    try {
      const result = await categoryService.getCategoriesByHotel(hotelId);
      setFormCategories(result);
      setForm((current) => ({
        ...current,
        categoryId: result.some(
          (category) => category.id === current.categoryId
        )
          ? current.categoryId
          : "",
      }));
    } catch (error) {
      setFormCategories([]);
      setFormError(getErrorMessage(error, "Could not load this hotel's categories."));
    }
  }

  function openCreateDialog() {
    setEditingMeal(null);
    setForm(EMPTY_FORM);
    setFormCategories([]);
    setSelectedFile(null);
    setFormError("");
    setDialogOpen(true);
  }

  function openEditDialog(meal: MealRow) {
    setEditingMeal(meal);
    setForm({
      hotelId: meal.hotelId,
      name: meal.name,
      categoryId: meal.categoryId,
      description: meal.description ?? "",
      price: String(meal.price),
      discountedPrice:
        meal.discountedPrice == null ? "" : String(meal.discountedPrice),
      availability: meal.availability,
      imageUrl: meal.imageUrl,
    });
    setSelectedFile(null);
    setFormError("");
    setDialogOpen(true);
    void categoryService
      .getCategoriesByHotel(meal.hotelId)
      .then(setFormCategories)
      .catch((error) =>
        setFormError(getErrorMessage(error, "Could not load categories.")),
      );
  }

  async function handleSave() {
    const price = Number(form.price);
    const discount = form.discountedPrice.trim()
      ? Number(form.discountedPrice)
      : null;

    if (
      !form.hotelId ||
      !form.name.trim() ||
      !form.categoryId ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      setFormError("Select a hotel and category, then enter a meal name and valid price.");
      return;
    }

    if (
      discount !== null &&
      (!Number.isFinite(discount) || discount <= 0 || discount >= price)
    ) {
      setFormError("Discounted price must be greater than zero and lower than the original price.");
      return;
    }

    if (selectedFile) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
        setFormError("Only JPEG, PNG and WebP images are supported.");
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        setFormError("Image size must not exceed 5 MB.");
        return;
      }
    }

    const payload: MealWriteData = {
      category_id: form.categoryId,
      name: form.name.trim(),
      slug: makeSlug(form.name),
      description: form.description.trim() || null,
      image_url: selectedFile ? null : form.imageUrl.trim() || null,
      price,
      discounted_price: discount,
      currency: "TZS",
      availability: form.availability,
      dietary_tags: editingMeal?.dietaryTags ?? [],
      allergens: editingMeal?.allergens ?? [],
      preparation_time_minutes: editingMeal?.preparationTimeMinutes ?? null,
      is_featured: false,
    };

    setSaving(true);
    setFormError("");

    try {
      let savedMeal: Meal;

      if (editingMeal) {
        savedMeal = await mealService.updateMeal(
          form.hotelId,
          editingMeal.id,
          payload,
        );
      } else {
        savedMeal = await mealService.createMeal(form.hotelId, payload);
      }

      if (selectedFile) {
        savedMeal = await mealService.uploadMealImage(
          form.hotelId,
          savedMeal.id,
          selectedFile,
        );
      }

      setDialogOpen(false);
      setEditingMeal(null);
      setSelectedFile(null);
      await loadData();
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          "Could not save the meal. Check your connection and permissions.",
        ),
      );
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(meal: MealRow) {
    if (!window.confirm(`Delete "${meal.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await mealService.deleteMeal(meal.hotelId, meal.id);
      await loadData();
    } catch (error) {
      window.alert(getErrorMessage(error, "Could not delete this meal."));
    }
  }

  async function handleAvailabilityToggle(meal: MealRow) {
    const nextAvailability: MealAvailability =
      meal.availability === "available" ? "unavailable" : "available";

    try {
      await mealService.updateMeal(meal.hotelId, meal.id, {
        availability: nextAvailability,
      });
      await loadData();
    } catch (error) {
      window.alert(
        getErrorMessage(error, "Could not update meal availability."),
      );
    }
  }

  const availableCount = meals.filter(
    (meal) => meal.availability === "available",
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meals</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage meals offered by registered hotels.
          </p>
        </div>
        <Button onClick={openCreateDialog} disabled={hotels.length === 0}>
          <Plus className="mr-2 size-4" />
          Add meal
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-muted-foreground">Total meals</p>
          <p className="mt-1 text-2xl font-bold">{meals.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-muted-foreground">Available meals</p>
          <p className="mt-1 text-2xl font-bold text-green-600">{availableCount}</p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-muted-foreground">Unavailable meals</p>
          <p className="mt-1 text-2xl font-bold text-red-600">
            {meals.length - availableCount}
          </p>
        </div>
      </div>

      {pageError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {pageError}
          <button className="ml-2 font-semibold underline" onClick={() => void loadData()}>
            Retry
          </button>
        </div>
      )}

      <div className="space-y-3 rounded-xl border bg-white p-4">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search meals or hotels..."
            className="pl-9"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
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
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="h-9 rounded-lg border bg-white px-3 text-sm"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={`${category.hotelId}-${category.id}`} value={category.id}>
                {category.name} — {category.hotelName}
              </option>
            ))}
          </select>
          <select
            value={availabilityFilter}
            onChange={(event) => setAvailabilityFilter(event.target.value)}
            className="h-9 rounded-lg border bg-white px-3 text-sm"
          >
            <option value="all">All availability</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
            <option value="sold_out">Sold out</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-4">Meal</th>
                <th className="px-5 py-4">Hotel</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Availability</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredMeals.map((meal) => {
                const categoryName =
                  categories.find(
                    (category) =>
                      category.id === meal.categoryId &&
                      category.hotelId === meal.hotelId,
                  )?.name ?? "—";

                return (
                  <tr key={meal.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {meal.imageUrl ? (
                          <img
                            src={meal.imageUrl}
                            alt={meal.name}
                            className="size-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex size-12 items-center justify-center rounded-lg bg-slate-100">
                            <ImageIcon className="size-5 text-slate-400" />
                          </div>
                        )}
                        <span className="min-w-36 font-semibold text-slate-800">
                          {meal.name}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">{meal.hotelName}</td>
                    <td className="px-5 py-4">{categoryName}</td>
                    <td className="whitespace-nowrap px-5 py-4 font-medium">
                      {formatCurrency(meal.discountedPrice ?? meal.price)}
                    </td>
<td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => void handleAvailabilityToggle(meal)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          meal.availability === "available"
                            ? "bg-green-50 text-green-700"
                            : meal.availability === "sold_out"
                              ? "bg-orange-50 text-orange-700"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {meal.availability.replace("_", " ")}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          aria-label={`Edit ${meal.name}`}
                          onClick={() => openEditDialog(meal)}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="icon"
                          aria-label={`Delete ${meal.name}`}
                          onClick={() => void handleDelete(meal)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!loading && filteredMeals.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-muted-foreground">
                    No meals found.
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-muted-foreground">
                    Loading meals from server...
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
            <DialogTitle>{editingMeal ? "Edit meal" : "Add a new meal"}</DialogTitle>
            <DialogDescription>
              Meal details are saved directly to the InnSaveur server.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Meal name</label>
              <Input
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                placeholder="e.g. Grilled Chicken with Rice"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-2">
                <label className="text-sm font-medium">Hotel</label>
                <select
                  value={form.hotelId}
                  disabled={Boolean(editingMeal)}
                  onChange={(event) => {
                    const hotelId = event.target.value;
                    updateForm("hotelId", hotelId);
                    updateForm("categoryId", "");
                    void loadFormCategories(hotelId);
                  }}
                  className="h-9 rounded-lg border bg-white px-3 text-sm"
                >
                  <option value="">Select hotel</option>
                  {hotels.map((hotel) => (
                    <option key={hotel.id} value={hotel.id}>{hotel.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Category</label>
                <select
                  value={form.categoryId}
                  disabled={!form.hotelId || formCategories.length === 0}
                  onChange={(event) => updateForm("categoryId", event.target.value)}
                  className="h-9 rounded-lg border bg-white px-3 text-sm"
                >
                  <option value="">Select category</option>
                  {formCategories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {form.hotelId && formCategories.length === 0 && (
              <p className="text-sm text-amber-700">
                This hotel has no active categories. Create a category first.
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-2">
                <label className="text-sm font-medium">Price (TZS)</label>
                <Input
                  type="number"
                  min="1"
                  value={form.price}
                  onChange={(event) => updateForm("price", event.target.value)}
                  placeholder="18000"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Discounted price (optional)</label>
                <Input
                  type="number"
                  min="1"
                  value={form.discountedPrice}
                  onChange={(event) => updateForm("discountedPrice", event.target.value)}
                  placeholder="15000"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Description</label>
              <textarea
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                rows={3}
                placeholder="Describe this meal..."
                className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Availability</label>
              <select
                value={form.availability}
                onChange={(event) =>
                  updateForm("availability", event.target.value as MealAvailability)
                }
                className="h-9 rounded-lg border bg-white px-3 text-sm"
              >
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
                <option value="sold_out">Sold out</option>
              </select>
            </div>

            <div className="space-y-3 rounded-xl border p-4">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <Upload className="size-4" />
                Upload meal image
              </label>
              <Input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  setSelectedFile(event.target.files?.[0] ?? null);
                  setFormError("");
                }}
              />
              <p className="text-xs text-muted-foreground">
                JPEG, PNG or WebP. Maximum size: 5 MB.
              </p>
              <div className="text-center text-xs text-muted-foreground">OR use an image URL</div>
              <Input
                value={form.imageUrl}
                onChange={(event) => {
                  updateForm("imageUrl", event.target.value);
                  setSelectedFile(null);
                }}
                placeholder="https://example.com/meal.jpg"
              />
              {(filePreview || form.imageUrl) && (
                <img
                  src={filePreview || form.imageUrl}
                  alt="Meal preview"
                  className="h-40 w-full rounded-lg object-cover"
                />
              )}
            </div>

            {formError && <p className="text-sm font-medium text-red-600">{formError}</p>}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={() => void handleSave()} disabled={saving}>
              {saving ? "Saving..." : editingMeal ? "Save changes" : "Create meal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
