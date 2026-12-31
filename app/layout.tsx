import type { Metadata } from 'next';
import './globals.css';
import './lab/lab.css';
import './roadmap.css';
import { AppShell } from '../components/app-shell';
export const metadata: Metadata = { title: 'AI Lingo — Learn the Language of AI', description: 'AI education for curious minds' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body><AppShell>{children}</AppShell></body></html> }
