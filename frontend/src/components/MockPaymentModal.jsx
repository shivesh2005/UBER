import { useEffect, useState } from 'react';
import api from '../lib/api';
import { createSocket } from '../lib/socket';

const makeTransactionId = () =>
  `TXN_${Date.now().toString(36).toUpperCase()}${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;

export default function MockPaymentModal({
  open,
  rideId,
  fare,
  onClose,
  onPaid
}) {
  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [phase, setPhase] = useState('form');
  const [transactionId, setTransactionId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setPhase('form');
      setError('');
      setTransactionId('');
    }
  }, [open]);

  if (!open) return null;

  const validate = () => {
    if (method === 'upi' && !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
      return 'Enter a mock UPI ID such as user@okicici.';
    }

    if (method === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length !== 16) return 'Enter a fake 16-digit card number.';
      if (!/^\d{2}\/\d{2}$/.test(expiry)) return 'Use expiry format MM/YY.';
      if (!/^\d{3,4}$/.test(cvv)) return 'Enter a fake 3 or 4 digit CVV.';
    }

    return '';
  };

  const pay = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setPhase('processing');

    // Deliberate mock delay. This is not a real payment authorization.
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const txn = makeTransactionId();

    try {
      await api.post(
        '/api/rides/payment/mock-complete',
        { rideId, transactionId: txn },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      const socket = createSocket();
      socket?.emit('payment-completed', { rideId, transactionId: txn });
      socket?.disconnect();

      setTransactionId(txn);
      setPhase('success');
      onPaid?.({ rideId, transactionId: txn });
    } catch (err) {
      setError(err.response?.data?.message || 'Mock payment could not be saved.');
      setPhase('form');
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mock-payment-title"
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
      >
        {phase === 'processing' ? (
          <div className="py-12 text-center">
            <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
            <h2 className="mt-5 text-xl font-bold">Processing mock payment</h2>
            <p className="mt-2 text-sm text-gray-500">
              Simulating checkout. No real money is being transferred.
            </p>
          </div>
        ) : phase === 'success' ? (
          <div className="py-8 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-3xl text-green-700">
              ✓
            </div>
            <h2 className="mt-4 text-2xl font-bold">Payment Successful</h2>
            <p className="mt-2 text-gray-500">Mock transaction completed.</p>
            <p className="mt-4 break-all rounded-xl bg-gray-50 p-3 text-sm">
              {transactionId}
            </p>
            <button
              onClick={onClose}
              className="mt-6 w-full rounded-xl bg-black py-3 font-semibold text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Demo checkout
                </p>
                <h2 id="mock-payment-title" className="mt-1 text-2xl font-bold">
                  Pay ₹{Number(fare || 0).toLocaleString('en-IN')}
                </h2>
              </div>
              <button onClick={onClose} aria-label="Close payment" className="text-2xl text-gray-500">
                ×
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 rounded-xl bg-gray-100 p-1 text-sm font-semibold">
              {['upi', 'card', 'cash'].map((item) => (
                <button
                  key={item}
                  onClick={() => setMethod(item)}
                  className={`rounded-lg py-2 capitalize ${
                    method === item ? 'bg-white shadow' : 'text-gray-500'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              {method === 'upi' && (
                <>
                  <div className="mx-auto grid h-32 w-32 place-items-center rounded-xl border-2 border-dashed text-center text-xs text-gray-500">
                    DEMO QR
                    <br />
                    Not payable
                  </div>
                  <label className="block text-sm font-medium">
                    UPI ID
                    <input
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="user@okicici"
                      className="mt-1 w-full rounded-xl border p-3"
                    />
                  </label>
                </>
              )}

              {method === 'card' && (
                <>
                  <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    Use fake test details only. Do not enter a real card number or CVV.
                  </p>
                  <input
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                    placeholder="Fake 16-digit card number"
                    inputMode="numeric"
                    className="w-full rounded-xl border p-3"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value.slice(0, 5))}
                      placeholder="MM/YY"
                      className="rounded-xl border p-3"
                    />
                    <input
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="Fake CVV"
                      inputMode="numeric"
                      className="rounded-xl border p-3"
                    />
                  </div>
                </>
              )}

              {method === 'cash' && (
                <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                  Cash is selected. This demo will mark the mock payment as paid when you continue.
                </p>
              )}

              {error && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                onClick={pay}
                className="w-full rounded-xl bg-black py-4 font-semibold text-white"
              >
                Pay ₹{Number(fare || 0).toLocaleString('en-IN')}
              </button>

              <p className="text-center text-xs text-gray-400">
                Demo only — no real payment is processed.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}