"use client";

import { useLayoutEffect, useRef, type ComponentProps } from "react";

/**
 * A video that pauses when the visitor leaves the page. Next keeps the page
 * they left in the background, so it would play on unseen.
 */
export function Video(props: ComponentProps<"video">) {
  const ref = useRef<HTMLVideoElement>(null);
  useLayoutEffect(() => {
    const video = ref.current;
    return () => video?.pause();
  }, []);
  return <video ref={ref} {...props} />;
}
