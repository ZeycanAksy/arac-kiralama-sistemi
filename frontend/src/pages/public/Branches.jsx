import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, MapPin, Phone, Search } from 'lucide-react'
import * as vehiclesApi from '../../api/vehicles'
import { Seo } from '../../components/ui'
import { ROUTES } from '../../utils/constants'
import { handleApiError } from '../../utils/errors'

export default function Branches() {
  const [branches, setBranches] = useState([])
  const [query, setQuery] = useState('')
  const [selectedCity, setSelectedCity] = useState('ALL')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    vehiclesApi
      .listBranches()
      .then((res) => setBranches(res?.results || res || []))
      .catch((err) => handleApiError(err))
      .finally(() => setLoading(false))
  }, [])

  const cities = useMemo(() => {
    const unique = Array.from(new Set(branches.map((b) => b.city).filter(Boolean)))
    return unique.sort((a, b) => a.localeCompare(b, 'tr'))
  }, [branches])

  const filteredBranches = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    return branches.filter((b) => {
      const cityMatch = selectedCity === 'ALL' || b.city === selectedCity
      const textMatch =
        !q ||
        b.city?.toLocaleLowerCase('tr').includes(q) ||
        b.name?.toLocaleLowerCase('tr').includes(q) ||
        b.address?.toLocaleLowerCase('tr').includes(q)
      return cityMatch && textMatch
    })
  }, [branches, query, selectedCity])

  return (
    <div className="mx-auto max-w-site px-4 py-8 sm:px-6">
      <Seo title="Şubelerimiz" />

      {/* Üst Başlık ve Arama Çubuğu */}
      <div className="mb-8 rounded-2xl border border-border bg-slate-50 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-muted">Ana sayfa &rsaquo; Şubeler</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-text">
              Türkiye Geneli Şube Ağımız
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {cities.length} büyükşehirde toplam {branches.length} teslim ve iade noktası ile yanınızdayız.
            </p>
          </div>

          {/* Şehir Seçimi + Hızlı Arama */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-[230px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Şehir veya havalimanı ara..."
                className="w-full rounded-lg border border-border bg-white py-2.5 pl-9 pr-3 text-sm text-text focus:border-primary focus:outline-none"
              />
            </div>

            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-text focus:border-primary focus:outline-none"
            >
              <option value="ALL">Tüm Şehirler ({cities.length})</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3 Sütunlu Şube Kartları */}
      {loading ? (
        <p className="text-sm text-muted">Şubeler yükleniyor...</p>
      ) : filteredBranches.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
          Aramanıza uygun şube bulunamadı.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBranches.map((branch) => (
            <div
              key={branch.id}
              className="group flex flex-col justify-between rounded-xl border border-border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    <Building2 className="h-3.5 w-3.5" />
                    {branch.city}
                  </span>
                  <span className="text-[11px] font-medium text-emerald-600">7/24 Teslimat</span>
                </div>

                <h2 className="mt-3 text-lg font-bold text-text">{branch.name}</h2>

                <div className="mt-3 space-y-2 text-xs text-muted">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <span>{branch.address}</span>
                  </p>
                  {branch.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>{branch.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 border-t border-border pt-3.5">
                <Link
                  to={`${ROUTES.VEHICLES}?pickup_branch=${branch.id}`}
                  className="inline-flex w-full items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2 text-xs font-bold text-text transition group-hover:bg-primary group-hover:text-white"
                >
                  <span>Bu Şubedeki Araçları Gör</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}