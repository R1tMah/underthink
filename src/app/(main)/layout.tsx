import Nav from '@/components/nav'

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 pb-24">{children}</main>
      <Nav />
    </div>
  )
}
