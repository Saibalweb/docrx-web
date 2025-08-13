import AppLayout from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Helmet } from 'react-helmet-async';
import { NavLink } from 'react-router-dom';

const Index = () => {
  return (
    <AppLayout>
      <Helmet>
        <title>DocRx — Smart Prescription Builder</title>
        <meta name="description" content="DocRx helps doctors create prescriptions fast with live preview." />
        <link rel="canonical" href="/" />
      </Helmet>
      <section className="mx-auto max-w-2xl text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Welcome to DocRx</h1>
        <p className="text-lg text-muted-foreground">Create beautiful, structured prescriptions with a focused workflow and live preview.</p>
        <div className="flex gap-3 justify-center">
          <NavLink to="/create"><Button size="lg">Start Creating</Button></NavLink>
        </div>
      </section>
    </AppLayout>
  );
};

export default Index;
