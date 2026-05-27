import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db } from '../firebase/config'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { SERVICES, DAYS, DOG_SIZES, TEMPERAMENTS, PRICING, SQUARE_PAYMENT_LINKS } from '../utils/constants'
import {
  User, Phone, Mail, Building, Key, AlertCircle,
  Dog, Trash2, CheckCircle, Calendar, ArrowRight, ArrowLeft,
  CreditCard, Info
} from 'lucide-react'

const STEPS = [
  { id: 1, label: 'Your Info', icon: <User size={16} /> },
  { id: 2, label: 'Services', icon: <Trash2 size={16} /> },
  { id: 3, label: 'Dog Profile', icon: <Dog size={16} /> },
  { id: 4, label: 'Schedule', icon: <Calendar size={16} /> },
  { id: 5, label: 'Confirm', icon: <CheckCircle size={16} /> },
]

const INITIAL = {
  // Step 1 – Customer info
  fullName: '',
  phone: '',
  email: '',
  apartmentCommunity: '',
  buildingNumber: '',
  unitNumber: '',
  gateCode: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  preferredContact: 'text',

  // Step 2 – Services
  serviceType: '',
  packageChoice: '',

  // Step 3 – Dog profile
  dogName: '',
  dogBreed: '',
  dogSize: '',
  dogAge: '',
  dogTemperament: '',
  leashLocation: '',
  feedingNotes: '',
  medicalConcerns: '',
  behaviorConcerns: '',
  vetContact: '',

  // Step 4 – Schedule
  walkDays: [],
  walkAM: false,
  walkPM: false,
  trashDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  startDate: '',
  serviceNotes: '',
}

function StepIndicator({ current }) {
  const visibleSteps = STEPS.filter((s) => s.id !== 3 || true)
  return (
    <div className="flex items-center justify-center gap-1 mb-8">
      {STEPS.map((s, i) => (
        <div key={s.id} className="flex items-center gap-1">
          <div
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
              s.id === current
                ? 'bg-brand-teal text-white shadow-md'
                : s.id < current
                ? 'bg-teal-100 text-teal-700'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            {s.icon} <span className="hidden sm:inline">{s.label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`h-0.5 w-4 rounded ${s.id < current ? 'bg-brand-teal' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

function Step1({ data, onChange }) {
  const contacts = ['text', 'call', 'email']
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-black text-brand-dark">Tell Us About You</h2>
      <p className="text-gray-500 text-sm">We'll use this to contact you and set up your service.</p>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Full Name *</label>
          <input className="input-field" placeholder="Jane Smith" value={data.fullName} onChange={(e) => onChange('fullName', e.target.value)} required />
        </div>
        <div>
          <label className="label">Phone Number *</label>
          <input className="input-field" type="tel" placeholder="(555) 000-0000" value={data.phone} onChange={(e) => onChange('phone', e.target.value)} required />
        </div>
      </div>

      <div>
        <label className="label">Email Address *</label>
        <input className="input-field" type="email" placeholder="jane@email.com" value={data.email} onChange={(e) => onChange('email', e.target.value)} required />
      </div>

      <div>
        <label className="label">Apartment Community *</label>
        <input className="input-field" placeholder="Lakewood Apartments" value={data.apartmentCommunity} onChange={(e) => onChange('apartmentCommunity', e.target.value)} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Building Number</label>
          <input className="input-field" placeholder="Building 4" value={data.buildingNumber} onChange={(e) => onChange('buildingNumber', e.target.value)} />
        </div>
        <div>
          <label className="label">Unit Number *</label>
          <input className="input-field" placeholder="204" value={data.unitNumber} onChange={(e) => onChange('unitNumber', e.target.value)} required />
        </div>
      </div>

      <div>
        <label className="label flex items-center gap-1"><Key size={14} /> Gate Code / Access Instructions</label>
        <textarea className="input-field" rows={2} placeholder="Gate code: 1234, or 'Ring bell at gate'" value={data.gateCode} onChange={(e) => onChange('gateCode', e.target.value)} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label flex items-center gap-1"><AlertCircle size={14} /> Emergency Contact Name *</label>
          <input className="input-field" placeholder="John Smith" value={data.emergencyContactName} onChange={(e) => onChange('emergencyContactName', e.target.value)} required />
        </div>
        <div>
          <label className="label">Emergency Contact Phone *</label>
          <input className="input-field" type="tel" placeholder="(555) 000-0000" value={data.emergencyContactPhone} onChange={(e) => onChange('emergencyContactPhone', e.target.value)} required />
        </div>
      </div>

      <div>
        <label className="label">Preferred Contact Method</label>
        <div className="flex gap-3">
          {contacts.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onChange('preferredContact', c)}
              className={`flex-1 py-2 rounded-xl border-2 text-sm font-semibold capitalize transition-all ${
                data.preferredContact === c
                  ? 'border-brand-teal bg-brand-teal text-white'
                  : 'border-gray-200 text-gray-600 hover:border-brand-teal'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Step2({ data, onChange }) {
  const services = [
    {
      id: SERVICES.TRASH_VALET,
      icon: '🗑️',
      label: 'Trash Valet',
      desc: 'Mon–Fri trash pickup from your door',
      packages: [
        { id: 'trash_weekly', label: 'Weekly — $5/week', price: 5, payLink: SQUARE_PAYMENT_LINKS.trash_weekly },
        { id: 'trash_monthly', label: 'Monthly — $12/month 🏷️ Save $8', price: 12, payLink: SQUARE_PAYMENT_LINKS.trash_monthly },
      ],
    },
    {
      id: SERVICES.DOG_WALKING,
      icon: '🐕',
      label: 'Dog Walking',
      desc: 'AM and/or PM walks for your pup',
      packages: [
        { id: 'dog_am', label: 'AM Walk Only — $8/walk', price: 8, payLink: SQUARE_PAYMENT_LINKS.dog_am },
        { id: 'dog_pm', label: 'PM Walk Only — $8/walk', price: 8, payLink: SQUARE_PAYMENT_LINKS.dog_pm },
        { id: 'dog_both', label: 'AM + PM Same Day — $15/day 🏷️ Save $1', price: 15, payLink: SQUARE_PAYMENT_LINKS.dog_both },
        { id: 'dog_weekly', label: 'Mon–Fri AM + PM Walks — $75/week 🔥 Only $7.50/walk', price: 75, payLink: SQUARE_PAYMENT_LINKS.dog_both },
        { id: 'dog_monthly', label: 'Monthly M–F AM + PM — $300/month 🏆 Best Value', price: 300, payLink: SQUARE_PAYMENT_LINKS.dog_both },
      ],
    },
    {
      id: SERVICES.COMBO,
      icon: '⭐',
      label: 'Combo Service',
      desc: 'Trash valet + dog walks bundled',
      packages: [
        { id: 'combo_one_walk', label: 'Trash + 1 Walk/Weekday — $40/week', price: 40, payLink: SQUARE_PAYMENT_LINKS.combo_one_walk },
        { id: 'combo_am_pm', label: 'Trash + AM & PM (M–F) — $75/week', price: 75, payLink: SQUARE_PAYMENT_LINKS.combo_am_pm },
        { id: 'combo_monthly', label: 'Monthly Combo — $300/month 🎉 Trash FREE (Save $12)', price: 300, payLink: SQUARE_PAYMENT_LINKS.combo_monthly },
      ],
    },
  ]

  const selected = services.find((s) => s.id === data.serviceType)

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black text-brand-dark">Choose Your Service</h2>
      <p className="text-gray-500 text-sm">Select the service type that fits your needs.</p>

      <div className="space-y-3">
        {services.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => { onChange('serviceType', s.id); onChange('packageChoice', '') }}
            className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
              data.serviceType === s.id
                ? 'border-brand-teal bg-teal-50'
                : 'border-gray-200 hover:border-brand-teal bg-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{s.icon}</span>
              <div>
                <div className="font-bold text-brand-dark">{s.label}</div>
                <div className="text-gray-500 text-sm">{s.desc}</div>
              </div>
              {data.serviceType === s.id && (
                <CheckCircle size={20} className="text-brand-teal ml-auto flex-shrink-0" />
              )}
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="mt-4">
          <label className="label">Choose a Package</label>
          <div className="space-y-2">
            {selected.packages.map((pkg) => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => onChange('packageChoice', pkg.id)}
                className={`w-full text-left p-3 rounded-xl border-2 transition-all text-sm font-semibold ${
                  data.packageChoice === pkg.id
                    ? 'border-brand-teal bg-teal-50 text-brand-teal'
                    : 'border-gray-200 text-gray-700 hover:border-brand-teal'
                }`}
              >
                {pkg.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Step3({ data, onChange }) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-black text-brand-dark">Dog Profile 🐾</h2>
      <p className="text-gray-500 text-sm">Help us take great care of your pup!</p>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Dog's Name *</label>
          <input className="input-field" placeholder="Buddy" value={data.dogName} onChange={(e) => onChange('dogName', e.target.value)} />
        </div>
        <div>
          <label className="label">Breed</label>
          <input className="input-field" placeholder="Golden Retriever" value={data.dogBreed} onChange={(e) => onChange('dogBreed', e.target.value)} />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Size</label>
          <select className="input-field" value={data.dogSize} onChange={(e) => onChange('dogSize', e.target.value)}>
            <option value="">Select size</option>
            {DOG_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Age</label>
          <input className="input-field" placeholder="3 years" value={data.dogAge} onChange={(e) => onChange('dogAge', e.target.value)} />
        </div>
      </div>

      <div>
        <label className="label">Temperament</label>
        <select className="input-field" value={data.dogTemperament} onChange={(e) => onChange('dogTemperament', e.target.value)}>
          <option value="">Select temperament</option>
          {TEMPERAMENTS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div>
        <label className="label">Where is the leash kept?</label>
        <input className="input-field" placeholder="Hook by the front door, coat closet..." value={data.leashLocation} onChange={(e) => onChange('leashLocation', e.target.value)} />
      </div>

      <div>
        <label className="label">Feeding / Water Notes</label>
        <textarea className="input-field" rows={2} placeholder="Give 1 cup of food after PM walk..." value={data.feedingNotes} onChange={(e) => onChange('feedingNotes', e.target.value)} />
      </div>

      <div>
        <label className="label flex items-center gap-1"><AlertCircle size={14} className="text-red-400" /> Medical Concerns</label>
        <textarea className="input-field" rows={2} placeholder="Allergies, medications, health conditions..." value={data.medicalConcerns} onChange={(e) => onChange('medicalConcerns', e.target.value)} />
      </div>

      <div>
        <label className="label">Behavior Concerns</label>
        <textarea className="input-field" rows={2} placeholder="Reactive to other dogs, doesn't like strangers..." value={data.behaviorConcerns} onChange={(e) => onChange('behaviorConcerns', e.target.value)} />
      </div>

      <div>
        <label className="label">Vet Contact (optional)</label>
        <input className="input-field" placeholder="Dr. Jones — (555) 123-4567" value={data.vetContact} onChange={(e) => onChange('vetContact', e.target.value)} />
      </div>
    </div>
  )
}

function Step4({ data, onChange }) {
  const needsDog = [SERVICES.DOG_WALKING, SERVICES.COMBO].includes(data.serviceType)

  const toggleDay = (day) => {
    const days = data.walkDays.includes(day)
      ? data.walkDays.filter((d) => d !== day)
      : [...data.walkDays, day]
    onChange('walkDays', days)
  }

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black text-brand-dark">Set Your Schedule 📅</h2>
      <p className="text-gray-500 text-sm">Choose your preferred service days and times.</p>

      {needsDog && (
        <div>
          <label className="label">Dog Walk Days (select all that apply)</label>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${
                  data.walkDays.includes(day)
                    ? 'bg-brand-teal border-brand-teal text-white'
                    : 'border-gray-200 text-gray-600 hover:border-brand-teal'
                }`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <label className="label">Walk Times</label>
            <div className="flex gap-3">
              {[
                { key: 'walkAM', label: '🌅 AM Walk' },
                { key: 'walkPM', label: '🌙 PM Walk' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange(key, !data[key])}
                  className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                    data[key]
                      ? 'border-brand-teal bg-teal-50 text-brand-teal'
                      : 'border-gray-200 text-gray-600 hover:border-brand-teal'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {[SERVICES.TRASH_VALET, SERVICES.COMBO].includes(data.serviceType) && (
        <div>
          <label className="label">Trash Valet Days</label>
          <div className="bg-teal-50 border border-teal-100 rounded-xl px-4 py-3 text-sm text-teal-800 font-medium">
            📅 Standard service: Monday – Friday (all 5 days)
          </div>
        </div>
      )}

      <div>
        <label className="label">Desired Start Date *</label>
        <input
          className="input-field"
          type="date"
          value={data.startDate}
          min={new Date().toISOString().split('T')[0]}
          onChange={(e) => onChange('startDate', e.target.value)}
          required
        />
      </div>

      <div>
        <label className="label">Additional Notes for Service</label>
        <textarea
          className="input-field"
          rows={3}
          placeholder="Anything else we should know? Special instructions, preferred time windows..."
          value={data.serviceNotes}
          onChange={(e) => onChange('serviceNotes', e.target.value)}
        />
      </div>
    </div>
  )
}

function Step5({ data }) {
  const serviceLabel = {
    trash_valet: 'Trash Valet',
    dog_walking: 'Dog Walking',
    combo: 'Combo Service',
  }
  const pkgLabel = {
    trash_weekly: '$3/week',
    trash_monthly: '$12/month',
    dog_am: 'AM Walk Only — $8/walk',
    dog_pm: 'PM Walk Only — $8/walk',
    dog_both: 'AM + PM Same Day — $15/day',
    dog_weekly: 'Mon–Fri AM + PM — $75/week',
    dog_monthly: 'Monthly M–F AM + PM — $300/month',
    combo_one_walk: 'Trash + 1 Walk — $40/week',
    combo_am_pm: 'Trash + AM & PM — $75/week',
    combo_monthly: 'Monthly Combo — $300/month (Trash FREE)',
  }

  const rows = [
    { label: 'Name', value: data.fullName },
    { label: 'Phone', value: data.phone },
    { label: 'Email', value: data.email },
    { label: 'Community', value: data.apartmentCommunity },
    { label: 'Unit', value: `${data.buildingNumber ? data.buildingNumber + ' ' : ''}Unit ${data.unitNumber}` },
    { label: 'Service', value: serviceLabel[data.serviceType] || '—' },
    { label: 'Package', value: pkgLabel[data.packageChoice] || '—' },
    data.startDate && { label: 'Start Date', value: data.startDate },
    data.dogName && { label: 'Dog', value: `${data.dogName} (${data.dogBreed || 'breed not listed'})` },
    data.walkDays.length && { label: 'Walk Days', value: data.walkDays.join(', ') },
  ].filter(Boolean)

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black text-brand-dark">Review & Submit</h2>
      <p className="text-gray-500 text-sm">Please review your information before submitting.</p>

      <div className="card border border-gray-100 divide-y divide-gray-50">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between py-2.5 text-sm">
            <span className="text-gray-500 font-medium">{r.label}</span>
            <span className="text-gray-800 font-semibold text-right max-w-xs">{r.value}</span>
          </div>
        ))}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm">
        <div className="flex gap-2">
          <Info size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800">What happens next?</p>
            <p className="text-amber-700 mt-1">
              After you submit, your signup will be reviewed and approved by our admin (within 24 hours). You'll then receive a payment link via your preferred contact method.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Signup() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState(INITIAL)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const needsDogStep = [SERVICES.DOG_WALKING, SERVICES.COMBO].includes(data.serviceType)
  const effectiveSteps = needsDogStep ? [1, 2, 3, 4, 5] : [1, 2, 4, 5]
  const stepIndex = effectiveSteps.indexOf(step)
  const totalSteps = effectiveSteps.length

  const onChange = (field, value) => setData((d) => ({ ...d, [field]: value }))

  const validate = () => {
    if (step === 1) {
      if (!data.fullName || !data.phone || !data.email || !data.unitNumber || !data.apartmentCommunity)
        return 'Please fill in all required fields.'
      if (!data.emergencyContactName || !data.emergencyContactPhone)
        return 'Emergency contact information is required.'
    }
    if (step === 2) {
      if (!data.serviceType) return 'Please select a service type.'
      if (!data.packageChoice) return 'Please select a package.'
    }
    if (step === 4) {
      if (!data.startDate) return 'Please select a start date.'
    }
    return ''
  }

  const next = () => {
    const err = validate()
    if (err) { setError(err); return }
    setError('')
    const nextStep = effectiveSteps[stepIndex + 1]
    if (nextStep) setStep(nextStep)
  }

  const back = () => {
    const prevStep = effectiveSteps[stepIndex - 1]
    if (prevStep) setStep(prevStep)
    setError('')
  }

  const submit = async () => {
    setSubmitting(true)
    setError('')
    try {
      const customerRef = await addDoc(collection(db, 'customers'), {
        fullName: data.fullName,
        phone: data.phone,
        email: data.email,
        apartmentCommunity: data.apartmentCommunity,
        buildingNumber: data.buildingNumber,
        unitNumber: data.unitNumber,
        gateCode: data.gateCode,
        emergencyContactName: data.emergencyContactName,
        emergencyContactPhone: data.emergencyContactPhone,
        preferredContact: data.preferredContact,
        serviceType: data.serviceType,
        packageChoice: data.packageChoice,
        walkDays: data.walkDays,
        walkAM: data.walkAM,
        walkPM: data.walkPM,
        startDate: data.startDate,
        serviceNotes: data.serviceNotes,
        approvalStatus: 'pending',
        paymentStatus: 'unpaid',
        createdAt: serverTimestamp(),
        active: false,
      })

      if (needsDogStep) {
        await addDoc(collection(db, 'dogs'), {
          customerId: customerRef.id,
          customerName: data.fullName,
          dogName: data.dogName,
          dogBreed: data.dogBreed,
          dogSize: data.dogSize,
          dogAge: data.dogAge,
          dogTemperament: data.dogTemperament,
          leashLocation: data.leashLocation,
          feedingNotes: data.feedingNotes,
          medicalConcerns: data.medicalConcerns,
          behaviorConcerns: data.behaviorConcerns,
          vetContact: data.vetContact,
          createdAt: serverTimestamp(),
        })
      }

      setSubmitted(true)
    } catch (err) {
      setError('Something went wrong. Please try again or contact us directly.')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-16 bg-gray-50">
        <div className="max-w-md w-full text-center">
          <div className="text-7xl mb-6">🎉</div>
          <h2 className="text-3xl font-black text-brand-dark mb-3">You're signed up!</h2>
          <p className="text-gray-600 mb-6">
            Thanks, <strong>{data.fullName.split(' ')[0]}</strong>! Your signup has been received.
            Our admin will review and approve your service within 24 hours. We'll reach out via{' '}
            <strong>{data.preferredContact}</strong> to confirm and send your payment link.
          </p>
          <div className="card border border-teal-100 text-left mb-6">
            <div className="text-sm space-y-1">
              <div className="flex justify-between"><span className="text-gray-500">Service:</span><span className="font-semibold capitalize">{data.serviceType?.replace('_', ' ')}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Community:</span><span className="font-semibold">{data.apartmentCommunity}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Start Date:</span><span className="font-semibold">{data.startDate}</span></div>
            </div>
          </div>
          <button onClick={() => navigate('/')} className="btn-primary w-full">
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-gray-50 px-4 py-10">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-black text-brand-dark">Sign Up for Services</h1>
          <p className="text-gray-500 text-sm mt-1">Step {stepIndex + 1} of {totalSteps}</p>
        </div>

        <StepIndicator current={step} />

        <div className="card">
          {step === 1 && <Step1 data={data} onChange={onChange} />}
          {step === 2 && <Step2 data={data} onChange={onChange} />}
          {step === 3 && <Step3 data={data} onChange={onChange} />}
          {step === 4 && <Step4 data={data} onChange={onChange} />}
          {step === 5 && <Step5 data={data} />}

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <div className="flex gap-3 mt-8">
            {stepIndex > 0 && (
              <button type="button" onClick={back} className="btn-secondary flex items-center gap-2 flex-1">
                <ArrowLeft size={16} /> Back
              </button>
            )}

            {stepIndex < totalSteps - 1 ? (
              <button type="button" onClick={next} className="btn-primary flex items-center justify-center gap-2 flex-1">
                Continue <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="btn-primary flex items-center justify-center gap-2 flex-1 disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : <>Submit Signup <CheckCircle size={16} /></>}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-gray-400 text-xs mt-6">
          By signing up you agree to our service terms. Service begins after admin approval.
        </p>
      </div>
    </div>
  )
}
