import React, { useRef, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowRight, Plus, Minus } from 'lucide-react';
import TextReveal from '../components/TextReveal';
import { useMovieById } from '../hooks/useMovies';
import { FOOD_MENU } from '../data/food';

// Real cinema layout with realistic blocks and tiers
const LAYOUT = [
  // Front standard rows (close to screen)
  { row: 'A', tier: 'standard', blocks: [4, 8, 4], yOffset: 20 },
  { row: 'B', tier: 'standard', blocks: [4, 8, 4], yOffset: 0 },
  { row: 'C', tier: 'standard', blocks: [4, 8, 4], yOffset: 0 },
  // Premium middle rows (legroom gap)
  { row: 'D', tier: 'premium', blocks: [4, 8, 4], yOffset: 30 }, 
  { row: 'E', tier: 'premium', blocks: [4, 8, 4], yOffset: 0 },
  { row: 'F', tier: 'premium', blocks: [4, 8, 4], yOffset: 0 },
  // Recliner Sofa rows (wider seats, larger gap)
  { row: 'G', tier: 'sofa', blocks: [3, 6, 3], yOffset: 40 },
  { row: 'H', tier: 'sofa', blocks: [3, 6, 3], yOffset: 15 },
  // Balcony VIP (huge gap, distinct styling)
  { row: 'I', tier: 'vip', blocks: [4, 6, 4], yOffset: 70, isBalcony: true },
  { row: 'J', tier: 'vip', blocks: [4, 6, 4], yOffset: 0, isBalcony: true },
];

const PRICES = { standard: 200, premium: 350, sofa: 500, vip: 800 };

// Layout dimensions
const SEAT_SIZE = 32;
const SOFA_WIDTH = 46;
const SOFA_HEIGHT = 36;
const SEAT_GAP = 6;
const AISLE_GAP = 42;
const SVG_WIDTH = 800; // Fixed width for responsive scaling

function generateSeatPositions() {
  const positions = [];
  let currentY = 120; // Start after screen

  LAYOUT.forEach((config) => {
    currentY += config.yOffset;
    
    const w = config.tier === 'sofa' ? SOFA_WIDTH : SEAT_SIZE;
    const h = config.tier === 'sofa' ? SOFA_HEIGHT : SEAT_SIZE;
    const totalSeats = config.blocks.reduce((a, b) => a + b, 0);
    
    // Calculate row width to center it
    const rowWidth = totalSeats * w + (totalSeats - config.blocks.length) * SEAT_GAP + (config.blocks.length - 1) * AISLE_GAP;
    let currentX = (SVG_WIDTH - rowWidth) / 2;
    let seatNum = 1;

    config.blocks.forEach((blockCount, blockIdx) => {
      for (let i = 0; i < blockCount; i++) {
        const id = `${config.row}${seatNum}`;
        positions.push({
          id,
          row: config.row,
          num: seatNum,
          tier: config.tier,
          isBalcony: config.isBalcony,
          x: currentX,
          y: currentY,
          w,
          h,
          cx: currentX + w / 2,
          cy: currentY + h / 2,
        });
        currentX += w + SEAT_GAP;
        seatNum++;
      }
      currentX -= SEAT_GAP; // undo last seat gap
      currentX += AISLE_GAP; // add aisle
    });

    currentY += h + 12; // vertical row gap
  });

  return { positions, finalHeight: currentY + 100 };
}

function generateSeatMap(positions) {
  const seats = {};
  const seed = 42;
  let rng = seed;
  const pseudoRandom = () => {
    rng = (rng * 16807 + 0) % 2147483647;
    return rng / 2147483647;
  };

  positions.forEach((pos) => {
    // Balcony is less full, front rows are more empty
    let chance = 0.3;
    if (pos.isBalcony) chance = 0.15;
    if (pos.tier === 'sofa') chance = 0.5; // popular
    const isTaken = pseudoRandom() < chance;
    seats[pos.id] = { ...pos, status: isTaken ? 'taken' : 'available' };
  });
  return seats;
}

const { positions: SEAT_POSITIONS, finalHeight: SVG_HEIGHT } = generateSeatPositions();

export default function SeatSelection() {
  const { id } = useParams();
  const { movie, loading } = useMovieById(id);
  const navigate = useNavigate();
  
  const [seatMap, setSeatMap] = useState(() => generateSeatMap(SEAT_POSITIONS));
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [foodOrder, setFoodOrder] = useState({}); // { 'f1': 2, 'f2': 1 }
  
  const summaryRef = useRef(null);
  const mapRef = useRef(null);
  const foodRef = useRef(null);
  const summaryVisible = useRef(false);

  const seatTotal = useMemo(() => {
    return selectedSeats.reduce((sum, seatId) => sum + PRICES[seatMap[seatId].tier], 0);
  }, [selectedSeats, seatMap]);

  const foodTotal = useMemo(() => {
    return Object.entries(foodOrder).reduce((sum, [id, qty]) => {
      const item = FOOD_MENU.find(f => f.id === id);
      return sum + (item ? item.price * qty : 0);
    }, 0);
  }, [foodOrder]);

  const total = seatTotal + foodTotal;

  const handleUpdateFood = (id, delta) => {
    setFoodOrder(prev => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleSeatClick = useCallback((seatId) => {
    const seat = seatMap[seatId];
    if (!seat || seat.status === 'taken') return;

    const seatGroup = document.getElementById(`seat-${seatId}`);

    if (selectedSeats.includes(seatId)) {
      setSelectedSeats((prev) => prev.filter((s) => s !== seatId));
      gsap.to(seatGroup, { scale: 1, duration: 0.3, ease: 'back.out(1.7)' });

      if (selectedSeats.length <= 1 && summaryRef.current) {
        gsap.to(summaryRef.current, { y: '100%', duration: 0.4, ease: 'power3.in' });
        summaryVisible.current = false;
      }
    } else {
      setSelectedSeats((prev) => [...prev, seatId]);
      gsap.fromTo(
        seatGroup,
        { scale: 0.7 },
        { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.3)' }
      );

      if (!summaryVisible.current && summaryRef.current) {
        gsap.to(summaryRef.current, { y: 0, duration: 0.5, ease: 'back.out(1.7)' });
        if (foodRef.current) {
          gsap.fromTo(foodRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.2, ease: 'power3.out' });
        }
        summaryVisible.current = true;
      }
    }
  }, [selectedSeats, seatMap]);

  if (loading) {
    return (
      <div style={{ paddingTop: '72px', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <h1 className="text-section">Loading movie...</h1>
      </div>
    );
  }

  if (!movie) {
    return (
      <div style={{ padding: '8rem 3rem', textAlign: 'center' }}>
        <h1 className="text-section">Movie not found</h1>
      </div>
    );
  }

  // Group row labels by row letter (take the y of the first seat in the row)
  const rowLabels = LAYOUT.map(config => {
    const firstSeat = SEAT_POSITIONS.find(p => p.row === config.row);
    return { row: config.row, y: firstSeat.y + firstSeat.h / 2 + 4 };
  });

  // Calculate Balcony line y-position
  const balconyStart = SEAT_POSITIONS.find(p => p.isBalcony)?.y;

  return (
    <div style={{ paddingTop: '72px', minHeight: '100vh', paddingBottom: '100px' }}>
      {/* Header */}
      <div style={{ padding: '2rem 3rem 0' }}>
        <button
          onClick={() => navigate(-1)}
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
            marginBottom: '1rem',
          }}
        >
          <ArrowLeft size={16} /> Back
        </button>
        <TextReveal text="SELECT YOUR SEATS" splitMode="words" className="text-section" tag="h1" />
        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.9rem',
            fontWeight: 300,
            color: 'var(--color-smoke)',
            marginTop: '0.5rem',
          }}
        >
          {movie.title} · Today · 7:30 PM · IMAX
        </p>
      </div>

      {/* Seat Map Container */}
      <div
        ref={mapRef}
        style={{
          display: 'flex',
          justifyContent: 'center',
          padding: '2rem 1rem',
          overflowX: 'auto',
        }}
      >
        <svg
          width={SVG_WIDTH}
          height={SVG_HEIGHT}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          style={{ maxWidth: '100%', userSelect: 'none' }}
        >
          {/* Screen curve */}
          <defs>
            <linearGradient id="screenGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--color-flare)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="var(--color-flare)" stopOpacity="0" />
            </linearGradient>
            
            {/* Balcony Glow */}
            <linearGradient id="balconyGlow" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="var(--color-ember)" stopOpacity="0.1" />
              <stop offset="100%" stopColor="var(--color-ember)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Screen */}
          <ellipse cx={SVG_WIDTH / 2} cy={15} rx={SVG_WIDTH * 0.4} ry={30} fill="url(#screenGlow)" />
          <path
            d={`M ${SVG_WIDTH * 0.15} 25 Q ${SVG_WIDTH / 2} 0 ${SVG_WIDTH * 0.85} 25`}
            stroke="var(--color-iron)" strokeWidth="3" fill="none" strokeLinecap="round"
          />
          <text
            x={SVG_WIDTH / 2} y={50} textAnchor="middle" fill="var(--color-smoke)"
            fontFamily="var(--font-display)" fontSize="11" letterSpacing="4"
          >
            SCREEN
          </text>

          {/* Balcony separator */}
          {balconyStart && (
            <g>
              <path
                d={`M 50 ${balconyStart - 30} Q ${SVG_WIDTH / 2} ${balconyStart - 10} ${SVG_WIDTH - 50} ${balconyStart - 30}`}
                stroke="var(--color-ember)" strokeWidth="2" strokeOpacity="0.3" fill="none" strokeLinecap="round" strokeDasharray="6 6"
              />
              <text
                x={SVG_WIDTH / 2} y={balconyStart - 25} textAnchor="middle" fill="var(--color-ember)"
                fontFamily="var(--font-display)" fontSize="10" letterSpacing="4" opacity="0.6"
              >
                BALCONY VIP
              </text>
            </g>
          )}

          {/* Row Labels */}
          {rowLabels.map((lbl) => (
            <text
              key={lbl.row}
              x={20}
              y={lbl.y}
              fill="var(--color-smoke)"
              fontFamily="var(--font-display)"
              fontSize="13"
              textAnchor="middle"
            >
              {lbl.row}
            </text>
          ))}

          {/* Seats */}
          {Object.values(seatMap).map((seat) => {
            const isSelected = selectedSeats.includes(seat.id);
            const isTaken = seat.status === 'taken';
            
            // Colors based on tier & status
            let fill = 'transparent';
            let stroke = 'var(--color-iron)';
            
            if (seat.tier === 'premium') stroke = 'var(--color-smoke)';
            if (seat.tier === 'sofa') stroke = 'var(--color-smoke)';
            if (seat.tier === 'vip') stroke = 'var(--color-ember)';

            if (isTaken) {
              fill = 'var(--color-ash)';
              stroke = 'var(--color-ash)';
            }
            if (isSelected) {
              fill = 'var(--color-flare)';
              stroke = 'var(--color-flare)';
            }

            return (
              <g
                key={seat.id}
                id={`seat-${seat.id}`}
                onClick={() => handleSeatClick(seat.id)}
                style={{
                  cursor: isTaken ? 'not-allowed' : 'pointer',
                  transformOrigin: `${seat.cx}px ${seat.cy}px`,
                  transition: 'opacity 0.2s',
                  opacity: isTaken ? 0.3 : 1,
                }}
                className={`seat-group ${!isTaken ? 'seat-hoverable' : ''}`}
              >
                {/* Main seat body */}
                <rect
                  x={seat.x}
                  y={seat.y}
                  width={seat.w}
                  height={seat.h}
                  rx={seat.tier === 'sofa' ? 8 : 4}
                  ry={seat.tier === 'sofa' ? 8 : 4}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="1.5"
                />

                {/* Inner cushion details for recliners & VIP */}
                {(seat.tier === 'sofa' || seat.tier === 'vip') && (
                  <rect
                    x={seat.x + 4}
                    y={seat.y + 4}
                    width={seat.w - 8}
                    height={seat.h - 12}
                    rx={4}
                    fill={isTaken ? 'transparent' : isSelected ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)'}
                  />
                )}
                
                {/* Sofa specific detail (split backrest) */}
                {seat.tier === 'sofa' && (
                  <line 
                    x1={seat.cx} y1={seat.y + 2} 
                    x2={seat.cx} y2={seat.y + 12} 
                    stroke={isSelected || isTaken ? 'var(--color-carbon)' : stroke} 
                    strokeWidth="1.5" strokeOpacity="0.5" 
                  />
                )}
                
                {/* Armrests for VIP */}
                {seat.tier === 'vip' && (
                  <>
                    <rect x={seat.x - 2} y={seat.y + 6} width={4} height={seat.h - 12} rx={2} fill={stroke} />
                    <rect x={seat.x + seat.w - 2} y={seat.y + 6} width={4} height={seat.h - 12} rx={2} fill={stroke} />
                  </>
                )}

                {/* Invisible larger hit area for easier clicking */}
                <rect x={seat.x} y={seat.y} width={seat.w} height={seat.h} fill="transparent" />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend & Prices */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap', padding: '0 2rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', background: 'var(--color-carbon)', padding: '0.75rem 1.5rem', borderRadius: '8px', border: '1px solid var(--color-iron)' }}>
          <LegendItem color="transparent" border="var(--color-iron)" label="Standard" />
          <LegendItem color="transparent" border="var(--color-smoke)" label="Premium" />
          <LegendItem color="transparent" border="var(--color-ember)" label="VIP / Sofa" />
          <LegendItem color="var(--color-ash)" label="Taken" />
          <LegendItem color="var(--color-flare)" label="Selected" />
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', background: 'var(--color-carbon)', padding: '0.75rem 1.5rem', borderRadius: '8px', border: '1px solid var(--color-iron)' }}>
          <TierBadge label="Standard" price={`₹${PRICES.standard}`} />
          <TierBadge label="Premium" price={`₹${PRICES.premium}`} />
          <TierBadge label="Recliner Sofa" price={`₹${PRICES.sofa}`} />
          <TierBadge label="Balcony VIP" price={`₹${PRICES.vip}`} />
        </div>
      </div>

      {/* Food Menu (Visible only when seats selected) */}
      <div
        ref={foodRef}
        style={{
          opacity: selectedSeats.length > 0 ? 1 : 0,
          pointerEvents: selectedSeats.length > 0 ? 'auto' : 'none',
          padding: '4rem 2rem 6rem',
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--color-chalk)', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>
          ENHANCE YOUR EXPERIENCE
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-smoke)', fontWeight: 300, marginBottom: '2.5rem' }}>
          Premium in-seat dining. Order now and it will be waiting for you.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '2rem' }}>
          {FOOD_MENU.map((item) => {
            const qty = foodOrder[item.id] || 0;
            return (
              <div key={item.id} style={{ background: 'var(--color-carbon)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--color-iron)' }}>
                <div style={{ height: '180px', width: '100%', position: 'relative' }}>
                  <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(10,10,11,0.8)', padding: '0.4rem 0.8rem', borderRadius: '4px', fontFamily: 'var(--font-display)', color: 'var(--color-chalk)', fontSize: '1.2rem' }}>
                    ₹{item.price}
                  </div>
                </div>
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--color-bone)', marginBottom: '0.5rem' }}>{item.title}</h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--color-smoke)', lineHeight: 1.5, marginBottom: '1.5rem', minHeight: '40px' }}>
                    {item.description}
                  </p>
                  
                  {qty === 0 ? (
                    <button 
                      onClick={() => handleUpdateFood(item.id, 1)}
                      style={{ width: '100%', background: 'transparent', border: '1px solid var(--color-flare)', color: 'var(--color-flare)', padding: '0.6rem', fontFamily: 'var(--font-display)', fontSize: '1rem', cursor: 'pointer', borderRadius: '4px', transition: 'all 0.2s' }}
                      onMouseEnter={(e) => { e.target.style.background = 'var(--color-flare)'; e.target.style.color = 'var(--color-chalk)'; }}
                      onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--color-flare)'; }}
                    >
                      ADD TO ORDER
                    </button>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--color-ash)', borderRadius: '4px', padding: '0.2rem' }}>
                      <button onClick={() => handleUpdateFood(item.id, -1)} style={{ background: 'transparent', border: 'none', color: 'var(--color-smoke)', padding: '0.5rem', cursor: 'pointer' }}><Minus size={18} /></button>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--color-bone)' }}>{qty}</span>
                      <button onClick={() => handleUpdateFood(item.id, 1)} style={{ background: 'transparent', border: 'none', color: 'var(--color-smoke)', padding: '0.5rem', cursor: 'pointer' }}><Plus size={18} /></button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sticky Summary Bar */}
      <div
        ref={summaryRef}
        style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          background: 'rgba(10, 10, 11, 0.95)',
          backdropFilter: 'blur(10px)',
          borderTop: '1px solid var(--color-iron)',
          padding: '1.5rem 0',
          transform: 'translateY(100%)',
          zIndex: 40,
        }}
      >
        <div className="mobile-stack" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1200px', margin: '0 auto', padding: '0 2rem', gap: '1rem' }}>
          <div className="mobile-text-center mobile-w-full">
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 300, color: 'var(--color-smoke)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.3rem' }}>
              {selectedSeats.length} {selectedSeats.length === 1 ? 'seat' : 'seats'} selected
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-bone)' }}>
              {selectedSeats.join(', ') || '—'}
            </div>
          </div>
          <div className="mobile-stack mobile-w-full" style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
            <div style={{ display: 'flex', gap: '2rem', textAlign: 'right' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 300, color: 'var(--color-smoke)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Seats</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '1.1rem', color: 'var(--color-bone)', fontWeight: 500 }}>₹{seatTotal}</div>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 300, color: 'var(--color-smoke)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Dining</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '1.1rem', color: foodTotal > 0 ? 'var(--color-flare)' : 'var(--color-smoke)', fontWeight: 500 }}>₹{foodTotal}</div>
              </div>
              <div style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--color-iron)' }}>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 300, color: 'var(--color-smoke)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Total</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--color-chalk)', lineHeight: 1 }}>₹{total}</div>
              </div>
            </div>
            <button className="btn-flare mobile-w-full" onClick={() => navigate('/checkout', { state: { movieId: id, seats: selectedSeats, foodOrder, total, seatTotal, foodTotal } })} style={{ padding: '0.75rem 1.5rem', justifyContent: 'center' }}>
              CHECKOUT <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .seat-hoverable:hover rect:first-child {
          stroke: var(--color-bone) !important;
        }
      `}} />
    </div>
  );
}

function LegendItem({ color, border, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <div style={{ width: '16px', height: '16px', borderRadius: '3px', background: color, border: border ? `1px solid ${border}` : 'none' }} />
      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 300, color: 'var(--color-smoke)' }}>{label}</span>
    </div>
  );
}

function TierBadge({ label, price }) {
  return (
    <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 300, color: 'var(--color-smoke)' }}>
      {label} — <span style={{ color: 'var(--color-bone)', fontWeight: 500 }}>{price}</span>
    </div>
  );
}
