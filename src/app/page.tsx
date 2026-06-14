
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Zap, Shield, Cpu, RefreshCw, Layers, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-tech');
  
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <header className="fixed top-0 w-full z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-headline font-bold">M</span>
            </div>
            <span className="font-headline font-bold text-xl tracking-tight">MAHI AI II</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">Infrastructure</a>
            <a href="#capabilities" className="text-sm font-medium hover:text-primary transition-colors">Capabilities</a>
            <Button asChild variant="default" size="sm" className="font-headline">
              <Link href="/chat">Enter Console</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="relative py-24 overflow-hidden">
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-accent text-xs font-bold mb-6 border border-border">
                <RefreshCw className="w-3 h-3 animate-spin-slow" />
                INTELLIGENT API ROTATION ACTIVE
              </div>
              <h1 className="text-5xl md:text-7xl font-headline font-bold mb-6 leading-tight">
                High-Density <span className="text-primary">Intelligence</span> for the Next Era.
              </h1>
              <p className="text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
                Experience the precision of Gemini 3 Flash with an optimized interface designed for high-throughput workflows and continuous uptime through automated key rotation.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="font-headline h-14 px-8 text-lg">
                  <Link href="/chat">
                    Enter Console <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="font-headline h-14 px-8 text-lg">
                  Read Documentation
                </Button>
              </div>
            </div>
          </div>
          <div className="absolute right-0 top-0 w-1/2 h-full opacity-20 pointer-events-none">
            {heroImage && (
              <Image 
                src={heroImage.imageUrl} 
                alt="Tech visualization" 
                fill 
                className="object-cover"
                data-ai-hint={heroImage.imageHint}
              />
            )}
          </div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="py-24 bg-secondary/30">
          <div className="container mx-auto px-4">
            <div className="mb-16">
              <h2 className="text-3xl font-headline font-bold mb-4">Core Infrastructure</h2>
              <div className="w-20 h-1 bg-primary mb-6"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <RefreshCw className="w-10 h-10 text-primary" />,
                  title: "Quad-Key Rotation",
                  description: "Automatically cycles through four redundant API keys to bypass rate limits and ensure zero downtime for critical processing."
                },
                {
                  icon: <Zap className="w-10 h-10 text-primary" />,
                  title: "Flash Optimization",
                  description: "Leverages the ultra-low latency of gemini-3-flash-preview for real-time streaming and rapid context understanding."
                },
                {
                  icon: <Shield className="w-10 h-10 text-primary" />,
                  title: "Env-Shielded",
                  description: "End-to-end encryption for API keys and state management, keeping your session secure within a deep-charcoal sandbox."
                }
              ].map((item, i) => (
                <Card key={i} className="bg-card/50 border-border hover:border-primary/50 transition-all duration-300">
                  <CardContent className="pt-8 p-6">
                    <div className="mb-6">{item.icon}</div>
                    <h3 className="text-xl font-headline font-bold mb-3">{item.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities - High Density Grid */}
        <section id="capabilities" className="py-24 border-t border-border">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
              <div className="max-w-xl">
                <h2 className="text-3xl font-headline font-bold mb-4">Platform Capabilities</h2>
                <p className="text-muted-foreground">Mahi AI II is engineered for developers and researchers who require persistent, high-performance LLM access without interruptions.</p>
              </div>
              <Button asChild variant="link" className="text-primary font-headline p-0 h-auto">
                <Link href="/chat">
                  View all features <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: <Cpu />, label: "Contextual Threading", detail: "Maintains state across long sessions" },
                { icon: <Layers />, label: "Markdown Syntax", detail: "Beautiful code and text rendering" },
                { icon: <Terminal />, label: "Dev-First Layout", detail: "Clean, high-legibility body fonts" },
                { icon: <RefreshCw />, label: "Key Load Balancing", detail: "Dynamic API distribution logic" },
              ].map((item, i) => (
                <div key={i} className="p-6 rounded-lg border bg-card hover:bg-secondary/50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary mb-4">
                    {item.icon}
                  </div>
                  <h4 className="font-headline font-bold mb-2">{item.label}</h4>
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-16 bg-card border rounded-2xl p-8 md:p-12 overflow-hidden relative">
              <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <h3 className="text-3xl font-headline font-bold mb-6">Designed for Precision.</h3>
                  <div className="space-y-6">
                    <p className="text-muted-foreground">Our interface follows the "Gemini Minimal" design philosophy, removing unnecessary clutter to focus on the content. The Soft Lavender accents guide your eye to key model outputs and state transitions.</p>
                    <ul className="space-y-3">
                      <li className="flex items-center gap-3 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent"></div>
                        Vibrant Sky Blue Primary Theme
                      </li>
                      <li className="flex items-center gap-3 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent"></div>
                        High-Contrast Deep Charcoal Surfaces
                      </li>
                      <li className="flex items-center gap-3 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent"></div>
                        Thin-Stroke Linear Iconography
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="aspect-square bg-secondary/50 rounded-xl border flex items-center justify-center p-8 relative">
                   <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 pointer-events-none"></div>
                   <div className="text-center">
                     <Terminal className="w-16 h-16 mx-auto mb-4 text-primary opacity-50" />
                     <p className="text-sm font-mono text-muted-foreground">SYSTEM_READY</p>
                     <p className="text-xs font-mono text-muted-foreground/60 mt-2">API_KEYS: [SECURED]</p>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 bg-secondary/10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-headline font-bold text-xs">M</span>
              </div>
              <span className="font-headline font-bold">MAHI AI II</span>
            </div>
            <div className="text-sm text-muted-foreground">
              © 2024 Mahi AI Systems. Built with precision and clarity.
            </div>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground">Privacy</a>
              <a href="#" className="hover:text-foreground">Terms</a>
              <a href="#" className="hover:text-foreground">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
