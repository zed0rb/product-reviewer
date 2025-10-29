export type Role = 'user' | 'administrator'

export type User = {
  id: string
  email: string
  emailVisibility?: boolean
  verified?: boolean
  name?: string
  avatar?: string
  role: Role
  created?: string
  updated?: string
}

export type AuthResponse = {
  token: string
  record: User
}