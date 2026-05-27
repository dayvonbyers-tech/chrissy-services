import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { db } from '../firebase/config'
import { useAuth } from '../contexts/AuthContext'
import {
  collection, onSnapshot, doc, updateDoc, query, orderBy, getDocs
} from 'firebase/firestore'
import {
  Dog, Trash2, Users, CheckCircle, DollarSign, LogOut,
  Filter, Download, Bell, Calendar, Clock, AlertTriangle, Eye
} from 'lucide-react'
import { format } from 'date-fns'
import { SERVICE_LABELS, PAYMENT_STATUS, APPROVAL_STATUS } from '../utils/constants'

function StatCard({ icon, label, value, color = 'text-brand-teal' }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`${color} bg-opacity-10 rounded-xl p-3 bg-gray-50`}>{icon}</div>
      <div>
        <div className="text-2xl font-black text-brand-dark">{value}</div>
        <div className="text-xs text-gray-500 font-medium">{label}</div>
      </div>
    </div>
  )
}

function PaymentBadge({ status, customerId, isDemo }) {
  const cycle = async () => {
    if (isDemo) return
    const next = { paid: 'unpaid', unpaid: 'pending', pending: 'paid' }
    await updateDoc(doc(db, 'customers', customerId), { paymentStatus: next[status] || 'unpaid' })
  }

  const cfg = {
    paid: 'badge-green',
    unpaid: 'badge-red',
    pending: 'badge-yellow',
  }
  return (
    <button onClick={cycle} className={`${cfg[status] || 'badge-gray'} cursor-pointer hover:opacity-80`} title="Click to cycle status">
      {status || 'unpaid'}
    </button>
  )
}

function ApprovalBadge({ status, customerId, isDemo }) {
  const cycle = async () => {
    if (isDemo) return
    const next = { pending: 'approved', approved: 'rejected', rejected: 'pending' }
    const newStatus = next[status] || 'pending'
    await updateDoc(doc(db, 'customers', customerId), {
      approvalStatus: newStatus,
      active: newStatus === 'approved',
    })
  }
  const cfg = { pending: 'badge-yellow', approved: 'badge-green', rejected: 'badge-red' }
  return (
    <button onClick={cycle} className={`${cfg[status] || 'badge-gray'} cursor-pointer hover:opacity-80`} title="Click to cycle approval">
      {status || 'pending'}
    </button>
  )
}

function exportCSV(customers) {
  const headers = [
    'Name', 'Phone', 'Email', 'Community', 'Unit', 'Service',
    'Package', 'Payment', 'Approval', 'Start Date', 'Created'
  ]
  const rows = customers.map((c) => [
    c.fullName, c.phone, c.email, c.apartmentCommunity,
    `${c.buildingNumber || ''} ${c.unitNumber}`.trim(),
    SERVICE_LABELS[c.serviceType] || c.serviceType,
    c.packageChoice, c.paymentStatus, c.approvalStatus,
    c.startDate,
    c.createdAt?.toDate ? format(c.createdAt.toDate(), 'MM/dd/yyyy') : ''
  ])
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${v ?? ''}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `clients-${format(new Date(), 'yyyy-MM-dd')}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

const DEMO_CUSTOMERS = [
  { id: 'demo1', fullName: 'Tamika Johnson', phone: '(404) 555-0101', email: 'tamika@email.com', apartmentCommunity: 'Lakewood Apts', buildingNumber: 'B2', unitNumber: '204', serviceType: 'combo', packageChoice: 'combo_monthly', walkDays: ['Monday','Wednesday','Friday'], walkAM: true, walkPM: true, startDate: '2026-06-01', approvalStatus: 'approved', paymentStatus: 'paid', active: true },
  { id: 'demo2', fullName: 'Marcus Williams', phone: '(404) 555-0102', email: 'marcus@email.com', apartmentCommunity: 'Lakewood Apts', buildingNumber: 'A1', unitNumber: '108', serviceType: 'dog_walking', packageChoice: 'dog_weekly', walkDays: ['Monday','Tuesday','Wednesday','Thursday','Friday'], walkAM: true, walkPM: true, startDate: '2026-06-01', approvalStatus: 'approved', paymentStatus: 'unpaid', active: true },
  { id: 'demo3', fullName: 'Destiny Carter', phone: '(404) 555-0103', email: 'destiny@email.com', apartmentCommunity: 'Riverside Commons', buildingNumber: 'C3', unitNumber: '312', serviceType: 'trash_valet', packageChoice: 'trash_monthly', startDate: '2026-06-01', approvalStatus: 'pending', paymentStatus: 'unpaid', active: false },
  { id: 'demo4', fullName: 'Jordan Davis', phone: '(404) 555-0104', email: 'jordan@email.com', apartmentCommunity: 'Riverside Commons', buildingNumber: 'B1', unitNumber: '115', serviceType: 'dog_walking', packageChoice: 'dog_both', walkDays: ['Tuesday','Thursday'], walkAM: true, walkPM: false, startDate: '2026-05-20', approvalStatus: 'approved', paymentStatus: 'pending', active: true },
  { id: 'demo5', fullName: 'Aaliyah Brown', phone: '(404) 555-0105', email: 'aaliyah@email.com', apartmentCommunity: 'Lakewood Apts', buildingNumber: 'D4', unitNumber: '401', serviceType: 'trash_valet', packageChoice: 'trash_weekly', startDate: '2026-05-15', approvalStatus: 'approved', paymentStatus: 'paid', active: true },
  { id: 'demo6', fullName: 'Kevin Moore', phone: '(404) 555-0106', email: 'kevin@email.com', apartmentCommunity: 'Pine Ridge Villas', buildingNumber: 'A2', unitNumber: '210', serviceType: 'combo', packageChoice: 'combo_am_pm', walkDays: ['Monday','Wednesday','Friday'], walkAM: true, walkPM: true, startDate: '2026-06-01', approvalStatus: 'pending', paymentStatus: 'unpaid', active: false },
]

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isDemo = sessionStorage.getItem('demo_admin') === 'true'
  const [customers, setCustomers] = useState([])
  const [dogs, setDogs] = useState([])
  const [completions, setCompletions] = useState([])
  const [filterService, setFilterService] = useState('all')
  const [filterCommunity, setFilterCommunity] = useState('all')
  const [filterPayment, setFilterPayment] = useState('all')
  const [tab, setTab] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isDemo) {
      setCustomers(DEMO_CUSTOMERS)
      setLoading(false)
      return
    }
    const unsubs = []
    unsubs.push(
      onSnapshot(query(collection(db, 'customers'), orderBy('createdAt', 'desc')), (snap) => {
        setCustomers(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      })
    )
    unsubs.push(
      onSnapshot(collection(db, 'dogs'), (snap) => {
        setDogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      })
    )
    unsubs.push(
      onSnapshot(query(collection(db, 'completions'), orderBy('completedAt', 'desc')), (snap) => {
        setCompletions(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      })
    )
    return () => unsubs.forEach((u) => u())
  }, [])

  const communities = [...new Set(customers.map((c) => c.apartmentCommunity).filter(Boolean))]
  const today = format(new Date(), 'yyyy-MM-dd')

  const todayWalks = customers.filter(
    (c) => c.active && ['dog_walking', 'combo'].includes(c.serviceType)
  )
  const todayTrash = customers.filter(
    (c) => c.active && ['trash_valet', 'combo'].includes(c.serviceType)
  )

  const filtered = customers.filter((c) => {
    if (filterService !== 'all' && c.serviceType !== filterService) return false
    if (filterCommunity !== 'all' && c.apartmentCommunity !== filterCommunity) return false
    if (filterPayment !== 'all' && (c.paymentStatus || 'unpaid') !== filterPayment) return false
    if (tab === 'pending' && c.approvalStatus !== 'pending') return false
    if (tab === 'active' && !c.active) return false
    if (tab === 'walks' && !['dog_walking', 'combo'].includes(c.serviceType)) return false
    if (tab === 'trash' && !['trash_valet', 'combo'].includes(c.serviceType)) return false
    return true
  })

  const stats = {
    total: customers.length,
    active: customers.filter((c) => c.active).length,
    pending: customers.filter((c) => c.approvalStatus === 'pending').length,
    unpaid: customers.filter((c) => (c.paymentStatus || 'unpaid') === 'unpaid').length,
  }

  const handleLogout = async () => {
    sessionStorage.removeItem('demo_admin')
    if (!isDemo) await logout()
    navigate('/admin/login')
  }

  return (
    <div className="flex-1 bg-gray-50 min-h-screen">
      {/* Demo banner */}
      {isDemo && (
        <div className="bg-yellow-400 text-yellow-900 text-xs font-bold text-center py-2 px-4">
          🧪 DEMO MODE — Showing sample data. Connect Firebase to use live data.
        </div>
      )}
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="bg-brand-teal rounded-xl p-2 flex items-center gap-1">
            <Dog size={18} className="text-white" />
            <Trash2 size={14} className="text-white" />
          </div>
          <div>
            <span className="font-black text-brand-dark text-sm">Admin Dashboard</span>
            <p className="text-xs text-gray-400">Chrissy's Get Yo Services</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/" className="text-xs text-gray-500 hover:text-brand-teal">← Public Site</Link>
          <button onClick={handleLogout} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={<Users size={22} />} label="Total Clients" value={stats.total} />
          <StatCard icon={<CheckCircle size={22} />} label="Active" value={stats.active} color="text-green-600" />
          <StatCard icon={<Clock size={22} />} label="Pending Approval" value={stats.pending} color="text-amber-500" />
          <StatCard icon={<DollarSign size={22} />} label="Unpaid" value={stats.unpaid} color="text-red-500" />
        </div>

        {/* Today's Schedule */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="card border border-pink-100">
            <div className="flex items-center gap-2 mb-3">
              <Dog size={18} className="text-pink-500" />
              <h3 className="font-bold text-brand-dark">Today's Walks</h3>
              <span className="badge-gray ml-auto">{todayWalks.length}</span>
            </div>
            {todayWalks.length === 0 ? (
              <p className="text-gray-400 text-sm">No walks scheduled today.</p>
            ) : (
              <div className="space-y-2">
                {todayWalks.map((c) => (
                  <Link key={c.id} to={`/admin/customer/${c.id}`} className="flex items-center justify-between p-2 rounded-xl hover:bg-pink-50 transition-colors">
                    <div>
                      <span className="font-semibold text-sm text-brand-dark">{c.fullName}</span>
                      <span className="text-xs text-gray-500 ml-2">Unit {c.unitNumber}</span>
                    </div>
                    <div className="flex gap-1 text-xs">
                      {c.walkAM && <span className="badge-gray">AM</span>}
                      {c.walkPM && <span className="badge-gray">PM</span>}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card border border-teal-100">
            <div className="flex items-center gap-2 mb-3">
              <Trash2 size={18} className="text-brand-teal" />
              <h3 className="font-bold text-brand-dark">Today's Trash Pickups</h3>
              <span className="badge-gray ml-auto">{todayTrash.length}</span>
            </div>
            {todayTrash.length === 0 ? (
              <p className="text-gray-400 text-sm">No pickups scheduled today.</p>
            ) : (
              <div className="space-y-2">
                {todayTrash.map((c) => (
                  <Link key={c.id} to={`/admin/customer/${c.id}`} className="flex items-center justify-between p-2 rounded-xl hover:bg-teal-50 transition-colors">
                    <div>
                      <span className="font-semibold text-sm text-brand-dark">{c.fullName}</span>
                      <span className="text-xs text-gray-500 ml-2">Unit {c.unitNumber}</span>
                    </div>
                    <span className="text-xs text-gray-400">{c.apartmentCommunity}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Client List */}
        <div className="card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <h2 className="text-xl font-black text-brand-dark">All Clients</h2>
            <button onClick={() => exportCSV(filtered)} className="flex items-center gap-2 text-sm text-brand-teal border border-brand-teal rounded-xl px-3 py-2 hover:bg-brand-light transition-colors">
              <Download size={16} /> Export CSV
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 flex-wrap mb-4">
            {['all', 'pending', 'active', 'walks', 'trash'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all border ${
                  tab === t
                    ? 'bg-brand-teal text-white border-brand-teal'
                    : 'border-gray-200 text-gray-600 hover:border-brand-teal'
                }`}
              >
                {t}
                {t === 'pending' && stats.pending > 0 && (
                  <span className="ml-1 bg-red-500 text-white rounded-full text-xs px-1.5 py-0.5">{stats.pending}</span>
                )}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-4">
            <select className="input-field !w-auto text-sm" value={filterService} onChange={(e) => setFilterService(e.target.value)}>
              <option value="all">All Services</option>
              <option value="trash_valet">Trash Valet</option>
              <option value="dog_walking">Dog Walking</option>
              <option value="combo">Combo</option>
            </select>
            <select className="input-field !w-auto text-sm" value={filterCommunity} onChange={(e) => setFilterCommunity(e.target.value)}>
              <option value="all">All Communities</option>
              {communities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="input-field !w-auto text-sm" value={filterPayment} onChange={(e) => setFilterPayment(e.target.value)}>
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {/* Table */}
          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading clients...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400">No clients found.</div>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-sm min-w-[700px]">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-500 text-xs uppercase tracking-wide">
                    <th className="text-left py-2 pr-4">Name</th>
                    <th className="text-left py-2 pr-4">Unit</th>
                    <th className="text-left py-2 pr-4">Service</th>
                    <th className="text-left py-2 pr-4">Approval</th>
                    <th className="text-left py-2 pr-4">Payment</th>
                    <th className="text-left py-2 pr-4">Start</th>
                    <th className="text-left py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-brand-dark">{c.fullName}</div>
                        <div className="text-xs text-gray-400">{c.phone}</div>
                      </td>
                      <td className="py-3 pr-4 text-gray-600">
                        <div>{c.unitNumber}</div>
                        <div className="text-xs text-gray-400">{c.apartmentCommunity}</div>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="badge-gray capitalize">{SERVICE_LABELS[c.serviceType] || c.serviceType}</span>
                      </td>
                      <td className="py-3 pr-4">
                        <ApprovalBadge status={c.approvalStatus || 'pending'} customerId={c.id} isDemo={isDemo} />
                      </td>
                      <td className="py-3 pr-4">
                        <PaymentBadge status={c.paymentStatus || 'unpaid'} customerId={c.id} isDemo={isDemo} />
                      </td>
                      <td className="py-3 pr-4 text-gray-500 text-xs">{c.startDate || '—'}</td>
                      <td className="py-3">
                        <Link to={`/admin/customer/${c.id}`} className="flex items-center gap-1 text-brand-teal hover:underline text-xs font-semibold">
                          <Eye size={13} /> View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
