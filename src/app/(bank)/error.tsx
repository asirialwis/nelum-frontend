"use client";

import { Button, Card } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Card className="p-8">
      <h1 className="text-xl font-semibold">This page could not load</h1>
      <p className="mt-2 mb-5 text-muted">
        The bank&apos;s systems did not answer. Your money is not affected.
      </p>
      <Button onClick={reset}>Try again</Button>
    </Card>
  );
}
