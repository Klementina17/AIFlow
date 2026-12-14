import { describe, expect, it } from 'vitest'
import { departments, useCases } from '../src/data/fakeData.js'
import { countByStatus, hoursByDepartment, totalHoursInUse } from '../src/lib/stats.js'

describe('stats helpers', () => {
  it('totalHoursInUse counts only "In use" use cases', () => {
    // In use: uc-1 (3) + uc-5 (5) + uc-8 (6) + uc-9 (1.5) + uc-12 (3.5) = 19
    expect(totalHoursInUse(useCases)).toBe(19)
  })

  it('countByStatus returns all 4 statuses', () => {
    const result = countByStatus(useCases)
    expect(result.map((r) => r.status)).toEqual(['Idea', 'Testing', 'In use', 'Rejected'])
    expect(result.reduce((sum, r) => sum + r.count, 0)).toBe(useCases.length)
  })

  it('hoursByDepartment shows every department, even with 0 hours', () => {
    const result = hoursByDepartment(useCases, departments)
    expect(result).toHaveLength(departments.length)
    expect(result.find((r) => r.department === 'HR').hours).toBe(0)
  })
})

describe('fake data', () => {
  it('has at least 10 use cases in at least 3 departments', () => {
    expect(useCases.length).toBeGreaterThanOrEqual(10)
    const usedDepartments = new Set(useCases.map((uc) => uc.department_id))
    expect(usedDepartments.size).toBeGreaterThanOrEqual(3)
  })
})
