import React, { useState, useEffect } from 'react';
import { doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Car, MapPin, Power } from 'lucide-react';

export function DriverPortal() {
  const [driver, setDriver] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;
    const unsub = onSnapshot(doc(db, 'drivers', auth.currentUser.uid), (doc) => {
      if (doc.exists()) {
        setDriver(doc.data());
        setIsOnline(doc.data().isOnline);
      }
    });
    return () => unsub();
  }, []);

  const toggleOnlineStatus = async () => {
    if (!auth.currentUser) return;
    const newStatus = !isOnline;
    setIsOnline(newStatus);
    await updateDoc(doc(db, 'drivers', auth.currentUser.uid), { isOnline: newStatus });
  };

  if (!driver) {
    return (
      <Card className="max-w-md mx-auto mt-10">
        <CardHeader>
          <CardTitle>Driver Registration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>Please complete your registration to start driving.</p>
          {/* Add registration form fields here */}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-4 p-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Driver Status</CardTitle>
          <Power className={`h-4 w-4 ${isOnline ? 'text-green-500' : 'text-red-500'}`} />
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Switch checked={isOnline} onCheckedChange={toggleOnlineStatus} />
              <Label>{isOnline ? 'Online' : 'Offline'}</Label>
            </div>
            <Badge variant={isOnline ? 'default' : 'secondary'}>
              {driver.vehicleType.toUpperCase()}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vehicle Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Car className="h-4 w-4" />
            <span>{driver.vehicleNumber}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
