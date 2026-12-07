import type { Metadata } from "next";
import { PaySuccessView } from "@/components/views/CorePagesView";
import { loadMessages } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { ui } = await loadMessages("en");
  return {
    title: { absolute: ui.paySuccess.pageTitle },
    description: ui.paySuccess.pageDescription,
    robots: { index: false, follow: false },
  };
}

export default async function EnPaySuccessPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const [{ orderNo }, messages] = await Promise.all([params, loadMessages("en")]);
  return <PaySuccessView locale="en" messages={messages} orderNo={orderNo} />;
}
