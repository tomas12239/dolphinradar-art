import { NotFoundView } from "@/components/views/CorePagesView";
import { loadMessages } from "@/i18n";

export default async function LocaleNotFound() {
  const messages = await loadMessages("en");
  return <NotFoundView locale="en" messages={messages} />;
}
