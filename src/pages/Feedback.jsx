import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, Send, Star, MessageSquare, Film, Popcorn, Armchair, CreditCard } from 'lucide-react';
import TextReveal from '../components/TextReveal';

const CATEGORIES = [
  { id: 'overall', label: 'Overall', icon: Film },
  { id: 'movies', label: 'Movies', icon: Popcorn },
  { id: 'seats', label: 'Booking', icon: Armchair },
  { id: 'payment', label: 'Payment', icon: CreditCard },
];

export default function Feedback() {
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [category, setCategory] = useState('overall');
  const [feedback, setFeedback] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef(null);
  const successRef = useRef(null);

  useGSAP(() => {
    gsap.from('.feedback-form-section', {
      y: 40,
      opacity: 0,
      duration: 0.7,
      delay: 0.4,
      ease: 'power3.out',
    });
    gsap.from('.category-btn', {
      y: 20,
      opacity: 0,
      stagger: 0.08,
      duration: 0.5,
      delay: 0.6,
      ease: 'power3.out',
    });
  }, { scope: formRef });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rating || !feedback.trim()) return;

    // Animate form out, success in
    const tl = gsap.timeline();
    tl.to(formRef.current, {
      y: -20,
      opacity: 0,
      duration: 0.35,
      ease: 'power3.in',
      onComplete: () => setSubmitted(true),
    });
  };

  useGSAP(() => {
    if (!submitted || !successRef.current) return;

    const tl = gsap.timeline();
    tl.fromTo(
      successRef.current,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
    );
    tl.from('.success-icon', {
      scale: 0,
      rotation: -180,
      duration: 0.5,
      ease: 'back.out(1.7)',
    }, '-=0.3');
    tl.from('.success-text', {
      y: 15,
      opacity: 0,
      stagger: 0.1,
      duration: 0.4,
      ease: 'power3.out',
    }, '-=0.2');
  }, { dependencies: [submitted] });

  return (
    <div style={{ paddingTop: '72px', minHeight: '100vh' }}>
      {/* Header area */}
      <div
        style={{
          padding: '3rem 3rem 0',
          position: 'relative',
        }}
      >
        <Link
          to="/"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--color-smoke)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            fontFamily: 'var(--font-body)',
            fontSize: '0.85rem',
            marginBottom: '2rem',
            textDecoration: 'none',
          }}
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div style={{ maxWidth: '700px' }}>
          <TextReveal
            text="YOUR VOICE MATTERS"
            splitMode="chars"
            className="text-section"
            tag="h1"
          />
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '1rem',
              fontWeight: 300,
              color: 'var(--color-smoke)',
              marginTop: '0.75rem',
              lineHeight: 1.6,
              maxWidth: '500px',
            }}
          >
            Help us make EOS Cinemas better. Share your experience — every detail matters to us.
          </p>
        </div>
      </div>

      {/* Content */}
      {!submitted ? (
        <div
          ref={formRef}
          style={{
            padding: '2.5rem 3rem 4rem',
            maxWidth: '750px',
          }}
        >
          <form onSubmit={handleSubmit}>
            {/* Category selector */}
            <div className="feedback-form-section" style={{ marginBottom: '2.5rem' }}>
              <label
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.85rem',
                  letterSpacing: '0.15em',
                  color: 'var(--color-bone)',
                  display: 'block',
                  marginBottom: '0.75rem',
                }}
              >
                WHAT ARE YOU REVIEWING?
              </label>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className="category-btn"
                      onClick={() => setCategory(cat.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.6rem 1.2rem',
                        background: isActive ? 'var(--color-flare)' : 'transparent',
                        border: `1px solid ${isActive ? 'var(--color-flare)' : 'var(--color-iron)'}`,
                        color: isActive ? 'var(--color-chalk)' : 'var(--color-smoke)',
                        fontFamily: 'var(--font-display)',
                        fontSize: '0.85rem',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <Icon size={16} />
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Star Rating */}
            <div className="feedback-form-section" style={{ marginBottom: '2.5rem' }}>
              <label
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.85rem',
                  letterSpacing: '0.15em',
                  color: 'var(--color-bone)',
                  display: 'block',
                  marginBottom: '0.75rem',
                }}
              >
                HOW WAS YOUR EXPERIENCE?
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= (hoveredStar || rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredStar(star)}
                      onMouseLeave={() => setHoveredStar(0)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0.25rem',
                        transition: 'transform 0.15s ease',
                        transform: isFilled ? 'scale(1.15)' : 'scale(1)',
                      }}
                    >
                      <Star
                        size={32}
                        fill={isFilled ? 'var(--color-ember)' : 'transparent'}
                        color={isFilled ? 'var(--color-ember)' : 'var(--color-iron)'}
                        strokeWidth={1.5}
                      />
                    </button>
                  );
                })}
                <span
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.8rem',
                    fontWeight: 300,
                    color: 'var(--color-smoke)',
                    marginLeft: '0.75rem',
                  }}
                >
                  {rating === 0 && 'Select a rating'}
                  {rating === 1 && 'Poor'}
                  {rating === 2 && 'Fair'}
                  {rating === 3 && 'Good'}
                  {rating === 4 && 'Great'}
                  {rating === 5 && 'Excellent'}
                </span>
              </div>
            </div>

            {/* Feedback Textarea */}
            <div className="feedback-form-section" style={{ marginBottom: '2rem' }}>
              <label
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.85rem',
                  letterSpacing: '0.15em',
                  color: 'var(--color-bone)',
                  display: 'block',
                  marginBottom: '0.75rem',
                }}
              >
                TELL US MORE
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="What did you love? What could we improve? Be specific — it helps us prioritize."
                rows={5}
                style={{
                  width: '100%',
                  padding: '1rem',
                  background: 'var(--color-carbon)',
                  border: '1px solid var(--color-iron)',
                  color: 'var(--color-bone)',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.95rem',
                  fontWeight: 300,
                  lineHeight: 1.6,
                  resize: 'vertical',
                  outline: 'none',
                  transition: 'border-color 0.2s ease',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--color-flare)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--color-iron)')}
              />
            </div>

            {/* Name & Email row */}
            <div
              className="feedback-form-section"
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1.5rem',
                marginBottom: '2.5rem',
              }}
            >
              <div>
                <label
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.75rem',
                    letterSpacing: '0.12em',
                    color: 'var(--color-smoke)',
                    display: 'block',
                    marginBottom: '0.4rem',
                  }}
                >
                  NAME (OPTIONAL)
                </label>
                <input
                  type="text"
                  className="input-underline"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.75rem',
                    letterSpacing: '0.12em',
                    color: 'var(--color-smoke)',
                    display: 'block',
                    marginBottom: '0.4rem',
                  }}
                >
                  EMAIL (OPTIONAL)
                </label>
                <input
                  type="email"
                  className="input-underline"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn-flare"
              style={{
                opacity: rating && feedback.trim() ? 1 : 0.4,
                pointerEvents: rating && feedback.trim() ? 'auto' : 'none',
              }}
            >
              SUBMIT FEEDBACK <Send size={16} />
            </button>
          </form>
        </div>
      ) : (
        /* Success State */
        <div
          ref={successRef}
          style={{
            padding: '4rem 3rem',
            maxWidth: '600px',
            textAlign: 'center',
            margin: '0 auto',
            opacity: 0,
          }}
        >
          {/* Animated checkmark */}
          <div
            className="success-icon"
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'var(--color-flare)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 2rem',
            }}
          >
            <MessageSquare size={32} color="var(--color-chalk)" />
          </div>

          <div
            className="success-text"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2.5rem',
              color: 'var(--color-chalk)',
              marginBottom: '0.5rem',
            }}
          >
            THANK YOU
          </div>

          <p
            className="success-text"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '1rem',
              fontWeight: 300,
              color: 'var(--color-smoke)',
              lineHeight: 1.6,
              marginBottom: '0.5rem',
            }}
          >
            Your feedback has been received. It means more than you know.
          </p>

          <p
            className="success-text"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.85rem',
              fontWeight: 300,
              color: 'var(--color-iron)',
              marginBottom: '2.5rem',
            }}
          >
            You rated us {rating}/5 stars for{' '}
            {CATEGORIES.find((c) => c.id === category)?.label || 'Overall'}
          </p>

          <div className="success-text" style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <Link to="/" className="btn-flare" style={{ textDecoration: 'none' }}>
              Back to Home
            </Link>
            <button
              className="btn-ghost"
              onClick={() => {
                setSubmitted(false);
                setRating(0);
                setFeedback('');
                setCategory('overall');
              }}
            >
              Submit Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
