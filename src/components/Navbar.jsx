import DesktopNav from './DesktopNav'
import BottomNav from './BottomNav'
import useActiveSection from './useActiveSection'
import '../styles/navbar.css'

export default function Navbar() {
  const [active, select] = useActiveSection()
  return (
    <>
      <DesktopNav active={active} onSelect={select} />
      <BottomNav active={active} onSelect={select} />
    </>
  )
}
