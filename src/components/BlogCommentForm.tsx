"use client";

import { useId, useState } from "react";
import { CheckCircle2, MessageSquare } from "lucide-react";

type CommentItem = {
  id: string;
  name: string;
  text: string;
  date: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function BlogCommentForm({ postTitle }: { postTitle: string }) {
  const uid = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>([]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const n = name.trim();
    const em = email.trim();
    const c = comment.trim();

    if (n.length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!EMAIL_RE.test(em)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (c.length < 4) {
      setError("Please write a short comment.");
      return;
    }

    setError("");
    setComments((prev) => [
      {
        id: `${Date.now()}`,
        name: n,
        text: c,
        date: "Just now",
      },
      ...prev,
    ]);
    setName("");
    setEmail("");
    setComment("");
    setSubmitted(true);
  }

  return (
    <div className="titleblock p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span className="icon-tile size-9! rounded-lg!">
          <MessageSquare className="size-4" aria-hidden />
        </span>
        <div>
          <h2 className="text-lg">Leave a comment</h2>
          <p className="text-xs text-muted">Share feedback on this guide</p>
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-4 space-y-3" aria-label={`Leave a comment on ${postTitle}`}>
        <div>
          <label htmlFor={`${uid}-name`} className="mb-1 block text-sm font-semibold">
            Name <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id={`${uid}-name`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="field"
            required
          />
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className="mb-1 block text-sm font-semibold">
            Email <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id={`${uid}-email`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="field"
            required
          />
        </div>
        <div>
          <label htmlFor={`${uid}-comment`} className="mb-1 block text-sm font-semibold">
            Comment <span className="text-[#DC2626]">*</span>
          </label>
          <textarea
            id={`${uid}-comment`}
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write a brief comment or question..."
            className="field"
            required
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-[#DC2626]">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary w-full">
          Post comment
        </button>

        {submitted && (
          <p role="status" className="flex items-center gap-2 rounded-lg bg-leaf-50 px-3 py-2 text-xs font-semibold text-leaf-900">
            <CheckCircle2 className="size-4 shrink-0 text-leaf-700" aria-hidden />
            Thank you! Your comment has been posted.
          </p>
        )}
      </form>

      {comments.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-line pt-4">
          {comments.map((item) => (
            <li key={item.id} className="rounded-xl border border-line bg-ink-50/70 p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-ink-900">{item.name}</span>
                <span className="text-xs text-muted">{item.date}</span>
              </div>
              <p className="mt-1 text-muted">{item.text}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
