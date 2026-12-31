"use client";

import { useActionState } from "react";
import { sendMessage, type ContactState } from "@/app/actions";
import { Arrow } from "./icons";

const initial: ContactState = { status: "idle" };

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, initial);

  if (state.status === "sent") {
    return (
      <p role="status" className="display text-[25px] leading-[1.46]">
        Thanks, your message is on its way. I’ll get back to you by email.
      </p>
    );
  }

  const v = state.values;
  return (
    <form action={action} className="grid gap-x-7 sm:grid-cols-2">
      <label className="field">
        <input name="name" required maxLength={100} autoComplete="name" placeholder=" " defaultValue={v?.name} />
        <span>Name</span>
      </label>
      <label className="field">
        <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder=" " defaultValue={v?.email} />
        <span>Email</span>
      </label>
      <label className="field sm:col-span-2">
        <input name="phone" type="tel" maxLength={40} autoComplete="tel" placeholder=" " defaultValue={v?.phone} />
        <span>Contact no. (optional)</span>
      </label>
      <label className="field sm:col-span-2">
        <textarea name="message" required rows={4} maxLength={5000} placeholder=" " defaultValue={v?.message} />
        <span>Message</span>
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="mt-6 sm:col-span-2">
        <button type="submit" disabled={pending} className="cta cursor-pointer text-[19px] disabled:opacity-50">
          {pending ? "Sending…" : "Send message"} <Arrow />
        </button>
        <p role="alert" className="mt-3 text-[#b3261e]">
          {state.message}
        </p>
      </div>
    </form>
  );
}
