import { redirect } from 'next/navigation'

// Kept so old bookmarks still work: there is one shared login page now.
export default function EmployeeLoginRedirect() {
  redirect('/login')
}
