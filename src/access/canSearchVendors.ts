import type { AccessArgs } from 'payload'
import type { User } from '@/payload-types'

export const canSearchVendors = ({ req: { user } }: AccessArgs<User>) =>
  user?.role === 'admin' || user?.role === 'employee'
