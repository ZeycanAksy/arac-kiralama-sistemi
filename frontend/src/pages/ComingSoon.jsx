import { Link } from 'react-router-dom'
import { Hammer } from 'lucide-react'
import { Button, Container, Seo } from '../components/ui'
import { ROUTES } from '../utils/constants'

/** Henüz uygulanmamış fazların sayfaları için geçici yer tutucu */
export default function ComingSoon({ title, phase }) {
  return (
    <Container className="flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
      <Seo title={title} noIndex />
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-sm bg-primary-soft text-primary">
        <Hammer size={30} aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-text">{title}</h1>
      <p className="mt-2 max-w-md text-muted">Bu sayfa Faz {phase} kapsamında hazırlanacak.</p>
      <Button as={Link} to={ROUTES.HOME} variant="outline" className="mt-6">Ana sayfaya dön</Button>
    </Container>
  )
}
