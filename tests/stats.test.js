import { describe, expect, it } from 'vitest'
import { aiToolUsage, countByStatus, hoursByDepartment, totalHoursInUse } from '../src/lib/stats.js'

// A small, made-up list of use cases, written right here so the tests are easy to follow.
const departments = [
  { id: 'dep-finance', name: 'Finance' },
  { id: 'dep-hr', name: 'HR' },
  { id: 'dep-sales', name: 'Sales' },
]

const useCases = [
  { status: 'In use', hours_saved_per_week: 3, department_id: 'dep-sales', ai_tool: 'Claude' },
  { status: 'In use', hours_saved_per_week: 1.5, department_id: 'dep-finance', ai_tool: 'ChatGPT' },
  { status: 'In use', hours_saved_per_week: 2, department_id: 'dep-sales', ai_tool: 'Claude' },
  { status: 'Testing', hours_saved_per_week: 10, department_id: 'dep-hr', ai_tool: 'Claude' },
  { status: 'Idea', hours_saved_per_week: 4, department_id: 'dep-hr', ai_tool: 'Gemini' },
  { status: 'Rejected', hours_saved_per_week: 8, department_id: 'dep-finance', ai_tool: 'ChatGPT' },
]

describe('totalHoursInUse', () => {
  it('counts only "In use" use cases', () => {
    // 3 + 1.5 + 2 = 6.5 (the Testing, Idea and Rejected hours are ignored)
    expect(totalHoursInUse(useCases)).toBe(6.5)
  })

  it('adds hours sent as text as numbers, not joined text', () => {
    const rows = [
      { status: 'In use', hours_saved_per_week: '2' },
      { status: 'In use', hours_saved_per_week: '3.5' },
    ]
    expect(totalHoursInUse(rows)).toBe(5.5)
  })

  it('gives 0 for an empty list', () => {
    expect(totalHoursInUse([])).toBe(0)
  })
})

describe('countByStatus', () => {
  it('counts every status, and the counts add up to all use cases', () => {
    expect(countByStatus(useCases)).toEqual([
      { status: 'Idea', count: 1 },
      { status: 'Testing', count: 1 },
      { status: 'In use', count: 3 },
      { status: 'Rejected', count: 1 },
    ])
  })

  it('shows all 4 statuses with 0 for an empty list', () => {
    expect(countByStatus([]).map((row) => row.count)).toEqual([0, 0, 0, 0])
  })
})

describe('hoursByDepartment', () => {
  it('counts only "In use", lists every department, most hours first', () => {
    expect(hoursByDepartment(useCases, departments)).toEqual([
      { department: 'Sales', hours: 5 },
      { department: 'Finance', hours: 1.5 },
      { department: 'HR', hours: 0 },
    ])
  })

  it('sorts departments with the same hours by name', () => {
    const result = hoursByDepartment([], departments)
    expect(result.map((row) => row.department)).toEqual(['Finance', 'HR', 'Sales'])
    expect(result.every((row) => row.hours === 0)).toBe(true)
  })

  it('skips a use case with a missing department', () => {
    const rows = [...useCases, { status: 'In use', hours_saved_per_week: 7, department_id: null }]
    const total = hoursByDepartment(rows, departments).reduce((sum, row) => sum + row.hours, 0)
    expect(total).toBe(6.5)
  })
})

describe('aiToolUsage', () => {
  it('counts every status and puts the most used tool first', () => {
    const result = aiToolUsage(useCases)
    expect(result).toHaveLength(5)
    expect(result[0]).toEqual({ tool: 'Claude', count: 3 })
    expect(result[1]).toEqual({ tool: 'ChatGPT', count: 2 })
  })

  it('shows all 5 tools with 0 for an empty list', () => {
    expect(aiToolUsage([]).map((row) => row.count)).toEqual([0, 0, 0, 0, 0])
  })
})
