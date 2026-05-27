import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { db } from '../firebase/config'
import {
  doc, getDoc, getDocs, collection, query, where,
  updateDoc, addDoc, serverTimestamp, orderBy
} from 'firebase/firestore'
import {
  ArrowLeft, Dog, Trash2, CheckCircle, AlertTriangle,
  Bell, DollarSign, Phone, Mail, Building, Key,
  Calendar, Clock, User, ExternalLink, Edit3
} from 'lucide-react'
import { format } from 'date-fns'
import { SERVICE_LABELS, SQUARE_PAYMENT_LINKS } from '../utils/constants'

function Section({ title, icon, children }) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
        {icon}
        <h3 className="font-bold text-brand-dark">{title}</h3>
      </div>
      {children}
    </div>
  )
}

function InfoRow({ label, value }) {
  if (!value) return null
  return (
    <div className="flex justify-between items-start py-1.5 border-b border-gray-50 last:border-0 gap-4">
      <span className="text-gray-500 text-sm flex-shrink-0">{label}</span>
      <span className="text-gray-800 text-sm font-medium text-right">{value}</span>
    </div>
  )
}

export default function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [customer, setCustomer] = useState(null)
  const [dog, setDog] = useState(null)
  const [completions, setCompletions] = useState([])
  const [note, setNote] = useState('')
  const [addingNote, setAddingNote] = useState(false)
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    const snap = await getDoc(doc(db, 'customers', id))
    if (!snap.exists()) { navigate('/admin'); return }
    setCustomer({ id: snap.id, ...snap.data() })

    const dogSnap = await getDocs(query(collection(db, 'dogs'), where('customerId', '==', id)))
    if (!dogSnap.empty) setDog({ id: dogSnap.docs[0].id, ...dogSnap.docs[0].data() })

    const compSnap = await getDocs(
      query(collection(db, 'completions'), where('customerId', '==', id), orderBy('completedAt', 'desc'))
    )
    setCompletions(compSnap.docs.map((d) => ({ id: d.id, ...d.data() })))
    setLoading(false)
  }

  useEffect(() => { loadData() }, [id])

  const updateCustomer = async (fields) => {
    await updateDoc(doc(db, 'customers', id), fields)
    setCustomer((c) => ({ ...c, ...fields }))
  }

  const logCompletion = async (type) => {
    await addDoc(collection(db, 'completions'), {
      customerId: id,
      customerName: customer.fullName,
      type,
      completedAt: serverTimestamp(),
      note: '',
    })
    await loadData()
  }

  const addNote = async () => {
    if (!note.trim()) return
    setAddingNote(true)
    await addDoc(collection(db, 'completions'), {
      customerId: id,
      customerName: customer.fullName,
      type: 'note',
      note: note.trim(),
      completedAt: serverTimestamp(),
    })
    setNote('')
    setAddingNote(false)
    await loadData()
  }

  const cyclePayment = async () => {
    const next = { paid: 'unpaid', unpaid: 'pending', pending: 'paid' }
    const newStatus = next[customer.paymentStatus || 'unpaid']
    await updateCustomer({ paymentStatus: newStatus })
  }

  const cycleApproval = async () => {
    const next = { pending: 'approved', approved: 'rejected', rejected: 'pending' }
    const newStatus = next[customer.approvalStatus || 'pending']
    await updateCustomer({ approvalStatus: newStatus, active: newStatus === 'approved' })
  }

  const payLinkMap = {
    trash_weekly: SQUARE_PAYMENT_LINKS.trash_weekly,
    trash_monthly: SQUARE_PAYMENT_LINKS.trash_monthly,
    dog_am: SQUARE_PAYMENT_LINKS.dog_am,
    dog_pm: SQUARE_PAYMENT_LINKS.dog_pm,
    dog_both: SQUARE_PAYMENT_LINKS.dog_both,
    combo_one_walk: SQUARE_PAYMENT_LINKS.combo_one_walk,
    combo_am_pm: SQUARE_PAYMENT_LINKS.combo_am_pm,
    combo_monthly: SQUARE_PAYMENT_LINKS.combo_monthly,
  }

  const completionTypeLabel = {
    am_walk: '🌅 AM Walk completed',
    pm_walk: '🌙 PM Walk completed',
    trash: '🗑️ Trash picked up',
    issue: '⚠️ Issue reported',
    notified: '📱 Customer notified',
    note: '📝 Note added',
    arrived: '📍 Arrived at property',
    departed: '👋 Departed property',
    walk_started: '🐕 Walk started',
    walk_ended: '🏁 Walk ended',
  }

  if (loading) {
    return <div className="flex-1 flex items-center justify-center text-gray-400">Loading...</div>
  }

  if (!customer) return null

  const payBadgeCfg = { paid: 'badge-green', unpaid: 'badge-red', pending: 'badge-yellow' }
  const approvalCfg = { approved: 'badge-green', pending: 'badge-yellow', rejected: 'badge-red' }

  return (
    <div className="flex-1 bg-gray-50 pb-16">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-4xl mx-auto">
          <Link to="/admin" className="flex items-center gap-2 text-brand-teal text-sm font-medium mb-3 hover:underline">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-black text-brand-dark">{customer.fullName}</h1>
              <p className="text-gray-500 text-sm">
                {customer.apartmentCommunity} — Unit {customer.unitNumber}
                {customer.buildingNumber ? ` (${customer.buildingNumber})` : ''}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={cycleApproval} className={`${approvalCfg[customer.approvalStatus] || 'badge-gray'} cursor-pointer hover:opacity-80 px-3 py-1 text-sm`}>
                {customer.approvalStatus || 'pending'}
              </button>
              <button onClick={cyclePayment} className={`${payBadgeCfg[customer.paymentStatus] || 'badge-red'} cursor-pointer hover:opacity-80 px-3 py-1 text-sm`}>
                💰 {customer.paymentStatus || 'unpaid'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
        {/* Arrival / Departure Timestamps */}
        <div className="card border border-cyan-100">
          <h3 className="font-bold text-brand-dark mb-3">📍 Arrival &amp; Departure</h3>
          <p className="text-xs text-gray-500 mb-3">Tap to timestamp when you arrive or leave the property.</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => logCompletion('arrived')} className="bg-cyan-50 border border-cyan-200 text-cyan-700 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-cyan-100 transition-colors">
              📍 Arrived at Property
            </button>
            <button onClick={() => logCompletion('departed')} className="bg-violet-50 border border-violet-200 text-violet-700 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-violet-100 transition-colors">
              👋 Departed Property
            </button>
          </div>
        </div>

        {/* Service Completion Actions */}
        <div className="card border border-teal-100">
          <h3 className="font-bold text-brand-dark mb-4">Mark Service Completed</h3>
          <div className="flex flex-wrap gap-2">
            {['dog_walking', 'combo'].includes(customer.serviceType) && (
              <>
                <button onClick={() => logCompletion('walk_started')} className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-green-100 transition-colors">
                  🐕 Walk Started
                </button>
                <button onClick={() => logCompletion('walk_ended')} className="bg-orange-50 border border-orange-200 text-orange-700 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-orange-100 transition-colors">
                  🏁 Walk Ended
                </button>
                <button onClick={() => logCompletion('am_walk')} className="bg-amber-50 border border-amber-200 text-amber-700 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-amber-100 transition-colors">
                  🌅 AM Walk Done
                </button>
                <button onClick={() => logCompletion('pm_walk')} className="bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-indigo-100 transition-colors">
                  🌙 PM Walk Done
                </button>
              </>
            )}
            {['trash_valet', 'combo'].includes(customer.serviceType) && (
              <button onClick={() => logCompletion('trash')} className="bg-teal-50 border border-teal-200 text-teal-700 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-teal-100 transition-colors">
                🗑️ Trash Picked Up
              </button>
            )}
            <button onClick={() => logCompletion('issue')} className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-red-100 transition-colors">
              ⚠️ Issue Reported
            </button>
            <button onClick={() => logCompletion('notified')} className="bg-purple-50 border border-purple-200 text-purple-700 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-purple-100 transition-colors">
              📱 Notified Customer
            </button>
          </div>

          {/* Add note */}
          <div className="mt-4 flex gap-2">
            <input
              className="input-field flex-1 text-sm"
              placeholder="Add a note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addNote()}
            />
            <button onClick={addNote} disabled={addingNote || !note.trim()} className="btn-primary py-2 px-4 text-sm disabled:opacity-50">
              Add
            </button>
          </div>
        </div>

        {/* Payment Link */}
        {payLinkMap[customer.packageChoice] && (
          <div className="card border border-green-100 flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="font-semibold text-brand-dark">Payment Link</p>
              <p className="text-sm text-gray-500">Send this Square link to the customer</p>
            </div>
            <a
              href={payLinkMap[customer.packageChoice]}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary flex items-center gap-2 text-sm py-2"
            >
              <ExternalLink size={14} /> Open Square Link
            </a>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-5">
          {/* Customer Info */}
          <Section title="Customer Info" icon={<User size={18} className="text-brand-teal" />}>
            <InfoRow label="Phone" value={customer.phone} />
            <InfoRow label="Email" value={customer.email} />
            <InfoRow label="Preferred Contact" value={customer.preferredContact} />
            <InfoRow label="Gate Code / Access" value={customer.gateCode} />
            <InfoRow label="Emergency Contact" value={customer.emergencyContactName} />
            <InfoRow label="Emergency Phone" value={customer.emergencyContactPhone} />
          </Section>

          {/* Service Info */}
          <Section title="Service Details" icon={<Calendar size={18} className="text-brand-teal" />}>
            <InfoRow label="Service Type" value={SERVICE_LABELS[customer.serviceType]} />
            <InfoRow label="Package" value={customer.packageChoice?.replace(/_/g, ' ')} />
            <InfoRow label="Start Date" value={customer.startDate} />
            <InfoRow label="Walk Days" value={customer.walkDays?.join(', ')} />
            <InfoRow label="AM Walk" value={customer.walkAM ? 'Yes' : null} />
            <InfoRow label="PM Walk" value={customer.walkPM ? 'Yes' : null} />
            <InfoRow label="Notes" value={customer.serviceNotes} />
          </Section>
        </div>

        {/* Dog Profile */}
        {dog && (
          <Section title={`Dog Profile — ${dog.dogName}`} icon={<Dog size={18} className="text-pink-500" />}>
            <div className="grid sm:grid-cols-2 gap-x-8">
              <div>
                <InfoRow label="Name" value={dog.dogName} />
                <InfoRow label="Breed" value={dog.dogBreed} />
                <InfoRow label="Size" value={dog.dogSize} />
                <InfoRow label="Age" value={dog.dogAge} />
                <InfoRow label="Temperament" value={dog.dogTemperament} />
              </div>
              <div>
                <InfoRow label="Leash Location" value={dog.leashLocation} />
                <InfoRow label="Feeding Notes" value={dog.feedingNotes} />
                <InfoRow label="Medical Concerns" value={dog.medicalConcerns} />
                <InfoRow label="Behavior Concerns" value={dog.behaviorConcerns} />
                <InfoRow label="Vet Contact" value={dog.vetContact} />
              </div>
            </div>
          </Section>
        )}

        {/* Activity Log */}
        <Section title="Activity Log" icon={<Clock size={18} className="text-gray-400" />}>
          {completions.length === 0 ? (
            <p className="text-gray-400 text-sm">No activity logged yet.</p>
          ) : (
            <div className="space-y-2">
              {completions.map((c) => (
                <div key={c.id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className="flex-1">
                    <span className="text-sm font-medium text-gray-700">
                      {completionTypeLabel[c.type] || c.type}
                    </span>
                    {c.note && <p className="text-sm text-gray-500 mt-0.5">{c.note}</p>}
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {c.completedAt?.toDate ? format(c.completedAt.toDate(), 'MMM d, h:mm a') : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </div>
  )
}
