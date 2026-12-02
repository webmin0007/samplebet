import { Suspense } from 'react';
import { RegisterForm } from '@/components/RegisterForm';

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-white">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
