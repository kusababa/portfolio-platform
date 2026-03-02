"use client";

import { useState, FormEvent } from "react";

type FormState = "idle" | "loading" | "success" | "error";

interface FormData {
  name: string;
  email: string;
  message: string;
}

export default function TrainingForm() {
  const [formState, setFormState] = useState<FormState>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormState("loading");
    setErrorMsg("");

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      setErrorMsg("API URLが設定されていません。");
      setFormState("error");
      return;
    }

    try {
      const res = await fetch(`${apiUrl}/training/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `HTTP ${res.status}`);
      }

      setFormState("success");
      setFormData({ name: "", email: "", message: "" });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "送信に失敗しました。しばらくしてから再度お試しください。"
      );
      setFormState("error");
    }
  };

  if (formState === "success") {
    return (
      <div className="max-w-xl mx-auto text-center py-16 px-4 bg-surface border border-emerald-500/20 rounded-xl">
        <div className="text-4xl mb-4">✅</div>
        <h3 className="text-xl font-semibold text-text-primary mb-2">
          送信完了！
        </h3>
        <p className="text-text-secondary text-sm mb-6">
          お問い合わせありがとうございます。
          <br />
          2〜3営業日以内にご連絡いたします。
        </p>
        <button
          onClick={() => setFormState("idle")}
          className="text-sm text-primary hover:text-primary-hover transition-colors"
        >
          別のお問い合わせをする →
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl mx-auto space-y-5 bg-surface border border-border rounded-xl p-6 md:p-8"
    >
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          お名前 <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          placeholder="山田 太郎"
          className="w-full px-4 py-2.5 bg-background border border-border hover:border-primary/30 focus:border-primary focus:outline-none rounded-lg text-text-primary placeholder:text-muted transition-colors text-sm"
        />
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          メールアドレス <span className="text-red-400">*</span>
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          placeholder="example@email.com"
          className="w-full px-4 py-2.5 bg-background border border-border hover:border-primary/30 focus:border-primary focus:outline-none rounded-lg text-text-primary placeholder:text-muted transition-colors text-sm"
        />
      </div>

      {/* Message */}
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          お問い合わせ内容 <span className="text-red-400">*</span>
        </label>
        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
          required
          rows={5}
          placeholder="ご希望のプランや目標、ご質問などをご記入ください。"
          className="w-full px-4 py-2.5 bg-background border border-border hover:border-primary/30 focus:border-primary focus:outline-none rounded-lg text-text-primary placeholder:text-muted transition-colors text-sm resize-none"
        />
      </div>

      {/* Error */}
      {formState === "error" && (
        <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <span className="text-red-400 text-sm">⚠</span>
          <p className="text-red-400 text-sm">{errorMsg}</p>
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={formState === "loading"}
        className="w-full py-3 px-6 bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/25 flex items-center justify-center gap-2"
      >
        {formState === "loading" ? (
          <>
            <svg
              className="w-4 h-4 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            送信中...
          </>
        ) : (
          "申し込む"
        )}
      </button>

      <p className="text-xs text-muted text-center">
        送信後、2〜3営業日以内にご返信いたします。
      </p>
    </form>
  );
}
