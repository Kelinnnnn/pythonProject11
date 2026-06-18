import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/ui/sidebar';

export default function MainLayout() {
  return (
    <Sidebar>
      <Outlet />
    </Sidebar>
  );
}
