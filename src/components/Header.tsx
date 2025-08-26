
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { MessageSquareQuote, Menu, Moon, Sun, Bell, Share2 } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useTheme } from 'next-themes';
import { useToast } from '@/hooks/use-toast';

const Header = () => {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const navLinks = [
    { href: '/', label: 'Generator' },
    { href: '/templates', label: 'Templates' },
    { href: '/history', label: 'History' },
    { href: '/favorites', label: 'Favorites' },
    { href: '/notifications', label: 'Notifications', icon: Bell },
  ];
  
  const handleShare = async () => {
    const shareData = {
      title: 'One Thousand And One Excuses',
      text: 'Check out this AI-powered excuse generator for any situation!',
      url: window.location.origin,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error: any) {
        // Check if the user cancelled the share operation.
        if (error.name === 'AbortError') {
           toast({
            title: 'Sharing cancelled',
            description: "You decided not to share the app.",
          });
        } else {
            console.error('Error sharing:', error);
            // Fallback to copy link for other errors
            navigator.clipboard.writeText(shareData.url);
            toast({
              title: 'Link Copied',
              description: "Sharing failed. The app's link has been copied to your clipboard.",
            });
        }
      }
    } else {
      navigator.clipboard.writeText(shareData.url);
      toast({
        title: 'Link Copied',
        description: "Your browser doesn't support native sharing. The link has been copied to your clipboard.",
      });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-auto flex items-center">
          <Link href="/" className="flex items-center space-x-2">
            <MessageSquareQuote className="h-6 w-6 text-primary" />
            <span className="font-bold sm:inline-block">One Thousand And One Excuses</span>
          </Link>
        </div>
        <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-primary text-foreground/80 flex items-center gap-2"
            >
              {link.icon && <link.icon className="h-4 w-4" />}
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center ml-auto">
           <Button 
            variant="ghost" 
            size="icon" 
            className='hidden md:flex'
            onClick={handleShare}
            aria-label="Share App"
          >
             <Share2 className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className='hidden md:flex'
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme"
          >
             <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
             <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
                <Link href="/" className="flex items-center space-x-2 mb-8">
                    <MessageSquareQuote className="h-6 w-6 text-primary" />
                    <span className="font-bold">One Thousand And One Excuses</span>
                </Link>
              <nav className="grid gap-6 text-lg font-medium">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
                  >
                     {link.icon && <link.icon className="h-5 w-5" />}
                    {link.label}
                  </Link>
                ))}
                 <button
                    onClick={handleShare}
                    className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground text-lg font-medium"
                  >
                    <Share2 className="h-5 w-5" />
                    Share App
                 </button>
                 <div className="flex items-center gap-4 px-2.5 text-muted-foreground">
                    <span>Theme</span>
                    <div className="ml-auto">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        aria-label="Toggle theme"
                      >
                         <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                         <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                      </Button>
                    </div>
                 </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
