import { redirect } from 'next/navigation';

// Sign-up is now merged with sign-in (social login only)
export default function Page() {
  redirect('/sign-in');
}
