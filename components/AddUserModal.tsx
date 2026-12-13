'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createUser } from '@/app/users/actions'
import { useActionFeedback } from '@/components/ActionFeedback'

type Branch = { id: number; name: string }

export default function AddUserModal({ branches }: { branches: Branch[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [temporaryPassword, setTemporaryPassword] = useState('')
  const [copied, setCopied] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [middleName, setMiddleName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [contact, setContact] = useState('')
  const [branchId, setBranchId] = useState('')
  const router = useRouter()
  const { showSuccess } = useActionFeedback()

  const resetForm = () => {
    setFirstName('')
    setMiddleName('')
    setLastName('')
    setEmail('')
    setContact('')
    setBranchId('')
    setError('')
    setTemporaryPassword('')
    setCopied(false)
  }

  const closeModal = () => {
    if (loading) return
    setIsOpen(false)
    resetForm()
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setTemporaryPassword('')
    setCopied(false)
    const result = await createUser({
      first_name: firstName,
      middle_name: middleName,
      last_name: lastName,
      email,
      contact,
      primary_branch_id: branchId ? Number(branchId) : null,
    })
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    if ('temporaryPassword' in result && result.temporaryPassword) {
      setTemporaryPassword(result.temporaryPassword)
    }
    router.refresh()
    showSuccess('Assistant Coach account created. A temporary password is ready to copy.')
  }

  const copyTemporaryPassword = async () => {
    try {
      await navigator.clipboard.writeText(temporaryPassword)
      setCopied(true)
    } catch {
      setError('Could not copy automatically. Select and copy the password manually.')
    }
  }

  const inputClass = 'w-full h-10 px-3 border border-gray-200 rounded-lg text-[13px] text-gray-900 placeholder:text-gray-400 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/10'

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gray-800 sm:w-auto">
        <span aria-hidden="true">+</span> Add user
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="add-user-title" className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7">
            <button type="button" onClick={closeModal} disabled={loading} aria-label="Close" className="absolute right-5 top-5 text-xl leading-none text-gray-400 hover:text-black disabled:cursor-not-allowed disabled:opacity-50">×</button>
            <h2 id="add-user-title" className="mb-5 text-lg font-semibold text-gray-950">{temporaryPassword ? 'Assistant Coach account created' : 'Create Assistant Coach account'}</h2>

            {temporaryPassword ? (
              <div className="space-y-4">
                <label className="block text-xs font-medium text-gray-700">Temporary password
                  <input readOnly value={temporaryPassword} type="text" className={`${inputClass} mt-1.5 font-mono`} onFocus={(event) => event.currentTarget.select()} />
                </label>
                {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button type="button" onClick={closeModal} className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Done</button>
                  <button type="button" onClick={copyTemporaryPassword} className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">{copied ? 'Copied' : 'Copy password'}</button>
                </div>
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block text-xs font-medium text-gray-700">First name
                  <input value={firstName} onChange={(event) => setFirstName(event.target.value)} required autoComplete="given-name" className={`${inputClass} mt-1.5`} />
                </label>
                <label className="block text-xs font-medium text-gray-700">Middle name
                  <input value={middleName} onChange={(event) => setMiddleName(event.target.value)} placeholder="Optional" autoComplete="additional-name" className={`${inputClass} mt-1.5`} />
                </label>
                <label className="block text-xs font-medium text-gray-700">Last name
                  <input value={lastName} onChange={(event) => setLastName(event.target.value)} required autoComplete="family-name" className={`${inputClass} mt-1.5`} />
                </label>
              </div>
              <label className="block text-xs font-medium text-gray-700">Login email
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" className={`${inputClass} mt-1.5`} />
              </label>
              <label className="block text-xs font-medium text-gray-700">Contact number
                <input type="tel" value={contact} onChange={(event) => setContact(event.target.value)} required autoComplete="tel" className={`${inputClass} mt-1.5`} />
              </label>
              <label className="block text-xs font-medium text-gray-700">Primary branch
                <div className="relative mt-1.5">
                  <select required value={branchId} onChange={(event) => setBranchId(event.target.value)} className={`${inputClass} appearance-none bg-white pr-10`}>
                    <option value="">Select a primary branch</option>
                    {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                  </select>
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-700">
                    <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </label>

              {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button type="button" onClick={closeModal} disabled={loading} className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={loading} className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50">{loading ? 'Creating…' : 'Create account'}</button>
              </div>
            </form>
            )}
          </section>
        </div>
      )}
    </>
  )
}
