import React, { useState } from 'react';
import { Search, Download, CheckCircle, XCircle, AlertTriangle, CreditCard } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';

interface TransactionsProps {
  transactions?: any[];
}

export function Transactions({ transactions = [] }: TransactionsProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const handleApprove = async (id: string) => {
    try {
      await updateDoc(doc(db, 'transactions', id), { status: 'Success' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `transactions/${id}`);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await updateDoc(doc(db, 'transactions', id), { status: 'Failed' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `transactions/${id}`);
    }
  };

  const handleFlag = async (id: string) => {
    try {
      await updateDoc(doc(db, 'transactions', id), { status: 'Flagged' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `transactions/${id}`);
    }
  };

  const filtered = transactions.filter(t => 
    t.user.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Transactions & Payments</h2>
          <p className="text-sm text-gray-500">Monitor and approve financial activities.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-grow sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search transactions..."
              className="w-full pl-9 pr-4 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => console.log('Exporting report as CSV...')}
            className="flex items-center gap-1.5 bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap text-sm font-medium"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                <th className="p-4 font-semibold">Transaction ID</th>
                <th className="p-4 font-semibold">User Name</th>
                <th className="p-4 font-semibold">Amount & Type</th>
                <th className="p-4 font-semibold">Method</th>
                <th className="p-4 font-semibold">Date & Time</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((txn) => (
                <tr key={txn.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-mono text-sm text-gray-600">{txn.id}</td>
                  <td className="p-4 font-medium text-gray-900">{txn.user}</td>
                  <td className="p-4">
                    <p className={`font-bold ${txn.type === 'Withdrawal' ? 'text-red-600' : 'text-green-600'}`}>
                      {txn.type === 'Withdrawal' ? '-' : '+'}${txn.amount.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">{txn.type}</p>
                  </td>
                  <td className="p-4 text-sm text-gray-600">{txn.method}</td>
                  <td className="p-4 text-sm text-gray-500">{txn.date}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      txn.status === 'Success' ? 'bg-green-100 text-green-800' :
                      txn.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                      txn.status === 'Flagged' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {txn.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      {txn.status === 'Pending' && txn.type === 'Withdrawal' && (
                        <>
                          <button 
                            onClick={() => handleApprove(txn.id)}
                            className="p-2 text-gray-400 hover:text-green-600 transition-colors" 
                            title="Approve Withdrawal"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleReject(txn.id)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors" 
                            title="Reject Withdrawal"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </>
                      )}
                      {txn.status !== 'Flagged' && (
                        <button 
                          onClick={() => handleFlag(txn.id)}
                          className="p-2 text-gray-400 hover:text-orange-600 transition-colors" 
                          title="Flag Suspicious"
                        >
                          <AlertTriangle className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">
                    No transactions found matching "{searchTerm}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
