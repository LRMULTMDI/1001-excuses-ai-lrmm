
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
  return (
    <div className="container mx-auto max-w-2xl py-8 md:py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-10">Settings</h1>

      <div className="space-y-12">
        <Card>
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>
              Sign in to save your history and favorites across devices.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <Button className="w-full" disabled>
              Sign in with Google
            </Button>
            <div className="flex items-center space-x-4">
              <Separator className="flex-1" />
              <span>OR</span>
              <Separator className="flex-1" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" disabled />
            </div>
             <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" disabled />
            </div>
            <Button className="w-full" disabled>Sign In with Email</Button>
            <p className="text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Button variant="link" className="p-0 h-auto" disabled>
                Sign up
              </Button>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Profile</CardTitle>
            <CardDescription>
              This information will be displayed publicly so be careful what you share.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Profile Picture</Label>
              <div className="flex items-center gap-4">
                  <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                    No Image
                  </div>
                  <Button variant="outline" disabled>Change</Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="displayName">Display Name</Label>
              <Input id="displayName" placeholder="Your Name" disabled />
            </div>
            <Button disabled>Update Profile</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
