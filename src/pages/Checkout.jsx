import React, { useRef, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowRight, Check, Download, Home } from 'lucide-react';
import { jsPDF } from 'jspdf';
import TextReveal from '../components/TextReveal';
import { useMovieById } from '../hooks/useMovies';

const STEPS = ['Personal Info', 'Payment', 'Confirmation'];

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { movieId, seats = [], total = 0, foodOrder = {}, seatTotal = 0, foodTotal = 0 } = location.state || {};
  const { movie, loading } = useMovieById(movieId);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  const contentRef = useRef(null);

  const handleNext = () => {
    // Animate content out then in
    if (contentRef.current) {
      gsap.to(contentRef.current, {
        x: -40,
        opacity: 0,
        duration: 0.25,
        ease: 'power3.in',
        onComplete: () => {
          setCurrentStep((prev) => Math.min(prev + 1, 2));
          gsap.fromTo(
            contentRef.current,
            { x: 40, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }
          );
        },
      });
    } else {
      setCurrentStep((prev) => Math.min(prev + 1, 2));
    }
  };

  const handleBack = () => {
    if (currentStep === 0) {
      navigate(-1);
      return;
    }
    if (contentRef.current) {
      gsap.to(contentRef.current, {
        x: 40,
        opacity: 0,
        duration: 0.25,
        ease: 'power3.in',
        onComplete: () => {
          setCurrentStep((prev) => Math.max(prev - 1, 0));
          gsap.fromTo(
            contentRef.current,
            { x: -40, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }
          );
        },
      });
    }
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <div className="mobile-p-base" style={{ paddingTop: '72px', minHeight: '100vh', maxWidth: '700px', margin: '0 auto', padding: '72px 2rem 4rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <h1 className="text-section">Loading movie...</h1>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="mobile-p-base" style={{ paddingTop: '72px', minHeight: '100vh', maxWidth: '700px', margin: '0 auto', padding: '72px 2rem 4rem', textAlign: 'center' }}>
        <h1 className="text-section">Movie not found</h1>
        <Link to="/" className="btn-flare" style={{ marginTop: '2rem', display: 'inline-flex' }}>
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="mobile-p-base" style={{ paddingTop: '72px', minHeight: '100vh', maxWidth: '700px', margin: '0 auto', padding: '72px 2rem 4rem' }}>
      {/* Back button */}
      <button
        onClick={handleBack}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--color-smoke)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.3rem',
          fontFamily: 'var(--font-body)',
          fontSize: '0.85rem',
          marginBottom: '2rem',
        }}
      >
        <ArrowLeft size={16} /> {currentStep === 0 ? 'Back to Seats' : 'Previous Step'}
      </button>

      {/* Step Indicator */}
      <StepIndicator currentStep={currentStep} />

      {/* Step Content */}
      <div ref={contentRef} style={{ marginTop: '3rem' }}>
        {currentStep === 0 && (
          <PersonalInfoStep formData={formData} updateField={updateField} onNext={handleNext} />
        )}
        {currentStep === 1 && (
          <PaymentStep formData={formData} updateField={updateField} onNext={handleNext} />
        )}
        {currentStep === 2 && (
          <ConfirmationStep movie={movie} seats={seats} total={total} formData={formData} foodOrder={foodOrder} foodTotal={foodTotal} />
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STEP INDICATOR — SVG line that draws between nodes
   ═══════════════════════════════════════════════════════════ */
function StepIndicator({ currentStep }) {
  const containerRef = useRef(null);
  const lineRef = useRef(null);

  useGSAP(() => {
    if (!lineRef.current) return;
    const progress = currentStep / (STEPS.length - 1);
    gsap.to(lineRef.current, {
      attr: { 'stroke-dashoffset': 300 - progress * 300 },
      duration: 0.5,
      ease: 'power3.out',
    });
  }, { scope: containerRef, dependencies: [currentStep] });

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <svg width="100%" height="60" viewBox="0 0 400 60" preserveAspectRatio="xMidYMid meet">
        {/* Background line */}
        <line x1="50" y1="30" x2="350" y2="30" stroke="var(--color-iron)" strokeWidth="2" />

        {/* Progress line */}
        <line
          ref={lineRef}
          x1="50"
          y1="30"
          x2="350"
          y2="30"
          stroke="var(--color-flare)"
          strokeWidth="2"
          strokeDasharray="300"
          strokeDashoffset="300"
        />

        {/* Nodes */}
        {STEPS.map((step, i) => {
          const x = 50 + (i * 300) / (STEPS.length - 1);
          const isActive = i === currentStep;
          const isCompleted = i < currentStep;
          return (
            <g key={step}>
              <circle
                cx={x}
                cy={30}
                r={isActive ? 16 : 14}
                fill={isActive ? 'var(--color-flare)' : isCompleted ? 'transparent' : 'var(--color-void)'}
                stroke={isCompleted ? 'var(--color-flare)' : isActive ? 'var(--color-flare)' : 'var(--color-iron)'}
                strokeWidth={2}
              />
              {isCompleted ? (
                <text x={x} y={35} textAnchor="middle" fill="var(--color-flare)" fontSize="14" fontFamily="var(--font-body)">
                  ✓
                </text>
              ) : (
                <text
                  x={x}
                  y={35}
                  textAnchor="middle"
                  fill={isActive ? 'var(--color-chalk)' : 'var(--color-smoke)'}
                  fontFamily="var(--font-display)"
                  fontSize="14"
                >
                  {i + 1}
                </text>
              )}
              <text
                x={x}
                y={56}
                textAnchor="middle"
                fill={isActive ? 'var(--color-bone)' : 'var(--color-smoke)'}
                fontFamily="var(--font-body)"
                fontSize="9"
                fontWeight={isActive ? 500 : 300}
                letterSpacing="0.5"
              >
                {step.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STEP 1: PERSONAL INFO
   ═══════════════════════════════════════════════════════════ */
function PersonalInfoStep({ formData, updateField, onNext }) {
  return (
    <div>
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '2rem',
          letterSpacing: '0.08em',
          color: 'var(--color-chalk)',
          marginBottom: '2rem',
        }}
      >
        YOUR DETAILS
      </h2>

      <FormField label="Full Name" value={formData.name} onChange={(v) => updateField('name', v)} placeholder="Enter your full name" />
      <FormField label="Email" value={formData.email} onChange={(v) => updateField('email', v)} placeholder="your@email.com" type="email" />
      <FormField label="Phone" value={formData.phone} onChange={(v) => updateField('phone', v)} placeholder="+1 (555) 000-0000" type="tel" />

      <button className="btn-flare" onClick={onNext} style={{ marginTop: '2rem' }}>
        CONTINUE <ArrowRight size={16} />
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STEP 2: PAYMENT
   ═══════════════════════════════════════════════════════════ */
function PaymentStep({ formData, updateField, onNext }) {
  return (
    <div>
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '2rem',
          letterSpacing: '0.08em',
          color: 'var(--color-chalk)',
          marginBottom: '2rem',
        }}
      >
        PAYMENT
      </h2>

      {/* Card preview */}
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          height: '200px',
          background: 'linear-gradient(135deg, var(--color-ash) 0%, var(--color-iron) 100%)',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '2rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Card chip */}
        <div style={{ width: '40px', height: '30px', background: 'var(--color-smoke)', borderRadius: '4px', opacity: 0.5 }} />
        <div>
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '1.2rem',
              fontWeight: 300,
              letterSpacing: '0.15em',
              color: 'var(--color-chalk)',
            }}
          >
            {formData.cardNumber || '•••• •••• •••• ••••'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-smoke)', fontWeight: 300 }}>
              {formData.name || 'CARDHOLDER NAME'}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-smoke)', fontWeight: 300 }}>
              {formData.expiry || 'MM/YY'}
            </span>
          </div>
        </div>
      </div>

      <FormField label="Card Number" value={formData.cardNumber} onChange={(v) => updateField('cardNumber', v)} placeholder="1234 5678 9012 3456" />
      <div className="checkout-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <FormField label="Expiry Date" value={formData.expiry} onChange={(v) => updateField('expiry', v)} placeholder="MM/YY" />
        <FormField label="CVV" value={formData.cvv} onChange={(v) => updateField('cvv', v)} placeholder="123" />
      </div>

      <button className="btn-flare" onClick={onNext} style={{ marginTop: '2rem' }}>
        CONFIRM & PAY <ArrowRight size={16} />
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STEP 3: CONFIRMATION — Ticket Reveal Animation
   ═══════════════════════════════════════════════════════════ */
function ConfirmationStep({ movie, seats, total, formData, foodOrder, foodTotal }) {
  const ticketRef = useRef(null);

  useGSAP(() => {
    if (!ticketRef.current) return;

    const tl = gsap.timeline();

    // Print animation: expand from compressed
    tl.fromTo(
      ticketRef.current,
      {
        scaleY: 0,
        transformOrigin: 'top center',
        opacity: 0,
      },
      {
        scaleY: 1,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
      }
    );

    // Slight settle bounce
    tl.to(ticketRef.current, {
      y: -5,
      duration: 0.15,
      ease: 'power2.out',
    });
    tl.to(ticketRef.current, {
      y: 0,
      duration: 0.3,
      ease: 'elastic.out(1, 0.5)',
    });
  }, { scope: ticketRef });

  // Generate barcode lines
  const barcodeLines = Array.from({ length: 40 }, (_, i) => ({
    width: Math.random() > 0.5 ? 2 : 1,
    gap: Math.random() > 0.7 ? 3 : 1,
  }));

  const handleDownloadPDF = () => {
    // Create a new PDF document (portrait, points, custom size roughly ticket shaped)
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: [300, 500]
    });

    const refCode = `CNV-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

    // Background
    doc.setFillColor(245, 245, 240); // --color-chalk
    doc.rect(0, 0, 300, 500, 'F');

    // Punches (left and right circles at tear line)
    doc.setFillColor(10, 10, 11); // --color-void
    doc.circle(0, 320, 15, 'F');
    doc.circle(300, 320, 15, 'F');

    // Tear line (dashed)
    doc.setDrawColor(138, 138, 142); // --color-smoke
    doc.setLineDash([5, 5], 0);
    doc.line(0, 320, 300, 320);
    doc.setLineDash([], 0); // reset

    // Header Text
    doc.setTextColor(138, 138, 142); // --color-smoke
    doc.setFontSize(10);
    // Note: jsPDF doesn't have Bebas Neue built-in, so we use standard sans-serif
    doc.text('EOS CINEMAS PRESENTS', 30, 40);

    // Movie Title
    doc.setTextColor(10, 10, 11); // --color-void
    doc.setFontSize(24);
    // Handle long titles by splitting them
    const splitTitle = doc.splitTextToSize(movie?.title || 'MOVIE', 240);
    doc.text(splitTitle, 30, 70);

    // Grid details
    let yPos = 70 + (splitTitle.length * 28) + 20;
    doc.setFontSize(8);
    doc.setTextColor(138, 138, 142);
    
    // Row 1
    doc.text('DATE', 30, yPos);
    doc.text('TIME', 150, yPos);
    doc.setFontSize(12);
    doc.setTextColor(10, 10, 11);
    doc.text('August 4, 2026', 30, yPos + 15);
    doc.text('7:30 PM', 150, yPos + 15);

    // Row 2
    yPos += 45;
    doc.setFontSize(8);
    doc.setTextColor(138, 138, 142);
    doc.text('SEATS', 30, yPos);
    doc.text('FORMAT', 150, yPos);
    doc.setFontSize(12);
    doc.setTextColor(10, 10, 11);
    doc.text(seats.join(', ') || 'A1, A2', 30, yPos + 15);
    doc.text('IMAX', 150, yPos + 15);

    // Row 3
    yPos += 45;
    doc.setFontSize(8);
    doc.setTextColor(138, 138, 142);
    doc.text('SCREEN', 30, yPos);
    doc.text('DINING', 150, yPos);
    doc.setFontSize(12);
    doc.setTextColor(10, 10, 11);
    doc.text('HALL 3', 30, yPos + 15);
    doc.text(foodTotal > 0 ? 'INCLUDED' : 'NONE', 150, yPos + 15);

    // Row 4
    yPos += 45;
    doc.setFontSize(8);
    doc.setTextColor(138, 138, 142);
    doc.text('TOTAL', 150, yPos);
    doc.setFontSize(16);
    doc.setTextColor(10, 10, 11);
    doc.text(`₹${total}`, 150, yPos + 18);

    // Draw Barcode (below tear line)
    doc.setFillColor(10, 10, 11);
    let currentX = 40;
    const barcodeY = 360;
    barcodeLines.forEach(line => {
      // Scale width and gap up slightly for the PDF
      const w = line.width * 1.5;
      const g = line.gap * 1.5;
      if (currentX + w < 260) {
        doc.rect(currentX, barcodeY, w, 40, 'F');
      }
      currentX += w + g;
    });

    // Booking Ref
    doc.setFontSize(9);
    doc.setTextColor(138, 138, 142);
    doc.text(`REF: ${refCode}`, 150, 430, { align: 'center' });

    doc.save(`eos-cinemas-ticket-${refCode}.pdf`);
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.2rem',
          letterSpacing: '0.15em',
          color: 'var(--color-flare)',
          marginBottom: '0.5rem',
        }}
      >
        BOOKING CONFIRMED
      </div>
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '2.5rem',
          color: 'var(--color-chalk)',
          marginBottom: '2rem',
        }}
      >
        ENJOY THE SHOW
      </h2>

      {/* Ticket */}
      <div
        ref={ticketRef}
        className="ticket mobile-w-full"
        style={{
          maxWidth: '400px',
          margin: '0 auto',
          padding: '2rem 2rem 1.5rem',
          textAlign: 'left',
          opacity: 0,
        }}
      >
        {/* Ticket header */}
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '0.7rem',
            letterSpacing: '0.2em',
            color: 'var(--color-smoke)',
            marginBottom: '0.5rem',
          }}
        >
          EOS CINEMAS PRESENTS
        </div>

        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            color: 'var(--color-void)',
            lineHeight: 1,
            marginBottom: '1rem',
          }}
        >
          {movie?.title || 'MOVIE'}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <TicketField label="DATE" value="August 4, 2026" />
          <TicketField label="TIME" value="7:30 PM" />
          <TicketField label="SEATS" value={seats.join(', ') || 'A1, A2'} />
          <TicketField label="FORMAT" value="IMAX" />
          <TicketField label="SCREEN" value="HALL 3" />
          <TicketField label="DINING" value={foodTotal > 0 ? 'INCLUDED' : 'NONE'} />
        </div>
        
        <div style={{ borderTop: '1px solid var(--color-iron)', paddingTop: '1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem', color: 'var(--color-smoke)' }}>GRAND TOTAL</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-void)' }}>₹{total}</div>
        </div>

        {/* Tear line */}
        <div className="ticket-tear" />

        {/* Barcode section (below tear) */}
        <div style={{ marginTop: '2.5rem', paddingTop: '1rem' }}>
          {/* SVG Barcode */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1px', marginBottom: '0.75rem' }}>
            {barcodeLines.map((line, i) => (
              <div
                key={i}
                style={{
                  width: `${line.width}px`,
                  height: '40px',
                  background: 'var(--color-void)',
                  marginRight: `${line.gap}px`,
                }}
              />
            ))}
          </div>

          {/* Booking reference */}
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.7rem',
              color: 'var(--color-smoke)',
              textAlign: 'center',
              letterSpacing: '0.15em',
            }}
          >
            REF: CNV-{Math.random().toString(36).substring(2, 10).toUpperCase()}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
        <button className="btn-ghost" onClick={handleDownloadPDF}>
          <Download size={16} /> Download Ticket
        </button>
        <Link to="/" className="btn-flare" style={{ textDecoration: 'none' }}>
          <Home size={16} /> Back to Home
        </Link>
      </div>
    </div>
  );
}

function TicketField({ label, value }) {
  return (
    <div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '0.6rem',
          letterSpacing: '0.15em',
          color: 'var(--color-smoke)',
          marginBottom: '0.15rem',
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '0.85rem',
          fontWeight: 500,
          color: 'var(--color-void)',
        }}
      >
        {value}
      </div>
    </div>
  );
}

function FormField({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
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
        {label}
      </label>
      <input
        type={type}
        className="input-underline"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
