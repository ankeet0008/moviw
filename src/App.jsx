import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Nav from './components/Nav';
import FilmGrain from './components/FilmGrain';
import Preloader from './components/Preloader';
import Landing from './pages/Landing';
import MovieDetail from './pages/MovieDetail';
import SeatSelection from './pages/SeatSelection';
import Checkout from './pages/Checkout';
import Feedback from './pages/Feedback';

export default function App() {
  const [loaded, setLoaded] = useState(false);

  return (
    <BrowserRouter>
      {/* Preloader */}
      {!loaded && <Preloader onComplete={() => setLoaded(true)} />}

      {/* Film Grain Overlay */}
      <FilmGrain />

      {/* Navigation */}
      <Nav />

      {/* Page Transition Wipe */}
      <div className="page-wipe" />

      {/* Routes */}
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/movie/:id" element={<MovieDetail />} />
          <Route path="/seats/:id" element={<SeatSelection />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/feedback" element={<Feedback />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
