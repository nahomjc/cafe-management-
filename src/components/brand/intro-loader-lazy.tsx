"use client";

import dynamic from "next/dynamic";

const IntroLoader = dynamic(
  () => import("@/components/brand/intro-loader").then((m) => m.IntroLoader),
  { ssr: false },
);

type IntroLoaderLazyProps = {
  brandName: string;
  tagline: string;
  scriptLine?: string;
};

/** Deferred GSAP intro — only imported on the customer home route. */
export function IntroLoaderLazy(props: IntroLoaderLazyProps) {
  return <IntroLoader {...props} />;
}