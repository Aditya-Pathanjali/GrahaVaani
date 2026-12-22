import { redirect } from 'next/navigation';

/** Marriage predictions live on the predictions page (decision D31). */
export default function Page() {
  redirect('/predictions?area=marriage');
}
