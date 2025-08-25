
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { excuseTemplates } from '@/lib/templates';
import { Separator } from '@/components/ui/separator';

export default function TemplatesPage() {
  return (
    <div className="container mx-auto max-w-5xl py-8 md:py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Excuse Templates</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Need an excuse in a hurry? Pick a template to get started.
        </p>
      </div>
      
      <div className="space-y-12">
        {excuseTemplates.map((category) => (
          <div key={category.category}>
            <h2 className="text-2xl font-bold tracking-tight mb-4">{category.category}</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {category.templates.map((template) => (
                <Link
                  key={template.title}
                  href={`/?situation=${encodeURIComponent(template.situation)}`}
                  className="group block"
                >
                  <Card className="h-full transition-all duration-300 group-hover:border-primary group-hover:shadow-lg group-hover:-translate-y-1">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3">
                        <span className="text-2xl">{template.emoji}</span>
                        <span>{template.title}</span>
                      </CardTitle>
                      <CardDescription>{template.situation}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
