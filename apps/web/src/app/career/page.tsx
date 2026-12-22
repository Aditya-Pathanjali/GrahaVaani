import { redirect } from 'next/navigation';

/** Career predictions live on the predictions page (decision D31). */
export default function Page() {
  redirect('/predictions?area=career');
}
