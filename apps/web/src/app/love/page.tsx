import { redirect } from 'next/navigation';

/** Love predictions live on the predictions page (decision D31). */
export default function Page() {
  redirect('/predictions?area=love');
}
