import React, { useState } from 'react'
import { Star, ThumbsUp, DollarSign, MessageSquare, Send, CheckCircle2 } from 'lucide-react'

export const ReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState([
    {
      id: 1,
      author: 'Aoi Tanaka',
      avatar: 'A',
      rating: 5,
      date: '2 days ago',
      title: 'Amazing Tokyo Arena Experience!',
      content: 'The ticketing verification via Scalably Pass was instantaneous at the stadium gates. Best community-organized esports event in Japan so far!',
      likes: 24,
      tipped: '$15 USD tip sent'
    },
    {
      id: 2,
      author: 'Marcus Sterling',
      avatar: 'M',
      rating: 5,
      date: '5 days ago',
      title: 'Exceptional transparency and real-time updates',
      content: 'Loved the direct communication through the community feed. Merch package arrived within 48 hours of pledging.',
      likes: 18,
      tipped: '$25 USD tip sent'
    }
  ])

  const [newReviewText, setNewReviewText] = useState('')
  const [newRating, setNewRating] = useState(5)

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newReviewText.trim()) return
    setReviews([
      {
        id: Date.now(),
        author: 'Current User (You)',
        avatar: 'U',
        rating: newRating,
        date: 'Just now',
        title: 'Community Feedback',
        content: newReviewText,
        likes: 1,
        tipped: '$5 USD tip sent'
      },
      ...reviews
    ])
    setNewReviewText('')
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header & Overall Rating */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary">Reviews & Feedback</span>
          <h1 className="text-2xl font-black text-gray-900 mt-1">Community Reviews & Tip Economy</h1>
          <p className="text-xs text-gray-500 mt-1">Authentic reviews verified by on-chain membership passes</p>
        </div>

        <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
          <div className="text-center">
            <p className="text-3xl font-black text-gray-900">4.9</p>
            <div className="flex items-center gap-0.5 text-amber-400 mt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <p className="text-[10px] text-gray-400 mt-0.5">382 ratings</p>
          </div>
          <div className="border-l border-gray-200 pl-4 space-y-1 text-xs text-gray-600">
            <p><strong>100%</strong> Verified Backers</p>
            <p><strong>$4,210</strong> Tips Distributed</p>
          </div>
        </div>
      </div>

      {/* Write a Review Box */}
      <form onSubmit={handleAddReview} className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-gray-900">Leave a Verified Review & Tip</h3>
        
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Your Rating:</span>
          <div className="flex items-center gap-1 text-amber-400">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setNewRating(star)}
                className="focus:outline-none"
              >
                <Star className={`w-5 h-5 ${star <= newRating ? 'fill-current text-amber-400' : 'text-gray-300'}`} />
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={newReviewText}
          onChange={(e) => setNewReviewText(e.target.value)}
          placeholder="Share your experience with the community, crowdfunding project, or merchandise..."
          className="w-full p-4 rounded-2xl border border-gray-200 text-xs focus:outline-none focus:border-primary min-h-[90px]"
        />

        <div className="flex items-center justify-between">
          <span className="text-xs text-emerald-600 flex items-center gap-1 font-medium">
            <DollarSign className="w-3.5 h-3.5" /> Optional $5 Creator Tip attached
          </span>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary/90 transition shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publish Review</span>
          </button>
        </div>
      </form>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map((rev) => (
          <div key={rev.id} className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                  {rev.avatar}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm text-gray-900">{rev.author}</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                      Verified Member
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-amber-400 mt-0.5">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                    <span className="text-[11px] text-gray-400 font-normal ml-1">• {rev.date}</span>
                  </div>
                </div>
              </div>

              {rev.tipped && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                  {rev.tipped}
                </span>
              )}
            </div>

            <h4 className="font-bold text-sm text-gray-900">{rev.title}</h4>
            <p className="text-xs text-gray-600 leading-relaxed">{rev.content}</p>

            <div className="flex items-center gap-4 pt-2 text-xs text-gray-500 border-t border-gray-100">
              <button className="flex items-center gap-1 hover:text-primary transition">
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Helpful ({rev.likes})</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ReviewsPage
