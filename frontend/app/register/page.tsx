import RegisterForm from "@/components/register-form";

const VALID = ["customer", "engineer", "contractor"] as const;

export const metadata = { title: "Create an account" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const initial = VALID.find((r) => r === role) ?? "customer";
  return <RegisterForm initialRole={initial} />;
}
