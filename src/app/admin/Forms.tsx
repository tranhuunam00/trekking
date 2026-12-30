"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { login } from "./actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label htmlFor="username" className="label">Tài khoản</label>
        <input id="username" name="username" type="text" autoComplete="username" defaultValue="admin" required className="field" aria-describedby={error ? "err" : undefined} />
      </div>
      <div>
        <label htmlFor="password" className="label">Mật khẩu</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" aria-describedby={error ? "err" : undefined} />
      </div>
      {error && <p id="err" role="alert" className="text-danger">{error}</p>}
      <button className="btn btn-sun w-full" disabled={pending}>Đăng nhập</button>
    </form>
  );
}

export function SaveButton() {
  const { pending } = useFormStatus();
  return <button className="btn btn-line min-h-11 px-4" disabled={pending}>{pending ? "Đang lưu" : "Lưu"}</button>;
}
