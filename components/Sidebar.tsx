'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Workflow,
  Play,
  Clock,
  Activity,
  Zap,
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/builder', label: 'Builder', icon: Workflow },
    { href: '/runner', label: 'Runner', icon: Play },
    { href: '/history', label: 'History', icon: Clock },
    { href: '/status', label: 'Status', icon: Activity },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-card border-r border-border flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-border">
        <div className="p-2 bg-primary rounded-lg">
          <Zap className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-bold text-foreground text-lg">StepWise</h1>
          <p className="text-xs text-muted-foreground">Workflow Automation</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-secondary'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-border px-6 py-4">
        <p className="text-xs text-muted-foreground text-center">
          v0.1.0 • StepWise
        </p>
      </div>
    </aside>
  );
}
