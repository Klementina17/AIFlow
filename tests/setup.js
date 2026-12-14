// Adds extra checks like toBeInTheDocument() to tests.
import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Remove the page shown by one test before the next test starts.
afterEach(() => {
  cleanup()
})
