import LogViewerClient from './LogViewerClient'

export const metadata = {
    title: 'Scan Results | .p9th',
    description: 'View detailed forensic scan logs.',
}

export default function LogViewerPage() {
    return <LogViewerClient />
}
