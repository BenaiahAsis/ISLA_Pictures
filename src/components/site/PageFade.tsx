import { ViewTransition, type ReactNode } from "react";

/**
 * Soft crossfade when a page is entered or left through a <Link>.
 * Wrap each page's content (not the layout: layouts never enter or exit).
 * Styles: `.page-fade` view-transition rules in globals.css.
 */
export function PageFade({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="none">
      {children}
    </ViewTransition>
  );
}
