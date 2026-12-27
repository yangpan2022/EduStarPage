"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { T } from "@/components/T";
import FinderTop from "../courses/FinderTop";
import Register, { type Member } from "../courses/Register";
import { ask } from "../courses/remote";
import meta from "./meta.json";
import { shell } from "./shell";
import { mount } from "./us-finder";
import "./us-finder.css";

// One object, so React never rewrites the part that us-finder.js fills in.
const page = { __html: shell };

export default function UsFinder() {
  const { lang } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const finder = useRef<ReturnType<typeof mount> | null>(null);
  const language = useRef(lang);
  const resume = useRef<(() => void) | null>(null);
  const [member, setMember] = useState<Member | undefined>(undefined);
  const [joining, setJoining] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    language.current = lang;
    finder.current?.setLang(lang);
  }, [lang]);

  useEffect(() => {
    let gone = false;
    const box = root.current;
    ask({ a: "me" })
      .then(({ member }) => {
        if (gone || !box) return;
        box.innerHTML = shell;
        setMember(member);
        finder.current = mount(box, {
          meta,
          member,
          lang: language.current,
          gate: (next) => {
            resume.current = next;
            setMember(null);
            setJoining(true);
          },
        });
      })
      .catch((error) => {
        console.error(error);
        if (!gone) setFailed(true);
      });
    return () => {
      gone = true;
      finder.current?.destroy();
      finder.current = null;
    };
  }, [attempt]);

  async function changeMember(next: Member) {
    setMember(next);
    setJoining(false);
    await finder.current?.setMember(next);
    if (next) resume.current?.();
    resume.current = null;
  }

  return (
    <div className="us-finder">
      <FinderTop
        us
        member={member}
        onJoin={() => setJoining(true)}
        onSignOut={() => ask({ a: "signout" }).then(() => changeMember(null), console.error)}
      />
      {failed && (
        <p className="band us-failed" role="alert">
          <T en="The course list didn’t load. Check your connection and try again." zh="课程列表未能载入，请检查网络后重试。" />{" "}
          <button
            className="btn"
            type="button"
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            <T en="Try again" zh="重试" />
          </button>
        </p>
      )}
      <div ref={root} dangerouslySetInnerHTML={page} />
      <Register open={joining} onClose={() => setJoining(false)} onMember={changeMember} />
    </div>
  );
}
