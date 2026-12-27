"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLang } from "@/components/LanguageProvider";
import { T } from "@/components/T";
import { site } from "@/lib/site";
import { ask } from "./remote";
import "./register.css";

export type Member = { name: string; email: string } | null;

const problems: Record<string, [string, string]> = {
  name: ["Enter your full name.", "请输入姓名。"],
  email: ["Check your email address.", "请检查邮箱地址。"],
  phone: ["Check your phone number. Include the country code.", "请检查电话号码，并加上国家或地区代码。"],
  interest: ["Tell us what you are interested in.", "请填写您感兴趣的内容。"],
  code: ["That code is wrong or has expired. Check it, or ask for a new one.", "验证码错误或已过期。请核对，或重新获取。"],
  slow: ["Too many tries. Please wait an hour, then try again.", "尝试次数过多，请一小时后再试。"],
  mail: ["We couldn’t send the email. Please try again shortly.", "邮件未能发送，请稍后再试。"],
};
const other: [string, string] = ["That didn’t work. Check your connection and try again.", "操作未成功，请检查网络后重试。"];

/** Asks a visitor to register, then to type the code sent to their email. */
export default function Register({
  open,
  onClose,
  onMember,
}: {
  open: boolean;
  onClose: () => void;
  onMember: (member: Member) => void;
}) {
  const { lang, t } = useLang();
  const box = useRef<HTMLDialogElement>(null);
  const details = useRef<Record<string, unknown>>({});
  const [step, setStep] = useState<"new" | "back" | "code">("new");
  const [ticket, setTicket] = useState({ rid: "", email: "", returning: false });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<[string, string] | null>(null);

  useEffect(() => {
    if (open) box.current?.showModal();
    else box.current?.close();
  }, [open]);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setProblem(null);
    try {
      await work();
    } catch (error) {
      setProblem(problems[(error as Error).message] ?? other);
    }
    setBusy(false);
  }
  const requestCode = () =>
    run(async () => {
      const { rid } = await ask(details.current);
      setTicket({ rid, email: String(details.current.email), returning: details.current.a === "signin" });
      setStep("code");
    });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    if (step === "code") {
      run(async () => {
        const { member } = await ask({ a: "verify", rid: ticket.rid, code: form.code });
        setStep("new");
        onMember(member);
      });
      return;
    }
    details.current = { ...form, a: step === "new" ? "register" : "signin", contact: form.contact === "on", lang };
    requestCode();
  }
  const go = (next: "new" | "back") => () => {
    setProblem(null);
    setStep(next);
  };

  return (
    <dialog id="gate" ref={box} aria-labelledby="gate-title" onClose={onClose}>
      <form onSubmit={submit} key={step}>
        <div className="gate-head">
          <h2 id="gate-title">
            {step === "new" && <T en="Register to use the full finder" zh="免费注册，使用完整功能" />}
            {step === "back" && <T en="Sign in" zh="登录" />}
            {step === "code" && <T en="Enter your code" zh="输入验证码" />}
          </h2>
          <button type="button" className="gate-close" onClick={() => box.current?.close()} aria-label={t("Close", "关闭")}>
            ×
          </button>
        </div>
        {step === "new" && (
          <>
            <p>
              <T
                en="It’s free. See every result, open full entry requirements, and save and compare courses."
                zh="注册免费。可查看全部结果和完整录取要求，并收藏、比较课程。"
              />
            </p>
            <label>
              <T en="Full name" zh="姓名" />
              <input name="name" autoComplete="name" required minLength={2} maxLength={100} />
            </label>
            <label>
              <T en="Phone" zh="电话" />
              <input name="phone" type="tel" autoComplete="tel" placeholder="+65 8123 4567" required maxLength={25} />
            </label>
            <label>
              <T en="Email" zh="邮箱" />
              <input name="email" type="email" autoComplete="email" required maxLength={200} />
            </label>
            <label>
              <T en="What are you interested in?" zh="您对哪方面感兴趣？" />
              <textarea
                name="interest"
                rows={4}
                required
                maxLength={500}
                placeholder={t(
                  "e.g. My child is in Grade 11, studying the IB, and is interested in Chemistry courses at universities in Singapore and the UK.",
                  "例如：我的孩子读 11 年级，正在修读 IB 课程，对新加坡和英国大学的化学专业感兴趣。",
                )}
              />
            </label>
            <label className="gate-trap" aria-hidden="true">
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
            <label className="gate-tick">
              <input name="contact" type="checkbox" />
              <span>
                <T
                  en="EduStar may call, message or email me about university admissions. (Optional)"
                  zh="我同意 EduStar 通过电话、短信或邮件联系我，介绍大学申请服务。（可选）"
                />
              </span>
            </label>
            <p className="gate-note">
              <T
                en={`We use these details to run your account and to protect the course data. To see, correct or delete them, email ${site.email}.`}
                zh={`这些资料用于管理您的账户及保护课程数据。如需查看、更正或删除，请发邮件至 ${site.email}。`}
              />
            </p>
          </>
        )}
        {step === "back" && (
          <label>
            <T en="The email you registered with" zh="注册时使用的邮箱" />
            <input name="email" type="email" autoComplete="email" required maxLength={200} />
          </label>
        )}
        {step === "code" && (
          <>
            <p>
              {ticket.returning ? (
                <T
                  en={`If ${ticket.email} is registered, we sent it a 6-digit code that works for 10 minutes. If it isn’t, please register first. Check your spam folder too.`}
                  zh={`如果 ${ticket.email} 已注册，您会收到 6 位验证码，10 分钟内有效。如果尚未注册，请先注册。请同时查看垃圾邮件。`}
                />
              ) : (
                <T
                  en={`We sent a 6-digit code to ${ticket.email}. It works for 10 minutes. Check your spam folder too.`}
                  zh={`6 位验证码已发送至 ${ticket.email}，10 分钟内有效。请同时查看垃圾邮件。`}
                />
              )}
            </p>
            <label>
              <T en="6-digit code" zh="6 位验证码" />
              <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" required maxLength={7} autoFocus />
            </label>
          </>
        )}
        {problem && (
          <p className="gate-problem" role="alert">
            {t(...problem)}
          </p>
        )}
        <button className="gate-go" type="submit" disabled={busy}>
          {busy
            ? t("Please wait…", "请稍候…")
            : step === "code"
              ? t("Continue", "继续")
              : t("Email me a code", "发送验证码到邮箱")}
        </button>
        <p className="gate-switch">
          {step === "new" && (
            <button type="button" onClick={go("back")}>
              <T en="Already registered? Sign in" zh="已经注册？登录" />
            </button>
          )}
          {step === "back" && (
            <button type="button" onClick={go("new")}>
              <T en="New here? Register" zh="还没有注册？免费注册" />
            </button>
          )}
          {step === "code" && (
            <>
              <button type="button" onClick={requestCode} disabled={busy}>
                <T en="Send a new code" zh="重新发送验证码" />
              </button>
              <button type="button" onClick={go(ticket.returning ? "back" : "new")}>
                <T en="Change email" zh="更改邮箱" />
              </button>
              {ticket.returning && (
                <button type="button" onClick={go("new")}>
                  <T en="Not registered? Register" zh="还没有注册？免费注册" />
                </button>
              )}
            </>
          )}
        </p>
      </form>
    </dialog>
  );
}
