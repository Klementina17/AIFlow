// Small helper functions that turn the use case list into numbers.
// They only do math, with no screen parts, so they are easy to test.

import { AI_TOOLS, STATUSES } from '../data/options.js'

// Total hours saved per week, counting ONLY use cases with status "In use".
export function totalHoursInUse(useCases) {
  return useCases
    .filter((uc) => uc.status === 'In use')
    .reduce((sum, uc) => sum + Number(uc.hours_saved_per_week), 0)
}

// How many use cases have each status. All 4 statuses appear, even with 0.
// Example result: [{ status: 'Idea', count: 3 }, ...]
export function countByStatus(useCases) {
  return STATUSES.map((status) => ({
    status,
    count: useCases.filter((uc) => uc.status === status).length,
  }))
}

// Hours saved per week by department, counting ONLY "In use".
// Every department appears, even with 0 hours. Most hours first;
// when two departments have the same hours, they are sorted by name.
// A use case with a missing or unknown department is simply not counted.
export function hoursByDepartment(useCases, departments) {
  return departments
    .map((dep) => ({
      department: dep.name,
      hours: totalHoursInUse(useCases.filter((uc) => uc.department_id === dep.id)),
    }))
    .sort((a, b) => b.hours - a.hours || a.department.localeCompare(b.department))
}

// How often each AI tool is used, highest first.
export function aiToolUsage(useCases) {
  return AI_TOOLS.map((tool) => ({
    tool,
    count: useCases.filter((uc) => uc.ai_tool === tool).length,
  })).sort((a, b) => b.count - a.count)
}

// Turn a department id into its name.
export function getDepartmentName(departmentId, departments) {
  const dep = departments.find((d) => d.id === departmentId)
  return dep ? dep.name : 'Unknown'
}

// Turn a user id into the person's full name.
export function getAuthorName(userId, profiles) {
  const person = profiles.find((p) => p.id === userId)
  return person ? person.full_name : 'Unknown'
}

// Show hours nicely: 3 -> "3", 1.5 -> "1.5".
export function formatHours(hours) {
  return Number(hours).toLocaleString('en-US', { maximumFractionDigits: 2 })
}

// Show a date nicely: "2026-11-02T09:00:00Z" -> "2 Nov 2026".
export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
