import { createFileRoute } from '@tanstack/react-router'
import Navbar from '@/components/common/nav-bar'
import { HomeView } from '@/components/home-view'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <div>
      <Navbar />
      <HomeView />
    </div>
  )
}
