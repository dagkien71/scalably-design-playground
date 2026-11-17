import React, { useState } from 'react'
import { ShieldCheck, CreditCard, Wallet, Lock, CheckCircle2, ArrowRight } from 'lucide-react'

export const CheckoutPage: React.FC = () => {
  const [method, setMethod] = useState<'card' | 'credit' | 'crypto'>('card')
  const [completed, setCompleted] = useState(false)

  if (completed) {
    return (
      <div className="max-w-lg mx-auto my-12 p-8 bg-white rounded-3xl border border-gray-200/80 shadow-xl text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-gray-900">Payment Successful!</h2>
        <p className="text-xs text-gray-600">
          Your transaction has been confirmed on the Scalably Ledger. Your digital membership pass and NFT ticket have been minted to your wallet.
        </p>
        <div className="p-4 bg-gray-50 rounded-2xl text-left text-xs font-mono space-y-1.5 text-gray-600">
          <p><span className="text-gray-400">Order ID:</span> SC-2026-98421</p>
          <p><span className="text-gray-400">Amount Paid:</span> $120.00 USD</p>
          <p><span className="text-gray-400">Payment Method:</span> Credit Card (•••• 4242)</p>
          <p><span className="text-gray-400">Timestamp:</span> 2026-11-16 14:03 UTC</p>
        </div>
        <button 
          onClick={() => setCompleted(false)}
          className="w-full py-3 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary/90 transition"
        >
          Back to Playground
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Lock className="w-4 h-4 text-emerald-600" />
        <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
          256-Bit SSL Encrypted Checkout
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left: Payment Method Form */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-900">Select Payment Method</h2>

            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'card', label: 'Credit Card', icon: CreditCard },
                { id: 'credit', label: 'Scalably Credit', icon: Wallet },
                { id: 'crypto', label: 'Web3 Wallet', icon: ShieldCheck }
              ].map((m) => {
                const Icon = m.icon
                const isSel = method === m.id
                return (
                  <button
                    key={m.id}
                    onClick={() => setMethod(m.id as any)}
                    className={`p-4 rounded-2xl border flex flex-col items-center gap-2 text-xs font-semibold transition ${
                      isSel ? 'border-primary bg-primary/5 text-primary ring-2 ring-primary/20' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{m.label}</span>
                  </button>
                )
              })}
            </div>

            {method === 'card' && (
              <div className="space-y-4 pt-2">
                <div>
                  <label className="text-xs font-medium text-gray-700">Cardholder Name</label>
                  <input className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-primary" defaultValue="Takashi Murakami" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Card Number</label>
                  <input className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-primary" defaultValue="4242 •••• •••• 4242" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-700">Expiry (MM/YY)</label>
                    <input className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-primary" defaultValue="08/29" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-700">CVV / CVC</label>
                    <input className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-primary" defaultValue="•••" type="password" />
                  </div>
                </div>
              </div>
            )}

            {method === 'credit' && (
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 space-y-1">
                <p className="font-bold">Scalably Credit Balance: 450 Credits ($450.00 USD)</p>
                <p className="text-amber-700">120 credits will be deducted from your community account upon confirming.</p>
              </div>
            )}

            {method === 'crypto' && (
              <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-200 text-xs text-indigo-900 space-y-1">
                <p className="font-bold">Connected Wallet: 0x8aF...3b9D (Polygon)</p>
                <p className="text-indigo-700">Contract will execute an instant gas-optimized transfer of 120 USDC.</p>
              </div>
            )}

            <button
              onClick={() => setCompleted(true)}
              className="w-full py-3.5 rounded-2xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition shadow-md flex items-center justify-center gap-2"
            >
              <span>Confirm & Pay $120.00 USD</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-sm space-y-4 h-fit">
          <h3 className="font-bold text-gray-900 text-sm">Order Summary</h3>
          <div className="border-b border-gray-100 pb-4 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="text-gray-600 font-medium">Lumaris Arena Tier 2 Pass</span>
              <span className="font-bold text-gray-900">$120.00</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Scalably Platform Fee (0%)</span>
              <span>$0.00</span>
            </div>
            <div className="flex justify-between text-xs text-emerald-600">
              <span>Community Early Bird Discount</span>
              <span>-$10.00</span>
            </div>
          </div>
          <div className="flex justify-between items-baseline pt-1">
            <span className="font-bold text-gray-900 text-sm">Total Due</span>
            <span className="font-black text-xl text-primary">$110.00 USD</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage

