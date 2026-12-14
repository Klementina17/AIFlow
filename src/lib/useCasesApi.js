// All the database work for "My use cases" lives here, so the pages stay simple.
// Each function either returns the data, or "throws" an error (the page catches it
// and shows a friendly message).
//
// Security reminder: the database protects the data (RLS + guard trigger).
// These functions only ask for what the page needs.

import { supabase } from './supabaseClient.js'

// The columns we read for a use case.
const COLUMNS =
  'id, user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, created_at, updated_at'

// Only these fields come from the employee's form.
// status and manager_comment are NEVER sent from here: the database sets
// status to "Idea" for new rows, and only a manager may change them.
function formToRow(values) {
  return {
    title: values.title.trim(),
    problem: values.problem.trim(),
    ai_tool: values.ai_tool,
    department_id: values.department_id,
    hours_saved_per_week: Number(values.hours_saved_per_week),
  }
}

// The logged-in user's own use cases, newest first.
// We filter by user_id because RLS lets a manager read everyone's rows,
// and this page should only ever show your own.
export async function fetchMyUseCases(userId) {
  const { data, error } = await supabase
    .from('use_cases')
    .select(COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

// One of your own use cases, or null if it does not exist or is not yours.
export async function fetchMyUseCase(id, userId) {
  const { data, error } = await supabase
    .from('use_cases')
    .select(COLUMNS)
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle()
  // "22P02" = the id in the address is not a valid uuid. Treat it as "not found".
  if (error?.code === '22P02') return null
  if (error) throw error
  return data
}

// Create a new use case for the logged-in user.
export async function createUseCase(values, userId) {
  const { error } = await supabase.from('use_cases').insert({ ...formToRow(values), user_id: userId })
  if (error) throw error
}

// Update the form fields of a use case.
// .select('id') gives back the changed rows, so we can notice when nothing
// was changed (for example, RLS hid the row).
export async function updateUseCase(id, values) {
  const { data, error } = await supabase.from('use_cases').update(formToRow(values)).eq('id', id).select('id')
  if (error) throw error
  if (!data || data.length === 0) throw new Error('not found')
}

// Delete a use case. Same .select('id') trick as above.
export async function deleteUseCase(id) {
  const { data, error } = await supabase.from('use_cases').delete().eq('id', id).select('id')
  if (error) throw error
  if (!data || data.length === 0) throw new Error('not found')
}

// All departments, sorted by name (for the dropdown).
export async function fetchDepartments() {
  const { data, error } = await supabase.from('departments').select('id, name').order('name')
  if (error) throw error
  return data ?? []
}

// Checks the form before saving. Returns an error message, or '' when all is fine.
export function validateUseCase(values) {
  if (!values.title.trim()) return 'Please enter a title.'
  if (!values.problem.trim()) return 'Please describe the problem it solves.'
  if (!values.department_id) return 'Please choose a department.'
  const hours = values.hours_saved_per_week
  if (String(hours).trim() === '' || Number.isNaN(Number(hours)) || Number(hours) < 0) {
    return 'Hours saved per week must be a number, 0 or more.'
  }
  return ''
}

// Turns a database error into a short, friendly message.
export function friendlyDbError(error) {
  const message = error?.message ?? ''
  if (message.includes('Failed to fetch')) {
    return 'Could not reach the server. Check your internet connection and try again.'
  }
  if (message.includes('JWT')) {
    return 'Your session has expired. Please log in again.'
  }
  if (message === 'not found') {
    return 'This use case was not found. It may have been deleted already.'
  }
  return 'Something went wrong. Please try again.'
}
