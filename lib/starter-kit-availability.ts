import { getStarterBinding } from "@/lib/recovery/binding";

export async function isStarterKitAvailable() {
  return (await getStarterBinding()?.ready()) ?? false;
}
