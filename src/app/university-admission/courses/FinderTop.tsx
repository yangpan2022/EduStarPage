import Link from "next/link";
import { T } from "@/components/T";
import type { Member } from "./Register";

/** Switches between the two finders, and shows who is signed in. */
export default function FinderTop({
  us = false,
  member,
  onJoin,
  onSignOut,
}: {
  us?: boolean;
  member: Member | undefined;
  onJoin: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className="finder-top band">
      <nav aria-label="Course finders">
        <Link href="/university-admission/courses/" aria-current={us ? undefined : "page"}>
          <T en="Singapore, Hong Kong, UK, Australia" zh="新加坡、香港、英国、澳大利亚" />
        </Link>
        <Link href="/university-admission/us-courses/" aria-current={us ? "page" : undefined}>
          <T en="United States" zh="美国" />
        </Link>
      </nav>
      {member !== undefined && (
        <div className="who">
          {member ? (
            <>
              <span>{member.name}</span>
              <button type="button" onClick={onSignOut}>
                <T en="Sign out" zh="退出登录" />
              </button>
            </>
          ) : (
            <button type="button" onClick={onJoin}>
              <T en="Register or sign in" zh="注册或登录" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
