import React, { useState } from 'react';
import { Send, Bell, Calendar, Tag, Image as ImageIcon, X } from 'lucide-react';

const initialSent = [
  { id: 1, type: 'offer', title: 'Weekend Mega Sale!', message: 'Get 50% off on all electronics this weekend.', target: 'All Users', time: '2 hours ago', image: '' },
  { id: 2, type: 'festival', title: 'Happy Gudhi Padwa!', message: 'Wishing you a prosperous new year. Claim your 100 bonus points.', target: 'Active Users', time: '1 day ago', image: '' },
];

export function Notifications() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('general');
  const [audience, setAudience] = useState('All Users');
  const [imageUrl, setImageUrl] = useState('');
  const [sentNotifications, setSentNotifications] = useState(initialSent);

  const handleSend = () => {
    if (!title || !message) return;
    const newNotif = {
      id: Date.now(),
      type,
      title,
      message,
      target: audience,
      time: 'Just now',
      image: imageUrl
    };
    setSentNotifications([newNotif, ...sentNotifications]);
    setTitle('');
    setMessage('');
    setImageUrl('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Notifications & Announcements</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-gray-800">
            <Send className="w-5 h-5 text-blue-500" />
            Send Push Notification
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notification Type</label>
              <div className="flex flex-wrap gap-3">
                <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${type === 'general' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <input type="radio" name="type" value="general" checked={type === 'general'} onChange={(e) => setType(e.target.value)} className="hidden" />
                  <Bell className={`w-4 h-4 ${type === 'general' ? 'text-blue-600' : 'text-gray-500'}`} />
                  <span className={`text-sm font-medium ${type === 'general' ? 'text-blue-700' : 'text-gray-700'}`}>General Update</span>
                </label>
                <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${type === 'offer' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <input type="radio" name="type" value="offer" checked={type === 'offer'} onChange={(e) => setType(e.target.value)} className="hidden" />
                  <Tag className={`w-4 h-4 ${type === 'offer' ? 'text-green-600' : 'text-gray-500'}`} />
                  <span className={`text-sm font-medium ${type === 'offer' ? 'text-blue-700' : 'text-gray-700'}`}>Offer Alert</span>
                </label>
                <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${type === 'festival' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <input type="radio" name="type" value="festival" checked={type === 'festival'} onChange={(e) => setType(e.target.value)} className="hidden" />
                  <Calendar className={`w-4 h-4 ${type === 'festival' ? 'text-purple-600' : 'text-gray-500'}`} />
                  <span className={`text-sm font-medium ${type === 'festival' ? 'text-blue-700' : 'text-gray-700'}`}>Festival</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                placeholder="e.g., Gudhi Padwa Special Offer!"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                placeholder="Enter your notification message here..."
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Image URL (Optional)</label>
              <div className="flex gap-2">
                <div className="relative flex-grow">
                  <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="https://example.com/image.jpg"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                </div>
                {imageUrl && (
                  <button onClick={() => setImageUrl('')} className="p-2 text-gray-400 hover:text-red-500 border border-gray-300 rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              {imageUrl && (
                <div className="mt-2 rounded-lg overflow-hidden border border-gray-200 h-32 w-full max-w-sm relative bg-gray-50">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/400x200?text=Invalid+Image+URL')} />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
              <select 
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
              >
                <option>All Users</option>
                <option>Active Users (Last 7 days)</option>
                <option>Inactive Users</option>
                <option>Users with Wallet Balance &gt; 0</option>
              </select>
            </div>

            <div className="pt-4">
              <button 
                onClick={handleSend}
                disabled={!title || !message}
                className="w-full sm:w-auto bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                Send Notification Now
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Recent Sent</h3>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {sentNotifications.map(notif => (
              <div key={notif.id} className="p-4 border border-gray-100 rounded-lg bg-gray-50">
                <div className="flex items-center gap-2 mb-2">
                  {notif.type === 'offer' && <Tag className="w-4 h-4 text-green-500" />}
                  {notif.type === 'festival' && <Calendar className="w-4 h-4 text-purple-500" />}
                  {notif.type === 'general' && <Bell className="w-4 h-4 text-blue-500" />}
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{notif.type}</span>
                </div>
                <h4 className="font-semibold text-gray-800 mb-1">{notif.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{notif.message}</p>
                {notif.image && (
                  <div className="mb-2 h-24 w-full rounded overflow-hidden">
                    <img src={notif.image} alt="Notification" className="w-full h-full object-cover" />
                  </div>
                )}
                <p className="text-xs text-gray-400">Sent to: {notif.target} • {notif.time}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
