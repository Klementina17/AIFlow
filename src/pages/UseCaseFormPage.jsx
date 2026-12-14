import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Card from '../components/ui/Card.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import UseCaseForm from '../components/UseCaseForm.jsx'
import { useCases } from '../data/fakeData.js'

// One page for both "new" and "edit". If the address has an id, we edit.
export default function UseCaseFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const useCase = isEdit ? useCases.find((uc) => uc.id === id) : undefined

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

      <Card>
        {isEdit && !useCase ? (
          <p className="p-8 text-zinc-400">This use case was not found.</p>
        ) : (
          <UseCaseForm useCase={useCase} />
        )}
      </Card>
    </div>
  )
}
