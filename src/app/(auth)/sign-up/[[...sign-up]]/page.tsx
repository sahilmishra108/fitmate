import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="bg-glow flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <SignUp />
    </div>
  );
}
