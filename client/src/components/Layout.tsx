import { ReactNode } from 'react';
import { ResizableNavbar } from './ResizableNavbar';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0B1220] text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <ResizableNavbar />
      <main>
        {children}
      </main>
    </div>
  );
};

export default Layout;
