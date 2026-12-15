"use client";

import { useEffect, useState } from "react";
import dynamic from 'next/dynamic';
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../utils/firebase";
import Image from 'next/image';

function slugify(str: string) {
  return str
    .toString()
    .normalize('NFKD')
    .replace(/[\u0300-\u036F]/g, '') // Remove accents
    .replace(/[^\p{L}\p{N}\s-]+/gu, '') // Remove non-word, non-space, non-dash chars
    .trim()
    .replace(/\s+/g, '-') // Replace spaces (including Hindi/Unicode) with dash
    .replace(/-+/g, '-') // Remove multiple dashes
    .replace(/(^-|-$)+/g, '')
    .toLowerCase();
}

export default function PostForm({ onSubmit, initialData }: { onSubmit: (data: any) => void, initialData?: any }) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [slugInput, setSlugInput] = useState(initialData?.slug || "");
  const [description, setDescription] = useState(initialData?.description || initialData?.excerpt || "");
  const [content, setContent] = useState(initialData?.content || "");
  const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { ssr: false });
  const [imageUrl, setImageUrl] = useState(initialData?.image || "");
  const [uploading, setUploading] = useState(false);
  const [tags, setTags] = useState(initialData?.tags?.join(', ') || "");
  const [keywords, setKeywords] = useState(initialData?.keywords?.join(', ') || "");
  const [category, setCategory] = useState(initialData?.category ? (Array.isArray(initialData.category) ? initialData.category : [initialData.category]) : []);
  const [author, setAuthor] = useState(initialData?.author || "");
  const [categories, setCategories] = useState<any[]>([]);
  const [authors, setAuthors] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      const catSnap = await getDocs(collection(db, "categories"));
      setCategories(catSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      const authSnap = await getDocs(collection(db, "authors"));
      setAuthors(authSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    }
    fetchData();
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "ahmad-blogs");
    const res = await fetch("https://api.cloudinary.com/v1_1/dmklge3gp/image/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    setImageUrl(data.secure_url);
    setUploading(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!imageUrl) return alert("Please upload an image.");
    const slug = slugInput.trim() ? slugify(slugInput) : slugify(title);
    onSubmit({
      ...initialData,
      title,
      description,
      excerpt: description,
      content,
      image: imageUrl,
      tags: tags.split(',').map((t: string) => t.trim()).filter(Boolean),
      keywords: keywords.split(',').map((k: string) => k.trim()).filter(Boolean),
      category,
      author,
      slug,
      createdAt: initialData?.createdAt || new Date().toISOString(),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-[#232946]">
      <div>
        <label className="block font-medium mb-1 text-[#232946]">Title</label>
        <input value={title} onChange={e => setTitle(e.target.value)} className="w-full border rounded px-3 py-2 text-[#232946]" required />
      </div>
      <div>
        <label className="block font-medium mb-1 text-[#232946]">Slug (URL)</label>
        <input
          value={slugInput}
          onChange={e => setSlugInput(e.target.value)}
          placeholder="Auto-generated from title if left blank"
          className="w-full border rounded px-3 py-2 text-[#232946] font-mono text-sm"
        />
      </div>
      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block font-medium text-[#232946]">Description / Excerpt (SEO Meta Description)</label>
          <span className={`text-xs ${description.length > 160 ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
            {description.length}/160 characters
          </span>
        </div>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={3}
          className="w-full border rounded px-3 py-2 text-[#232946] focus:outline-none focus:ring-1 focus:ring-[#3CB371]"
          placeholder="A short, catchy summary for Google search results and post cards (150-160 characters recommended)"
        />
      </div>
      <div>
        <label className="block font-medium mb-1 text-[#232946]">Content</label>
        <div className="w-full border rounded px-3 py-2 text-[#232946] bg-white">
          <MDEditor value={content} onChange={setContent} height={300} data-color-mode="light" style={{ background: '#fff', color: '#232946' }} />
        </div>
      </div>
      <div>
        <label className="block font-medium mb-1 text-[#232946]">Tags (comma separated)</label>
        <input value={tags} onChange={e => setTags(e.target.value)} className="w-full border rounded px-3 py-2 text-[#232946]" placeholder="e.g. diy, toy" />
      </div>
      <div>
        <label className="block font-medium mb-1 text-[#232946]">Keywords (comma separated)</label>
        <input value={keywords} onChange={e => setKeywords(e.target.value)} className="w-full border rounded px-3 py-2 text-[#232946]" placeholder="e.g. react, nextjs, seo" />
      </div>
      <div>
        <label className="block font-medium mb-1 text-[#232946]">Categories (hold Ctrl/Cmd to select multiple)</label>
        <select
          multiple
          value={category}
          onChange={e => {
            const selected = Array.from(e.target.selectedOptions, option => option.value);
            setCategory(selected);
          }}
          className="w-full border rounded px-3 py-2 text-[#232946]"
          required
        >
          {categories.map((cat: any) => (
            <option key={cat.id} value={cat.name}>{cat.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block font-medium mb-1 text-[#232946]">Author</label>
        <select value={author} onChange={e => setAuthor(e.target.value)} className="w-full border rounded px-3 py-2 text-[#232946]" required>
          <option value="">Select author</option>
          {authors.map((auth: any) => (
            <option key={auth.id} value={auth.name}>{auth.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block font-medium mb-1 text-[#232946]">Image</label>
        <input type="file" accept="image/*" onChange={handleImageUpload} className="text-[#232946]" />
        {uploading && <div className="text-sm text-blue-500">Uploading...</div>}
        {imageUrl && <div className="mt-2 h-32 w-full max-w-[320px] relative"><Image src={imageUrl} alt="Preview" fill style={{ objectFit: 'cover', borderRadius: '0.5rem' }} className="rounded" /></div>}
      </div>
      <button type="submit" className="bg-[#3CB371] text-white px-6 py-2 rounded font-bold">Save Post</button>
    </form>
  );
}
