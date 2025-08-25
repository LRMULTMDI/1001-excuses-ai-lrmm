
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { MessageSquareQuote, Menu, LogIn, Moon, Sun, User, LogOut, UserPlus } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useTheme } from 'next-themes';
import { useAuth } from '@/hooks/useAuth';

const Header = () => {
  const { theme, setTheme } = useTheme();
  const { user, signOut } = useAuth();

  const navLinks = [
    { href: '/', label: 'Generator' },
    { href: '/templates', label: 'Templates' },
    { href: '/history', label: 'History' },
    { href: '/favorites', label: 'Favorites' },
  ];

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
              className="transition-colors hover:text-primary text-foreground/80"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center ml-auto">
          {user ? (
            <>
              <Button variant="ghost" className='hidden md:flex' asChild>
                <Link href="/settings">
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </Button>
               <Button variant="ghost" className='hidden md:flex' onClick={signOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
              </Button>
            </>
          ) : (
            <div className='hidden md:flex items-center gap-2'>
              <Button variant="ghost" asChild>
                <Link href="/settings">
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
                </Link>
              </Button>
              <Button asChild>
                <Link href="/signup">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Sign Up
                </Link>
              </Button>
            </div>
          )}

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
                    {link.label}
                  </Link>
                ))}
                 {user ? (
                   <>
                    <Link href="/settings" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">
                      <User className="h-5 w-5" />
                      Profile
                    </Link>
                    <Button variant="outline" onClick={signOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                   </>
                  ) : (
                    <div className='grid gap-4'>
                      <Button variant="outline" asChild>
                        <Link href="/settings">
                          <LogIn className="mr-2 h-4 w-4" />
                          Sign In
                        </Link>
                      </Button>
                      <Button asChild>
                        <Link href="/signup">
                          <UserPlus className="mr-2 h-4 w-4" />
                          Sign Up
                        </Link>
                      </Button>
                    </div>
                  )}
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
