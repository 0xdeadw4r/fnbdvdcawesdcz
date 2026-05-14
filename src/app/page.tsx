import { HomeClient } from "@/components/home/HomeClient"
import { fetchSettings } from "@/app/actions"

export const dynamic = 'force-dynamic';

export default async function Home() {
  const settings = await fetchSettings()

  return <HomeClient settings={settings} />
}
