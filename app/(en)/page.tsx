import { HomeView } from "@/components/views/HomeView";
import { loadMessages } from "@/i18n";

export default async function EnHomePage() {
  const messages = await loadMessages("en");
  return <HomeView locale="en" messages={messages} />;
}
