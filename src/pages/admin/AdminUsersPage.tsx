import type { UserRole } from "@/types/user";
import { useState } from "react";
import { useUserStore, useAuthStore } from "@/store";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const roleStyles: Record<string, string> = {
  customer: "bg-blue-100 text-blue-700",
  hotel_staff: "bg-purple-100 text-purple-700",
  hotel_admin: "bg-orange-100 text-orange-700",
  super_admin: "bg-red-100 text-red-700",
};

const formatRole = (role: string) =>
  role.replace("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export function AdminUsersPage() {
  const users = useUserStore((state) => state.users);
  const updateUser = useUserStore((state) => state.updateUser);
  const updateUserStatus = useUserStore((state) => state.updateUserStatus);
  const currentUser = useAuthStore((state) => state.user);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();
    const matchesSearch =
      user.fullName.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.phoneNumber.toLowerCase().includes(query);
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesStatus = statusFilter === "all" || (user.status ?? "active") === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <p className="mt-1 text-sm text-gray-500">
          View all registered accounts and their system roles.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">All Users</h2>
          <span className="text-sm text-gray-500">
            {filteredUsers.length} of {users.length} users
          </span>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <Input
            placeholder="Search name, email or phone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="hotel_staff">Hotel Staff</SelectItem>
              <SelectItem value="hotel_admin">Hotel Admin</SelectItem>
              <SelectItem value="super_admin">Super Admin</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-500">
            No users match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="px-3 py-3 font-medium">User</th>
                  <th className="px-3 py-3 font-medium">Email</th>
                  <th className="px-3 py-3 font-medium">Phone</th>
                  <th className="px-3 py-3 font-medium">Role</th>
                  <th className="px-3 py-3 font-medium">Verified</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Actions</th>
                  <th className="px-3 py-3 font-medium">Joined</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100">
                    <td className="px-3 py-4">
                      <p className="font-medium text-gray-900">
                        {user.fullName}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">{user.id}</p>
                    </td>

                    <td className="px-3 py-4 text-gray-600">{user.email}</td>
                    <td className="px-3 py-4 text-gray-600">
                      {user.phoneNumber}
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          roleStyles[user.role] ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {formatRole(user.role)}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <span className={user.isVerified ? "text-green-700" : "text-yellow-700"}>
                        {user.isVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <span className={(user.status ?? "active") === "active" ? "text-green-700" : "text-red-700"}>
                        {(user.status ?? "active") === "active" ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <div className="flex flex-col items-start gap-2">
                        <Select
                          value={user.role}
                          disabled={currentUser?.id === user.id}
                          onValueChange={(value) => updateUser(user.id, { role: value as UserRole })}
                        >
                          <SelectTrigger className="h-8 w-36 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="customer">Customer</SelectItem>
                            <SelectItem value="hotel_staff">Hotel Staff</SelectItem>
                            <SelectItem value="hotel_admin">Hotel Admin</SelectItem>
                            <SelectItem value="super_admin">Super Admin</SelectItem>
                          </SelectContent>
                        </Select>

                        <button
                          type="button"
                          disabled={currentUser?.id === user.id}
                          onClick={() =>
                            updateUserStatus(
                              user.id,
                              (user.status ?? "active") === "active" ? "inactive" : "active"
                            )
                          }
                          className="text-xs font-medium text-orange-700 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {(user.status ?? "active") === "active" ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          type="button"
                          onClick={() => updateUser(user.id, { isVerified: !user.isVerified })}
                          className="text-xs font-medium text-blue-700 hover:underline"
                        >
                          {user.isVerified ? "Unverify" : "Verify"}
                        </button>
                      </div>
                    </td>

                    <td className="px-3 py-4 text-gray-600">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
