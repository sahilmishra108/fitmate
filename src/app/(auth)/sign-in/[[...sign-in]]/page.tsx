import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="bg-glow flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <SignIn />
    </div>
  );
}
