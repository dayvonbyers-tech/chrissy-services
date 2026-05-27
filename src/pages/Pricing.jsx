import { Link } from 'react-router-dom'
import { Check, Dog, Trash2, ArrowRight, Tag, Lock } from 'lucide-react'

function PriceCard({ icon, title, color, plans, note }) {
  return (
    <div className={`card border-2 ${color}`}>
      <div className="flex items-center gap-3 mb-4">
        {icon}
        <h3 className="text-xl font-black text-brand-dark">{title}</h3>
      </div>
      <div className="space-y-3 mb-4">
        {plans.map((p) => (
          <div key={p.label} className={`py-2 border-b border-gray-100 last:border-0 ${p.highlight ? 'bg-green-50 -mx-3 px-3 rounded-xl border-green-100' : ''}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-semibold text-gray-800">{p.label}</span>
                {p.sub && <p className="text-xs text-gray-500 mt-0.5">{p.sub}</p>}
                {p.savings && (
                  <span className="inline-flex items-center gap-1 mt-1 text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                    <Tag size={10} /> {p.savings}
                  </span>
                )}
                {p.free && (
                  <span className="inline-flex items-center gap-1 mt-1 text-xs font-bold text-white bg-green-500 px-2 py-0.5 rounded-full">
                    🎉 {p.free}
                  </span>
                )}
              </div>
              <span className={`text-xl font-black flex-shrink-0 ${p.highlight ? 'text-green-600' : 'text-brand-teal'}`}>{p.price}</span>
            </div>
          </div>
        ))}
      </div>
      {note && <p className="text-xs text-gray-500 italic">{note}</p>}
      <Link to="/signup" className="btn-primary w-full text-center block mt-5">
        Sign Up <ArrowRight size={16} className="inline ml-1" />
      </Link>
    </div>
  )
}

export default function Pricing() {
  return (
    <div className="flex-1 bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-brand-teal to-teal-700 text-white text-center px-4 py-14">
        <h1 className="text-4xl font-black mb-3">Simple Pricing</h1>
        <p className="text-teal-100 text-lg max-w-md mx-auto">
          Affordable services for your apartment community — pay weekly or monthly, no contracts.
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-14">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Trash Valet */}
          <PriceCard
            icon={<Trash2 size={30} className="text-brand-teal" />}
            title="Trash Valet"
            color="border-teal-100"
            plans={[
              { label: 'Weekly', price: '$5', sub: 'Mon–Fri pickup · $1/day' },
              { label: 'Monthly', price: '$12', sub: 'Mon–Fri pickup · full month', savings: 'Save $8/month vs weekly', highlight: true },
            ]}
            note="We pick up from your door Monday through Friday."
          />

          {/* Dog Walking */}
          <PriceCard
            icon={<Dog size={30} className="text-pink-500" />}
            title="Dog Walking"
            color="border-pink-100"
            plans={[
              { label: '$8 per walk', price: '$8', sub: 'AM or PM — pick your time' },
              { label: '$15 per day', price: '$15', sub: 'AM + PM Combo — save $1 vs separate', savings: 'Save $1/day' },
              { label: '$75 per week', price: '$75', sub: 'Mon–Fri AM + PM Walks — best daily rate', savings: 'Only $7.50/walk', highlight: true },
              { label: '$300 per month', price: '$300', sub: 'Mon–Fri AM + PM all month', savings: 'Best value' },
            ]}
            note="That's professional dog walking for less than a coffee per walk. Flexible days, reliable care every time."
          />

          {/* Combo */}
          <PriceCard
            icon={
              <div className="flex gap-1">
                <Dog size={26} className="text-amber-500" />
                <Trash2 size={22} className="text-amber-500" />
              </div>
            }
            title="Combo Service"
            color="border-amber-100"
            plans={[
              { label: 'Trash + 1 Weekday Walk', price: '$40', sub: 'Per week' },
              { label: 'Trash + AM & PM (M–F)', price: '$75', sub: 'Per week' },
              {
                label: 'Monthly Combo',
                price: '$300',
                sub: 'Dog walking (AM+PM Mon–Fri) all month',
                free: 'Trash Valet FREE — Save $12',
                savings: 'Best value',
                highlight: true,
              },
            ]}
            note="Select monthly combo and we haul your trash all month at no extra charge."
          />
        </div>

        {/* Included */}
        <div className="mt-16 card border border-teal-100">
          <h3 className="text-2xl font-black text-brand-dark mb-6 text-center">Everything Included</h3>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[
              'Service completion confirmation',
              'Emergency contact on file',
              'Pet care notes kept securely',
              'Schedule flexibility',
              'Admin approval before start',
              'Issue reporting + follow-up',
              'Square secure payments',
              'Customer notifications',
              'Weekly or monthly billing',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2">
                <Check size={18} className="text-brand-teal mt-0.5 flex-shrink-0" />
                <span className="text-gray-700 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-12">
          <h3 className="text-2xl font-black text-brand-dark mb-6">FAQ</h3>
          <div className="space-y-4">
            {[
              {
                q: 'How do I pay?',
                a: "We use Square for secure payments. After signing up, you'll receive a payment link. We accept cards, Apple Pay, and Google Pay.",
              },
              {
                q: 'When does service start?',
                a: 'Service begins after your signup is reviewed and approved by our admin. You\'ll receive confirmation within 24 hours.',
              },
              {
                q: 'What if I need to change my schedule?',
                a: "Contact us any time and we'll update your schedule. Changes take effect the following week.",
              },
              {
                q: 'Is my pet\'s information safe?',
                a: 'Yes. All pet and access information is stored securely and only used by our service team.',
              },
              {
                q: 'Do you serve all apartments?',
                a: 'We currently serve select apartment communities. Enter your community during signup and we\'ll confirm availability.',
              },
            ].map((faq) => (
              <details key={faq.q} className="card border border-gray-100 cursor-pointer group">
                <summary className="font-semibold text-brand-dark list-none flex justify-between items-center">
                  {faq.q}
                  <span className="text-brand-teal text-xl group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="text-gray-600 text-sm mt-3">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="text-center mt-14">
          <Link to="/signup" className="btn-primary text-lg px-10 py-4">
            Sign Up for Services 🐾
          </Link>
        </div>
      </div>

      <footer className="bg-brand-dark text-gray-500 text-center text-sm py-6 px-4">
        <p>© {new Date().getFullYear()} Chrissy's Get Yo Services · Youth-led business</p>
        <Link to="/admin/login" className="inline-flex items-center gap-1 mt-3 text-gray-600 hover:text-brand-teal text-xs transition-colors">
          <Lock size={11} /> Admin Login
        </Link>
      </footer>
    </div>
  )
}
