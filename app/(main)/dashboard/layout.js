import { BarLoader } from "react-spinners";
import { Suspense } from "react";
import PageHeader from "@/components/page-header";

export default function Layout({ children }) {
  return (
    <div>
      <PageHeader
        eyebrow="Market intelligence"
        title="Industry Insights"
        description="Salaries, growth and in-demand skills for your industry, refreshed every week."
      />
      <Suspense
        fallback={<BarLoader className="mt-4" width={"100%"} color="gray" />}
      >
        {children}
      </Suspense>
    </div>
  );
}
