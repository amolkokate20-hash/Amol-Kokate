import React, { useState, useEffect } from 'react';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { MapPin, Car } from 'lucide-react';

export function RideBooking() {
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [rideStatus, setRideStatus] = useState<string | null>(null);

  const bookRide = async () => {
    if (!auth.currentUser || !pickup || !drop) return;
    
    await addDoc(collection(db, 'rides'), {
      userId: auth.currentUser.uid,
      pickup,
      drop,
      status: 'requested',
      createdAt: serverTimestamp()
    });
    setRideStatus('requested');
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Book a Ride</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Input placeholder="Pickup location" value={pickup} onChange={(e) => setPickup(e.target.value)} />
            <Input placeholder="Drop location" value={drop} onChange={(e) => setDrop(e.target.value)} />
          </div>
          <Button className="w-full" onClick={bookRide} disabled={!!rideStatus}>
            {rideStatus ? 'Ride Requested...' : 'Book Ride'}
          </Button>
        </CardContent>
      </Card>
      
      {rideStatus && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center font-medium">Status: {rideStatus.toUpperCase()}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
