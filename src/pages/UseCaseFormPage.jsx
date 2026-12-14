import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2, Lock, MessageSquare } from 'lucide-react'
import Badge from '../components/ui/Badge.jsx'
import Card from '../components/ui/Card.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import UseCaseForm from '../components/UseCaseForm.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { fetchMyUseCase } from '../lib/useCasesApi.js'

// One page for both "new" and "edit". If the address has an id, we edit.
export default function UseCaseFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { user } = useAuth()
  const userId = user?.id

  // What we loaded, and for WHICH id, so we never show an old use case.
  // status: 'ready' | 'notFound' | 'error'
  const [loaded, setLoaded] = useState({ id: null, status: null, useCase: null })

  useEffect(() => {
    if (!isEdit || !userId) return
    let ignore = false
    fetchMyUseCase(id, userId)
      .then((useCase) => {
        if (!ignore) setLoaded({ id, status: useCase ? 'ready' : 'notFound', useCase })
      })
      .catch(() => {
        if (!ignore) setLoaded({ id, status: 'error', useCase: null })
      })
    return () => {
      ignore = true
    }
  }, [id, isEdit, userId])

  // For "new" we are ready at once. For "edit" we wait until this id is loaded.
  const status = !isEdit ? 'ready' : loaded.id === id ? loaded.status : 'loading'
  const useCase = isEdit && loaded.id === id ? loaded.useCase : undefined

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/my-use-cases"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to my use cases
      </Link>

      <PageHeader
        title={isEdit ? 'Edit use case' : 'New use case'}
        description={
          isEdit
            ? 'Update the details of your use case.'
            : 'Describe how you use AI at work. New use cases start as "Idea".'
        }
      />

      {/* Status and manager comment: shown, but only a manager can change them. */}
      {status === 'ready' && useCase && (
        <Card className="mb-6 p-5">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-medium text-zinc-300">Status</span>
            <Badge status={useCase.status} />
            <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-zinc-500">
              <Lock className="h-3.5 w-3.5" />
              Only a manager can change the status and comment
            </span>
          </div>
          <div className="mt-4 flex gap-3 text-sm">
            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
            <div>
              <p className="font-medium text-zinc-300">Manager comment</p>
              <p className="mt-0.5 break-words text-zinc-400">
                {useCase.manager_comment || 'No comment yet.'}
              </p>
            </div>
          </div>
        </Card>
      )}

      <Card>
        {status === 'loading' && (
          <p className="flex items-center justify-center gap-3 p-8 text-sm text-zinc-400">
            <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
            Loading the use case…
          </p>
        )}
        {status === 'notFound' && (
          <p className="p-8 text-zinc-400">This use case was not found.</p>
        )}
        {status === 'error' && (
          <p role="alert" className="p-8 text-rose-300">
            Could not load this use case. Check your internet connection and refresh the page.
          </p>
        )}
        {/* key: a fresh, empty form when switching between "new" and an "edit" address. */}
        {status === 'ready' && <UseCaseForm key={id ?? 'new'} useCase={useCase} />}
      </Card>
    </div>
  )
}
