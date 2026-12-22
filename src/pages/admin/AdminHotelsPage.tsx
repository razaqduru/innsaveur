import { useMemo, useState } from "react";
import {
  useAdminHotels,
  useApproveHotel,
  useRejectHotel,
  useCreateHotel,
  useUploadHotelLogo,
  useUploadHotelCover,
} from "@/hooks/queries/useAdminHotels";
import type { AdminHotelStatus } from "@/services";

const statusStyles: Record<AdminHotelStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
  suspended: "bg-gray-100 text-gray-700",
};

const initialForm = {
  name: "",
  slug: "",
  description: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  region: "",
  country: "Tanzania",
  latitude: "",
  longitude: "",
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function readImagePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not preview this image."));
    reader.readAsDataURL(file);
  });
}

function validateImage(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Choose a JPG, PNG or WebP image.";
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return "Image must be 5 MB or smaller.";
  }

  return null;
}

export function AdminHotelsPage() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState("");

  const [newLogo, setNewLogo] = useState<File | null>(null);
  const [newCover, setNewCover] = useState<File | null>(null);
  const [newLogoPreview, setNewLogoPreview] = useState("");
  const [newCoverPreview, setNewCoverPreview] = useState("");

  const [logoFiles, setLogoFiles] = useState<Record<string, File>>({});
  const [coverFiles, setCoverFiles] = useState<Record<string, File>>({});
  const [logoPreviews, setLogoPreviews] = useState<Record<string, string>>({});
  const [coverPreviews, setCoverPreviews] = useState<Record<string, string>>({});
  const [uploadingHotelId, setUploadingHotelId] = useState("");
  const [uploadError, setUploadError] = useState<Record<string, string>>({});
  const [uploadSuccess, setUploadSuccess] = useState<Record<string, string>>({});

  const {
    data: hotels = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useAdminHotels();

  const createMutation = useCreateHotel();
  const approveMutation = useApproveHotel();
  const rejectMutation = useRejectHotel();
  const uploadLogoMutation = useUploadHotelLogo();
  const uploadCoverMutation = useUploadHotelCover();

  const filteredHotels = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return hotels;

    return hotels.filter((hotel) =>
      `${hotel.name} ${hotel.city} ${hotel.email ?? ""}`
        .toLowerCase()
        .includes(term),
    );
  }, [hotels, search]);

  const pendingCount = hotels.filter(
    (hotel) => hotel.status === "pending",
  ).length;

  const approvedCount = hotels.filter(
    (hotel) => hotel.status === "approved",
  ).length;

  const mutationError = approveMutation.error ?? rejectMutation.error;

  const isMutating =
    approveMutation.isPending || rejectMutation.isPending;

  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((current) => {
      const updated = { ...current, [field]: value };

      if (field === "name") {
        updated.slug = value
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      }

      return updated;
    });
  }

  async function handleNewImage(
    file: File | undefined,
    type: "logo" | "cover",
  ) {
    if (!file) return;

    const validationError = validateImage(file);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      const preview = await readImagePreview(file);

      if (type === "logo") {
        setNewLogo(file);
        setNewLogoPreview(preview);
      } else {
        setNewCover(file);
        setNewCoverPreview(preview);
      }

      setFormError("");
    } catch {
      setFormError("Could not preview the selected image.");
    }
  }

  async function handleHotelImage(
    hotelId: string,
    file: File | undefined,
    type: "logo" | "cover",
  ) {
    if (!file) return;

    const validationError = validateImage(file);
    if (validationError) {
      setUploadError((current) => ({
        ...current,
        [hotelId]: validationError,
      }));
      return;
    }

    try {
      const preview = await readImagePreview(file);

      if (type === "logo") {
        setLogoFiles((current) => ({ ...current, [hotelId]: file }));
        setLogoPreviews((current) => ({ ...current, [hotelId]: preview }));
      } else {
        setCoverFiles((current) => ({ ...current, [hotelId]: file }));
        setCoverPreviews((current) => ({ ...current, [hotelId]: preview }));
      }

      setUploadError((current) => ({ ...current, [hotelId]: "" }));
      setUploadSuccess((current) => ({ ...current, [hotelId]: "" }));
    } catch {
      setUploadError((current) => ({
        ...current,
        [hotelId]: "Could not preview the selected image.",
      }));
    }
  }

  async function handleCreateHotel(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const latitude = form.latitude.trim()
      ? Number(form.latitude)
      : undefined;

    const longitude = form.longitude.trim()
      ? Number(form.longitude)
      : undefined;

    if (
      (latitude !== undefined && !Number.isFinite(latitude)) ||
      (longitude !== undefined && !Number.isFinite(longitude))
    ) {
      setFormError("Please enter valid coordinates.");
      return;
    }

    if (
      (latitude !== undefined && (latitude < -90 || latitude > 90)) ||
      (longitude !== undefined &&
        (longitude < -180 || longitude > 180))
    ) {
      setFormError("Latitude or longitude is outside the valid range.");
      return;
    }

    try {
      const hotel = await createMutation.mutateAsync({
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim() || undefined,
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim(),
        city: form.city.trim(),
        region: form.region.trim() || undefined,
        country: form.country.trim(),
        latitude,
        longitude,
      });

      if (newLogo) {
        await uploadLogoMutation.mutateAsync({
          hotelId: hotel.id,
          file: newLogo,
        });
      }

      if (newCover) {
        await uploadCoverMutation.mutateAsync({
          hotelId: hotel.id,
          file: newCover,
        });
      }

      setForm(initialForm);
      setNewLogo(null);
      setNewCover(null);
      setNewLogoPreview("");
      setNewCoverPreview("");
      setShowForm(false);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Hotel creation or image upload failed. Check the hotel list before retrying.",
      );
    }
  }

  async function uploadExistingImage(
    hotelId: string,
    type: "logo" | "cover",
  ) {
    const file = type === "logo" ? logoFiles[hotelId] : coverFiles[hotelId];

    if (!file) {
      setUploadError((current) => ({
        ...current,
        [hotelId]: `Choose a ${type} image first.`,
      }));
      return;
    }

    setUploadingHotelId(hotelId);
    setUploadError((current) => ({ ...current, [hotelId]: "" }));
    setUploadSuccess((current) => ({ ...current, [hotelId]: "" }));

    try {
      if (type === "logo") {
        await uploadLogoMutation.mutateAsync({ hotelId, file });
        setLogoFiles((current) => {
          const updated = { ...current };
          delete updated[hotelId];
          return updated;
        });
        setLogoPreviews((current) => {
          const updated = { ...current };
          delete updated[hotelId];
          return updated;
        });
      } else {
        await uploadCoverMutation.mutateAsync({ hotelId, file });
        setCoverFiles((current) => {
          const updated = { ...current };
          delete updated[hotelId];
          return updated;
        });
        setCoverPreviews((current) => {
          const updated = { ...current };
          delete updated[hotelId];
          return updated;
        });
      }

      setUploadSuccess((current) => ({
        ...current,
        [hotelId]: `${type === "logo" ? "Logo" : "Cover"} uploaded successfully.`,
      }));
    } catch (error) {
      setUploadError((current) => ({
        ...current,
        [hotelId]:
          error instanceof Error ? error.message : "Image upload failed.",
      }));
    } finally {
      setUploadingHotelId("");
    }
  }

  const fields = [
    { key: "name", label: "Hotel name", required: true },
    { key: "slug", label: "Hotel slug", required: true },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "address", label: "Street address", required: true },
    { key: "city", label: "City", required: true },
    { key: "region", label: "Region" },
    { key: "country", label: "Country", required: true },
    { key: "latitude", label: "Latitude" },
    { key: "longitude", label: "Longitude" },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#292522]">
            Hotel Management
          </h1>
          <p className="mt-1 text-sm text-[#78716C]">
            Add hotels and manage hotel registrations on InnSaveur.
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(!showForm);
            setFormError("");
          }}
          className="rounded-xl bg-[#E97824] px-5 py-3 text-sm font-semibold text-white hover:bg-[#D96516]"
        >
          {showForm ? "Close form" : "+ Add Hotel"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreateHotel}
          className="space-y-5 rounded-2xl border border-[#F1E5D8] bg-white p-5 sm:p-7"
        >
          <div>
            <h2 className="text-lg font-bold text-[#292522]">
              Add a new hotel
            </h2>
            <p className="mt-1 text-sm text-[#78716C]">
              New hotels will be submitted for admin approval.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <label key={field.key} className="space-y-1.5">
                <span className="text-sm font-medium text-[#292522]">
                  {field.label}
                  {"required" in field && field.required && (
                    <span className="text-red-500"> *</span>
                  )}
                </span>
                <input
                  required={"required" in field && field.required}
                  type={
                    field.key === "email"
                      ? "email"
                      : field.key === "latitude" ||
                          field.key === "longitude"
                        ? "number"
                        : "text"
                  }
                  step={
                    field.key === "latitude" ||
                    field.key === "longitude"
                      ? "any"
                      : undefined
                  }
                  value={form[field.key]}
                  onChange={(event) =>
                    updateField(field.key, event.target.value)
                  }
                  placeholder={field.label}
                  className="w-full rounded-xl border border-[#F1E5D8] px-4 py-3 text-sm outline-none focus:border-[#E97824]"
                />
              </label>
            ))}
          </div>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-[#292522]">
              Hotel description
            </span>
            <textarea
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              rows={3}
              className="w-full rounded-xl border border-[#F1E5D8] px-4 py-3 text-sm outline-none focus:border-[#E97824]"
              placeholder="Describe the hotel..."
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#292522]">
                Hotel logo
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  handleNewImage(event.target.files?.[0], "logo")
                }
                className="block w-full text-sm text-[#78716C] file:mr-3 file:rounded-lg file:border-0 file:bg-[#FFF0E3] file:px-4 file:py-2 file:font-semibold file:text-[#292522]"
              />
              {newLogoPreview && (
                <img
                  src={newLogoPreview}
                  alt="New hotel logo preview"
                  className="h-24 w-24 rounded-xl border border-[#F1E5D8] object-cover"
                />
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#292522]">
                Hotel cover image
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  handleNewImage(event.target.files?.[0], "cover")
                }
                className="block w-full text-sm text-[#78716C] file:mr-3 file:rounded-lg file:border-0 file:bg-[#FFF0E3] file:px-4 file:py-2 file:font-semibold file:text-[#292522]"
              />
              {newCoverPreview && (
                <img
                  src={newCoverPreview}
                  alt="New hotel cover preview"
                  className="h-28 w-full max-w-sm rounded-xl border border-[#F1E5D8] object-cover"
                />
              )}
            </div>
          </div>

          <p className="text-xs text-[#78716C]">
            JPG, PNG or WebP. Maximum file size: 5 MB.
          </p>

          {formError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-[#F1E5D8] px-5 py-3 text-sm font-semibold text-[#292522]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                createMutation.isPending ||
                uploadLogoMutation.isPending ||
                uploadCoverMutation.isPending
              }
              className="rounded-xl bg-[#E97824] px-5 py-3 text-sm font-semibold text-white hover:bg-[#D96516] disabled:opacity-50"
            >
              {createMutation.isPending ||
              uploadLogoMutation.isPending ||
              uploadCoverMutation.isPending
                ? "Saving hotel and images..."
                : "Save hotel"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#F1E5D8] bg-white p-5">
          <p className="text-sm text-[#78716C]">Total hotels</p>
          <p className="mt-2 text-3xl font-bold text-[#292522]">
            {hotels.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#F1E5D8] bg-white p-5">
          <p className="text-sm text-[#78716C]">Pending review</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#F1E5D8] bg-white p-5">
          <p className="text-sm text-[#78716C]">Approved hotels</p>
          <p className="mt-2 text-3xl font-bold text-green-700">
            {approvedCount}
          </p>
        </div>
      </div>

      <input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search by hotel, city or email..."
        className="w-full rounded-xl border border-[#F1E5D8] bg-white px-4 py-3 text-sm outline-none focus:border-[#E97824]"
      />

      {mutationError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {mutationError instanceof Error
            ? mutationError.message
            : "The hotel status could not be updated."}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#F1E5D8] bg-white">
        {isLoading ? (
          <p className="p-8 text-center text-sm text-[#78716C]">
            Loading hotels...
          </p>
        ) : isError ? (
          <div className="space-y-3 p-8 text-center">
            <p className="text-sm text-red-600">
              {error instanceof Error
                ? error.message
                : "Could not load hotels."}
            </p>
            <button
              onClick={() => refetch()}
              className="rounded-lg bg-[#E97824] px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFF5E9] text-[#78716C]">
                <tr>
                  <th className="px-5 py-4">Hotel</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Images</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1E5D8]">
                {filteredHotels.map((hotel) => (
                  <tr key={hotel.id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#292522]">
                        {hotel.name}
                      </p>
                      <p className="mt-1 text-xs text-[#78716C]">
                        {hotel.slug}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#292522]">
                      {hotel.city}
                      {hotel.region ? `, ${hotel.region}` : ""}
                      <p className="mt-1 text-xs text-[#78716C]">
                        {hotel.country}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#292522]">
                      <p>{hotel.email ?? "No email"}</p>
                      <p className="mt-1 text-xs text-[#78716C]">
                        {hotel.phone ?? "No phone"}
                      </p>
                    </td>

                    <td className="min-w-64 space-y-4 px-5 py-4">
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-[#292522]">
                          Logo
                        </p>
                        <div className="flex items-center gap-2">
                          {(logoPreviews[hotel.id] || hotel.logo_url) && (
                            <img
                              src={logoPreviews[hotel.id] || hotel.logo_url || ""}
                              alt={`${hotel.name} logo`}
                              className="h-12 w-12 rounded-lg border border-[#F1E5D8] object-cover"
                            />
                          )}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                              handleHotelImage(
                                hotel.id,
                                event.target.files?.[0],
                                "logo",
                              )
                            }
                            className="w-40 text-xs"
                          />
                        </div>
                        <button
                          disabled={
                            !logoFiles[hotel.id] ||
                            uploadingHotelId === hotel.id
                          }
                          onClick={() =>
                            uploadExistingImage(hotel.id, "logo")
                          }
                          className="rounded-lg bg-[#FFF0E3] px-3 py-2 text-xs font-semibold text-[#292522] disabled:opacity-40"
                        >
                          Upload logo
                        </button>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-[#292522]">
                          Cover image
                        </p>
                        {(coverPreviews[hotel.id] || hotel.cover_image_url) && (
                          <img
                            src={
                              coverPreviews[hotel.id] ||
                              hotel.cover_image_url ||
                              ""
                            }
                            alt={`${hotel.name} cover`}
                            className="h-16 w-36 rounded-lg border border-[#F1E5D8] object-cover"
                          />
                        )}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(event) =>
                            handleHotelImage(
                              hotel.id,
                              event.target.files?.[0],
                              "cover",
                            )
                          }
                          className="block w-40 text-xs"
                        />
                        <button
                          disabled={
                            !coverFiles[hotel.id] ||
                            uploadingHotelId === hotel.id
                          }
                          onClick={() =>
                            uploadExistingImage(hotel.id, "cover")
                          }
                          className="rounded-lg bg-[#FFF0E3] px-3 py-2 text-xs font-semibold text-[#292522] disabled:opacity-40"
                        >
                          Upload cover
                        </button>
                      </div>

                      {uploadError[hotel.id] && (
                        <p className="text-xs text-red-600">
                          {uploadError[hotel.id]}
                        </p>
                      )}

                      {uploadSuccess[hotel.id] && (
                        <p className="text-xs text-green-700">
                          {uploadSuccess[hotel.id]}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[hotel.status]}`}
                      >
                        {hotel.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {hotel.status === "pending" ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            disabled={isMutating}
                            onClick={() => approveMutation.mutate(hotel.id)}
                            className="rounded-lg bg-[#E97824] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                          >
                            {approveMutation.isPending &&
                            approveMutation.variables === hotel.id
                              ? "Approving..."
                              : "Approve"}
                          </button>
                          <button
                            disabled={isMutating}
                            onClick={() => rejectMutation.mutate(hotel.id)}
                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 disabled:opacity-50"
                          >
                            {rejectMutation.isPending &&
                            rejectMutation.variables === hotel.id
                              ? "Rejecting..."
                              : "Reject"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-[#78716C]">
                          No action available
                        </span>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredHotels.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-[#78716C]"
                    >
                      No hotels found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
