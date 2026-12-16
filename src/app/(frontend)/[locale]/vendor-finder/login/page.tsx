import { redirect } from 'next/navigation'

// Kept so old bookmarks still work: everyone signs in on the admin login page,
// and employees are forwarded from there to /vendor-finder (see middleware).
export default function EmployeeLoginRedirect() {
  redirect('/admin/login')
}
