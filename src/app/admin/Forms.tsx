"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { login } from "./actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-6">
      <label htmlFor="password" className="label">Mật khẩu</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required className="field" aria-describedby={error ? "err" : undefined} />
      {error && <p id="err" role="alert" className="mt-2 text-danger">{error}</p>}
      <button className="btn btn-sun mt-5 w-full" disabled={pending}>Đăng nhập</button>
    </form>
  );
}

export function SaveButton() {
  const { pending } = useFormStatus();
  return <button className="btn btn-line min-h-11 px-4" disabled={pending}>{pending ? "Đang lưu" : "Lưu"}</button>;
}
