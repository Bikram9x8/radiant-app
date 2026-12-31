"use client";
import { SessionProvider } from "next-auth/react";
import Navbar from "@/components/Navbar";
import { ToastProvider } from "@/components/Toast";
import SkipLink from "@/components/SkipLink";
import PageContent from "@/components/PageContent";

export default function Providers({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal?: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <ToastProvider>
        <SkipLink />
        <Navbar />
        <PageContent>{children}</PageContent>
        {modal}
      </ToastProvider>
    </SessionProvider>
  );
}