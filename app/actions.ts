"use server";

import nodemailer from "nodemailer";
import { site } from "@/lib/content";

export type ContactState = {
  status: "idle" | "sent" | "error";
  message?: string;
  values?: { name: string; email: string; phone: string; message: string };
};

const text = (form: FormData, key: string, max: number) =>
  String(form.get(key) ?? "").trim().slice(0, max);

export async function sendMessage(
  _previous: ContactState,
  form: FormData,
): Promise<ContactState> {
  const values = {
    name: text(form, "name", 100).replace(/[\r\n]+/g, " "),
    email: text(form, "email", 200),
    phone: text(form, "phone", 40),
    message: text(form, "message", 5000),
  };

  // Hidden field: people never see it, bots fill it in.
  if (form.get("website")) return { status: "sent" };

  if (!values.name || !values.message) {
    return {
      status: "error",
      message: "Please add your name and a message.",
      values,
    };
  }
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(values.email)) {
    return {
      status: "error",
      message: "That email address doesn’t look right.",
      values,
    };
  }

  const failed: ContactState = {
    status: "error",
    message: `Your message didn’t send. Please email me at ${site.email} instead.`,
    values,
  };

  const { EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_USER || !EMAIL_PASS) {
    console.error("Contact form: EMAIL_USER and EMAIL_PASS are not set.");
    return failed;
  }

  try {
    await nodemailer
      .createTransport({
        service: "gmail",
        auth: { user: EMAIL_USER, pass: EMAIL_PASS },
      })
      .sendMail({
        from: { name: "Portfolio contact form", address: EMAIL_USER },
        to: process.env.CONTACT_TO || site.email,
        replyTo: { name: values.name, address: values.email },
        subject: `New project enquiry from ${values.name}`,
        text: `Name: ${values.name}\nEmail: ${values.email}\nContact no.: ${values.phone || "Not given"}\n\n${values.message}`,
      });
    return { status: "sent" };
  } catch (error) {
    console.error("Contact form: sending failed.", error);
    return failed;
  }
}
