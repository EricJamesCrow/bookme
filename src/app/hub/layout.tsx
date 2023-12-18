// components
import SideNav from '@/components/layout/sidenav/page'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex gap-16">
            <SideNav />

            {children}
        </div>
    )
}
