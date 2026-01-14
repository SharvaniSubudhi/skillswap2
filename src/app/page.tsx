import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Handshake, BookOpen, BrainCircuit, Users, Twitter, Github, Linkedin } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Handshake className="h-8 w-8 text-primary" />
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              SkillSwap Connect
            </h1>
          </Link>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" asChild>
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Sign Up</Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="w-full py-20 md:py-32 lg:py-40">
          <div className="container grid gap-10 px-4 md:grid-cols-2 md:px-6 items-center">
            <div className="flex flex-col items-start space-y-6 text-left">
              <div className="space-y-4">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none">
                  Trade Knowledge, Not Money.
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  A peer-to-peer community where you teach to earn credits, and spend credits to learn.
                </p>
              </div>
              <div className="space-x-4">
                <Button size="lg" asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Link href="/signup">Get Started</Link>
                </Button>
              </div>
            </div>
            <div className="h-[300px] md:h-[400px]">
                 <Image
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80"
                    alt="People collaborating"
                    width={800}
                    height={400}
                    className="h-full w-full rounded-2xl object-cover shadow-xl"
                    data-ai-hint="people collaborating"
                />
            </div>
          </div>
        </section>

        <section id="how-it-works" className="w-full bg-secondary py-20 md:py-24">
            <div className="container px-4 md:px-6">
                 <div className="flex flex-col items-center space-y-4 text-center mb-12">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">How It Works</h2>
                    <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                        A simple loop of learning, teaching, and connecting.
                    </p>
                </div>
                <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-3">
                     <Card className="shadow-md transition-transform duration-300 hover:scale-105 hover:shadow-lg">
                        <CardHeader className="items-center">
                           <div className="rounded-full bg-primary/10 p-3">
                             <BookOpen className="h-8 w-8 text-primary" />
                           </div>
                           <CardTitle className="mt-4">Learn</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                            <p className="text-muted-foreground">Book 1-on-1 sessions with experts in any technical skill you can imagine.</p>
                        </CardContent>
                    </Card>
                     <Card className="shadow-md transition-transform duration-300 hover:scale-105 hover:shadow-lg">
                        <CardHeader className="items-center">
                            <div className="rounded-full bg-primary/10 p-3">
                                <BrainCircuit className="h-8 w-8 text-primary" />
                            </div>
                           <CardTitle className="mt-4">Teach</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                             <p className="text-muted-foreground">Share your skills with others to earn credits and solidify your own knowledge.</p>
                        </CardContent>
                    </Card>
                     <Card className="shadow-md transition-transform duration-300 hover:scale-105 hover:shadow-lg">
                        <CardHeader className="items-center">
                            <div className="rounded-full bg-primary/10 p-3">
                                <Users className="h-8 w-8 text-primary" />
                            </div>
                           <CardTitle className="mt-4">Connect</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                             <p className="text-muted-foreground">Join a vibrant community of verified peers motivated to learn and grow together.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="container mx-auto flex h-20 max-w-7xl items-center justify-between px-4">
            <p className="text-sm text-muted-foreground">&copy; 2024 SkillSwap Connect. All rights reserved.</p>
            <div className="flex items-center space-x-4">
                <Button variant="ghost" size="icon" asChild>
                    <a href="#" target="_blank" rel="noopener noreferrer"><Twitter className="h-5 w-5" /></a>
                </Button>
                 <Button variant="ghost" size="icon" asChild>
                    <a href="#" target="_blank" rel="noopener noreferrer"><Github className="h-5 w-5" /></a>
                </Button>
                 <Button variant="ghost" size="icon" asChild>
                    <a href="#" target="_blank" rel="noopener noreferrer"><Linkedin className="h-5 w-5" /></a>
                </Button>
            </div>
        </div>
      </footer>
    </div>
  );
}
