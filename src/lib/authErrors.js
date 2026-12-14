// Turns Supabase's technical error messages into short, friendly ones.
export function friendlyAuthError(error) {
  const message = error?.message ?? ''

  if (message.includes('Invalid login credentials')) {
    return 'Wrong email or password.'
  }
  if (message.includes('already registered')) {
    return 'This email already has an account. Try logging in instead.'
  }
  if (message.toLowerCase().includes('password')) {
    return 'Password must be at least 6 characters.'
  }
  if (message.includes('Failed to fetch')) {
    return 'Could not reach the server. Check your internet connection and try again.'
  }
  return `Something went wrong: ${message || 'unknown error'}`
}
