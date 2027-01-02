import { ViewTransition, type ReactNode } from "react";

/**
 * The page's content. Going to another page through a Link fades the old one
 * out and lifts the new one in, while the header stays put. The motion is in
 * globals.css. React skips it if an element wraps this, so keep it at the top
 * level of the page.
 */
export function Main({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main>{children}</main>
    </ViewTransition>
  );
}
