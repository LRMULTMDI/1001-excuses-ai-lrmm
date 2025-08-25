
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Lightbulb, WandSparkles } from 'lucide-react';

export function HowToGuide() {
  return (
    <div className="text-center py-16 border-2 border-dashed border-border/50 rounded-lg">
      <h2 className="text-2xl font-bold tracking-tight mb-4">How It Works</h2>
      <p className="text-muted-foreground mb-10 max-w-2xl mx-auto">
        Craft the perfect excuse in just a few clicks. Follow these simple steps to get started.
      </p>
      <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto text-left">
        <Card className="bg-card/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
                <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                    <FileText className="h-6 w-6" />
                </div>
                <span className="text-xl font-semibold">Step 1: Describe</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Start by telling us your situation in the text box above. What do you need an excuse for? The more detail, the better!
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-3">
                    <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                        <Lightbulb className="h-6 w-6" />
                    </div>
                    <span className="text-xl font-semibold">Step 2: Customize</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">
                Fine-tune your excuse. Choose the tone, category, length, and even an image style to match your needs perfectly.
                </p>
            </CardContent>
        </Card>
        <Card className="bg-card/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-3">
                    <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                        <WandSparkles className="h-6 w-6" />
                    </div>
                    <span className="text-xl font-semibold">Step 3: Generate</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">
                Hit the "Generate Excuse" button and let our AI work its magic. Your custom excuse will appear below in seconds.
                </p>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
