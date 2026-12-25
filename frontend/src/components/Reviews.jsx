import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { reviewsApi } from '../services/api';

const stars = rating => '★'.repeat(rating) + '☆'.repeat(5 - rating);

export default function Reviews({ productId }) {
  const { notify } = useStore();
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ userName: '', rating: '5', text: '' });

  useEffect(() => {
    reviewsApi.forProduct(productId)
      .then(setReviews)
      .catch(error => notify(error.message, false));
  }, [productId]);

  async function submit(e) {
    e.preventDefault();
    try {
      const review = await reviewsApi.create({
        productId, userName: form.userName, rating: Number(form.rating), text: form.text
      });
      setReviews(old => [...old, review]);
      setForm({ userName: '', rating: '5', text: '' });
      notify('Thanks for your review');
    } catch (error) {
      notify(error.message, false);
    }
  }

  return (
    <div className="reviews-panel">
      {reviews.length ? reviews.map(review => (
        <div className="review" key={review.id}>
          <span className="stars">{stars(review.rating)}</span>
          <b>{review.userName}</b><p>{review.text}</p>
        </div>
      )) : <p className="muted">No reviews yet.</p>}
      <form className="stack-form" onSubmit={submit}>
        <input placeholder="Your name" minLength="2" required value={form.userName} onChange={e => setForm({ ...form, userName: e.target.value })} />
        <select value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })}>
          {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} stars</option>)}
        </select>
        <input placeholder="Write a review..." minLength="5" required value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} />
        <button className="button secondary" type="submit">Post review</button>
      </form>
    </div>
  );
}
