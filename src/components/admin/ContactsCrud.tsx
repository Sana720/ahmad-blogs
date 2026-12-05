"use client";

import React, { useEffect, useMemo, useState } from "react";
import { db } from "../../utils/firebase";
import { collection, getDocs, deleteDoc, doc, updateDoc, Timestamp } from "firebase/firestore";

type Contact = {
  id: string;
  name: string;
  email: string;
  message: string;
  source?: string;
  createdAt?: Timestamp | { seconds?: number } | string;
};

function getTimestampMs(createdAt?: Contact["createdAt"]): number {
  if (!createdAt) return 0;
  if (typeof createdAt === "string") return new Date(createdAt).getTime() || 0;
  if ("toMillis" in createdAt && typeof createdAt.toMillis === "function") {
    return createdAt.toMillis();
  }
  if ("seconds" in createdAt && typeof createdAt.seconds === "number") {
    return createdAt.seconds * 1000;
  }
  return 0;
}

function formatDate(createdAt?: Contact["createdAt"]): string {
  const ms = getTimestampMs(createdAt);
  if (!ms) return "—";
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ContactsCrud() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<{ name: string; email: string; message: string }>({
    name: "",
    email: "",
    message: "",
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | "uninstall" | "contact">("all");

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "contacts"));
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Contact, "id">),
      }));
      items.sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt));
      setContacts(items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      const isUninstall = c.source === "uninstall_profile_lock_page";
      if (sourceFilter === "uninstall" && !isUninstall) return false;
      if (sourceFilter === "contact" && isUninstall) return false;
      if (!q) return true;
      return (
        (c.name || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.message || "").toLowerCase().includes(q)
      );
    });
  }, [contacts, search, sourceFilter]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this submission?")) return;
    await deleteDoc(doc(db, "contacts", id));
    fetchContacts();
  };

  const handleEdit = (contact: Contact) => {
    setEditingId(contact.id);
    setEditData({
      name: contact.name || "",
      email: contact.email || "",
      message: contact.message || "",
    });
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    await updateDoc(doc(db, "contacts", editingId), editData);
    setEditingId(null);
    fetchContacts();
  };

  return (
    <div className="mx-auto w-full max-w-6xl py-6 px-4 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#232946] sm:text-3xl">Contact Submissions</h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing {filteredContacts.length} of {contacts.length} submissions (newest first)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, message..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:w-64"
          />
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as "all" | "uninstall" | "contact")}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Sources</option>
            <option value="uninstall">Uninstall Feedback</option>
            <option value="contact">Contact Form</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading submissions...
        </div>
      ) : filteredContacts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No submissions match your filter.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="w-44 px-4 py-3">Sender</th>
                  <th className="w-52 px-4 py-3">Email</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="w-28 px-4 py-3">Date</th>
                  <th className="w-28 px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContacts.map((contact) => {
                  const isUninstall = contact.source === "uninstall_profile_lock_page";
                  const isEditing = editingId === contact.id;

                  return (
                    <tr key={contact.id} className="align-top hover:bg-slate-50/60">
                      <td className="px-4 py-3.5 text-[#232946]">
                        {isEditing ? (
                          <input
                            value={editData.name}
                            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                            className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
                          />
                        ) : (
                          <div>
                            <div className="font-semibold break-words">{contact.name || "—"}</div>
                            <span
                              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                isUninstall
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-blue-50 text-blue-700"
                              }`}
                            >
                              {isUninstall ? "Uninstall" : "Contact"}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-slate-700">
                        {isEditing ? (
                          <input
                            value={editData.email}
                            onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                            className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
                          />
                        ) : (
                          <a
                            href={`mailto:${contact.email}`}
                            className="break-all text-blue-600 hover:underline"
                          >
                            {contact.email || "—"}
                          </a>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-slate-700">
                        {isEditing ? (
                          <textarea
                            rows={3}
                            value={editData.message}
                            onChange={(e) => setEditData({ ...editData, message: e.target.value })}
                            className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
                          />
                        ) : (
                          <p className="whitespace-pre-wrap break-words leading-relaxed">
                            {contact.message || "—"}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(contact.createdAt)}
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {isEditing ? (
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={handleUpdate}
                              className="font-medium text-emerald-600 hover:underline cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="font-medium text-slate-500 hover:underline cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-3">
                            <button
                              onClick={() => handleEdit(contact)}
                              className="font-medium text-blue-600 hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(contact.id)}
                              className="font-medium text-red-600 hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
