import { AppSidebar } from '@/components/navigation/AppSidebar';

export default function Dashboard() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Welcome to DocRx Dashboard</h1>
          <p className="text-lg text-muted-foreground">Start by creating a new prescription or exploring your recent activity.</p>
          <a href="/create" className="inline-block mt-6 px-6 py-3 bg-primary text-primary-foreground rounded hover:bg-blue-600 transition">Create Prescription</a>
        </div>
      </main>
    </div>
  );
}
