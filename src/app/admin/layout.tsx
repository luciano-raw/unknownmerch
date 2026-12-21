import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { AdminShell } from "@/components/admin/admin-shell"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await currentUser()

  if (!user) {
    redirect("/sign-in")
  }

  const email = user.primaryEmailAddress?.emailAddress
  const role = user.publicMetadata?.role as string | undefined

  if (email !== "luciano.raw04@gmail.com" && role !== "admin") {
    redirect("/")
  }

  return <AdminShell>{children}</AdminShell>
}
