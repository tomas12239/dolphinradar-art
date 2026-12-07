import { NotFoundView } from "@/components/views/CorePagesView";
import { loadMessages } from "@/i18n";

export default async function EnNotFound() {
  const messages = await loadMessages("en");
  return <NotFoundView locale="en" messages={messages} />;
}
