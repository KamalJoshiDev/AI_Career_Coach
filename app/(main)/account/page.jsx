import { requireOnboarding } from "@/lib/require-onboarding";
import { getAccount } from "@/actions/account";
import PageHeader from "@/components/page-header";
import AccountPanel from "./_components/account-panel";

export default async function AccountPage() {
  await requireOnboarding();
  const account = await getAccount();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Settings"
        title="Account"
        description="Your data, your reminders and your usage."
      />
      <AccountPanel account={account} />
    </div>
  );
}
