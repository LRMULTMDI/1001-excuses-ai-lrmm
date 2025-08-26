
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const subscribeSchema = z.object({
  email: z.string().email(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = subscribeSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid email provided.' }, { status: 400 });
    }

    const { email } = parsed.data;

    // Check if email already exists
    const subscriptionsRef = collection(db, 'subscriptions');
    const q = query(subscriptionsRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      return NextResponse.json({ message: 'Email already subscribed.' }, { status: 200 });
    }

    // Add new email to the subscriptions collection
    await addDoc(subscriptionsRef, {
      email,
      subscribedAt: new Date(),
    });

    return NextResponse.json({ message: 'Subscription successful.' }, { status: 201 });
  } catch (error) {
    console.error('Error in subscription route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
