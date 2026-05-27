import { Link } from 'react-router-dom'
import { Dog, Trash2, Calendar, Star, Shield, CheckCircle, ArrowRight, Phone, Lock } from 'lucide-react'

export default function Home() {
  const services = [
    {
      icon: <Trash2 size={32} className="text-brand-teal" />,
      title: 'Trash Valet',
      desc: 'We pick up your trash Monday through Friday so you never miss a pickup again.',
      from: '$3/week',
      color: 'bg-teal-50 border-teal-100',
    },
    {
      icon: <Dog size={32} className="text-brand-pink" />,
      title: 'Dog Walking',
      desc: 'Professional AM and PM walks for your furry family member with love and care.',
      from: '$8/walk',
      color: 'bg-pink-50 border-pink-100',
    },
    {
      icon: (
        <div className="flex gap-1">
          <Dog size={28} className="text-brand-accent" />
          <Trash2 size={24} className="text-brand-accent" />
        </div>
      ),
      title: 'Combo Service',
      desc: 'Get the best of both worlds — trash valet + dog walking at a bundled price.',
      from: '$40/week',
      color: 'bg-amber-50 border-amber-100',
    },
  ]

  const perks = [
    { icon: <Shield size={20} className="text-brand-teal" />, text: 'Parent-approved & youth-led' },
    { icon: <CheckCircle size={20} className="text-brand-teal" />, text: 'Service completion confirmed' },
    { icon: <Calendar size={20} className="text-brand-teal" />, text: 'Flexible weekly scheduling' },
    { icon: <Star size={20} className="text-brand-teal" />, text: 'Real-time status updates' },
  ]

  return (
    <div className="flex-1">
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-teal via-teal-500 to-teal-700 text-white px-4 py-16 md:py-24 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-center gap-3 mb-4 text-5xl">
            🐾🗑️
          </div>
          <h1 className="text-4xl md:text-6xl font-black leading-tight mb-4">
            Chrissy's<br />
            <span className="text-yellow-300">Get Yo Services</span>
          </h1>
          <p className="text-lg md:text-xl text-teal-100 mb-8 max-w-lg mx-auto">
            Dog walking &amp; trash valet for your apartment community — reliable, affordable, and youth-led.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/signup" className="bg-white text-brand-teal font-bold py-4 px-8 rounded-2xl hover:bg-yellow-300 hover:text-brand-dark transition-all duration-200 shadow-lg text-lg">
              Sign Up Now 🐶
            </Link>
            <Link to="/pricing" className="border-2 border-white text-white font-semibold py-4 px-8 rounded-2xl hover:bg-white hover:text-brand-teal transition-all duration-200 text-lg">
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-black text-center text-brand-dark mb-2">Our Services</h2>
        <p className="text-center text-gray-500 mb-10">Pick what works best for your household</p>
        <div className="grid md:grid-cols-3 gap-6">
          {services.map((s) => (
            <div key={s.title} className={`rounded-2xl border-2 p-6 ${s.color} hover:shadow-lg transition-shadow`}>
              <div className="mb-3">{s.icon}</div>
              <h3 className="text-xl font-bold text-brand-dark mb-2">{s.title}</h3>
              <p className="text-gray-600 text-sm mb-4">{s.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-brand-teal font-black text-lg">Starting at {s.from}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-brand-light px-4 py-14">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-black text-center text-brand-dark mb-10">Why Families Love Us</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
            {perks.map((p) => (
              <div key={p.text} className="bg-white rounded-2xl p-5 text-center shadow-sm">
                <div className="flex justify-center mb-3">{p.icon}</div>
                <p className="text-sm font-semibold text-gray-700">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl font-black text-brand-dark mb-3">Simple, Transparent Pricing</h2>
        <p className="text-gray-500 mb-8">No hidden fees. Pay weekly or monthly, whatever works for you.</p>
        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          <div className="card text-center border border-teal-100">
            <div className="text-3xl mb-2">🗑️</div>
            <div className="text-2xl font-black text-brand-teal">$5</div>
            <div className="text-gray-500 text-sm">per week · $12/mo</div>
            <div className="font-semibold mt-2">Trash Valet</div>
            <div className="text-xs text-green-600 font-bold mt-1">Save $8 monthly</div>
          </div>
          <div className="card text-center border border-pink-100">
            <div className="text-3xl mb-2">🐕</div>
            <div className="text-2xl font-black text-pink-500">$8</div>
            <div className="text-gray-500 text-sm">per walk · $15/day AM+PM</div>
            <div className="font-semibold mt-2">Dog Walking</div>
            <div className="text-xs text-green-600 font-bold mt-1">$75/week M–F both walks</div>
          </div>
          <div className="card text-center border border-amber-100">
            <div className="text-3xl mb-2">⭐</div>
            <div className="text-2xl font-black text-amber-500">$40</div>
            <div className="text-gray-500 text-sm">per week</div>
            <div className="font-semibold mt-2">Combo</div>
          </div>
        </div>
        <Link to="/pricing" className="inline-flex items-center gap-2 btn-primary text-lg">
          See Full Pricing <ArrowRight size={18} />
        </Link>
      </section>

      {/* CTA */}
      <section className="bg-brand-dark text-white px-4 py-16 text-center">
        <h2 className="text-3xl font-black mb-3">Ready to Get Started?</h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Sign up today and we'll reach out to schedule your first service!
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <Link to="/signup" className="bg-brand-teal text-white font-bold py-4 px-10 rounded-2xl hover:bg-teal-600 transition-all text-lg shadow-lg">
            Sign Up for Services
          </Link>
          <a href="tel:+1" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <Phone size={18} /> Call or Text Us
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-dark border-t border-gray-800 text-gray-500 text-center text-sm py-6 px-4">
        <p>© {new Date().getFullYear()} Chrissy's Get Yo Services · Youth-led business · All rights reserved</p>
        <Link to="/admin/login" className="inline-flex items-center gap-1 mt-3 text-gray-600 hover:text-brand-teal text-xs transition-colors">
          <Lock size={11} /> Admin Login
        </Link>
      </footer>
    </div>
  )
}
