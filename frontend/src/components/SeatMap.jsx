import React, { useState } from 'react';
import { Armchair, ShieldCheck, Mail, Phone, Info } from 'lucide-react';

export default function SeatMap({ bus, onBook }) {
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengers, setPassengers] = useState({}); // { '1A': { name: '', age: '', gender: 'Male' } }
  const [contact, setContact] = useState({ email: '', phone: '' });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // 1. Generate Seat Layout based on Capacity and Type
  const isSleeper = bus.bus_type.includes('Sleeper');
  const totalSeats = bus.capacity;
  
  // Generate seats array
  // Seater layout: 4 seats per row (A, B, Aisle, C, D)
  // Sleeper layout: 3 seats per row (L1, L2, Aisle, L3 for Lower; U1, U2, Aisle, U3 for Upper)
  const seatsList = [];
  const rowsCount = isSleeper ? Math.ceil(totalSeats / 3) : Math.ceil(totalSeats / 4);

  for (let r = 1; r <= rowsCount; r++) {
    if (isSleeper) {
      // Lower and Upper deck split
      const deck = r <= rowsCount / 2 ? 'L' : 'U';
      const actualRow = r <= rowsCount / 2 ? r : r - Math.floor(rowsCount / 2);
      seatsList.push({ id: `${deck}${actualRow}-1`, label: `${deck}${actualRow}-1` });
      seatsList.push({ id: `${deck}${actualRow}-2`, label: `${deck}${actualRow}-2` });
      seatsList.push({ id: `${deck}${actualRow}-3`, label: `${deck}${actualRow}-3` });
    } else {
      seatsList.push({ id: `${r}A`, label: `${r}A` });
      seatsList.push({ id: `${r}B`, label: `${r}B` });
      seatsList.push({ id: `${r}C`, label: `${r}C` });
      seatsList.push({ id: `${r}D`, label: `${r}D` });
    }
  }

  // Cap layout to bus capacity exactly
  const finalSeats = seatsList.slice(0, totalSeats);

  const handleSeatClick = (seatId) => {
    if (bus.booked_seats.includes(seatId)) return;

    let updated;
    if (selectedSeats.includes(seatId)) {
      updated = selectedSeats.filter(s => s !== seatId);
      // Remove passenger info
      const newPassengers = { ...passengers };
      delete newPassengers[seatId];
      setPassengers(newPassengers);
    } else {
      if (selectedSeats.length >= 6) {
        setErrorMessage('You can book a maximum of 6 seats at once.');
        return;
      }
      setErrorMessage('');
      updated = [...selectedSeats, seatId];
      // Initialize passenger info
      setPassengers({
        ...passengers,
        [seatId]: { name: '', age: '', gender: 'Male' }
      });
    }
    setSelectedSeats(updated);
  };

  const handlePassengerChange = (seatId, field, value) => {
    setPassengers({
      ...passengers,
      [seatId]: {
        ...passengers[seatId],
        [field]: value
      }
    });
  };

  const handleContactChange = (field, value) => {
    setContact({
      ...contact,
      [field]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (selectedSeats.length === 0) {
      setErrorMessage('Please select at least one seat.');
      return;
    }

    // Validate passengers
    for (const seat of selectedSeats) {
      const p = passengers[seat];
      if (!p.name.trim() || !p.age) {
        setErrorMessage(`Please fill in Name and Age for Passenger on Seat ${seat}.`);
        return;
      }
    }

    // Validate contact
    if (!contact.email.trim() || !contact.phone.trim()) {
      setErrorMessage('Please fill in contact email and phone number.');
      return;
    }

    setBookingLoading(true);

    // Format passengers details for server
    const passengerDetails = selectedSeats.map(seat => ({
      seat_number: seat,
      name: passengers[seat].name,
      age: parseInt(passengers[seat].age),
      gender: passengers[seat].gender
    }));

    try {
      await onBook({
        schedule_id: bus.schedule_id,
        seat_numbers: selectedSeats,
        passenger_details: passengerDetails,
        email: contact.email,
        phone: contact.phone
      });
    } catch (err) {
      setErrorMessage(err.message || 'Booking failed.');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="seatmap-layout grid-2 animated-fadeIn">
      {/* Visual Seat Map */}
      <div className="seat-grid-container glass-panel">
        <h4 className="panel-title">Choose Seats</h4>
        
        {/* Legend */}
        <div className="seat-legend">
          <div className="legend-item"><span className="seat-box available"></span>Available</div>
          <div className="legend-item"><span className="seat-box selected"></span>Selected</div>
          <div className="legend-item"><span className="seat-box occupied"></span>Booked</div>
        </div>

        {/* Bus Cabin Layout */}
        <div className="bus-cabin">
          {/* Driver Cockpit Area */}
          <div className="bus-cockpit">
            <span className="steering-wheel">🎡</span>
            <span className="driver-label">Driver</span>
          </div>

          {/* Seat Grid */}
          <div className={isSleeper ? "seats-layout sleeper" : "seats-layout seater"}>
            {finalSeats.map((seat, index) => {
              const isBooked = bus.booked_seats.includes(seat.id);
              const isSelected = selectedSeats.includes(seat.id);
              
              let seatClass = 'seat-button ';
              if (isBooked) seatClass += 'occupied';
              else if (isSelected) seatClass += 'selected';
              else seatClass += 'available';

              // Render Aisle space gap
              const showAisle = isSleeper 
                ? (index % 3 === 1) // Aisle between 2nd and 3rd seat
                : (index % 4 === 1); // Aisle between 2nd and 3rd seat (A B | C D)

              return (
                <React.Fragment key={seat.id}>
                  <button
                    type="button"
                    disabled={isBooked}
                    className={seatClass}
                    onClick={() => handleSeatClick(seat.id)}
                    title={`Seat ${seat.label}`}
                  >
                    <Armchair size={16} />
                    <span className="seat-label">{seat.label}</span>
                  </button>
                  {showAisle && <div className="aisle-space"></div>}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Booking Form (Details & Price Summary) */}
      <div className="booking-form-container glass-panel">
        <h4 className="panel-title">Passenger Details</h4>
        
        {selectedSeats.length === 0 ? (
          <div className="empty-selection">
            <Info size={28} />
            <p>Select seats from the layout to enter passenger details.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="booking-form">
            {/* Passenger Fields per selected seat */}
            <div className="passenger-inputs-scroll">
              {selectedSeats.map((seat) => (
                <div key={seat} className="passenger-card">
                  <h5>Seat {seat}</h5>
                  <div className="passenger-fields">
                    <div className="form-group">
                      <input
                        type="text"
                        placeholder="Name"
                        className="input-control"
                        required
                        value={passengers[seat]?.name || ''}
                        onChange={(e) => handlePassengerChange(seat, 'name', e.target.value)}
                      />
                    </div>
                    <div className="form-group" style={{ width: '80px' }}>
                      <input
                        type="number"
                        placeholder="Age"
                        className="input-control"
                        required
                        min="1"
                        max="120"
                        value={passengers[seat]?.age || ''}
                        onChange={(e) => handlePassengerChange(seat, 'age', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <select
                        className="input-control"
                        value={passengers[seat]?.gender || 'Male'}
                        onChange={(e) => handlePassengerChange(seat, 'gender', e.target.value)}
                      >
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Contact Details */}
            <div className="contact-details-section">
              <h5>Contact Details</h5>
              <div className="grid-2">
                <div className="form-group">
                  <label><Mail size={12} /> Email</label>
                  <input
                    type="email"
                    placeholder="passenger@example.com"
                    className="input-control"
                    required
                    value={contact.email}
                    onChange={(e) => handleContactChange('email', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label><Phone size={12} /> Phone</label>
                  <input
                    type="tel"
                    placeholder="9876543210"
                    className="input-control"
                    required
                    value={contact.phone}
                    onChange={(e) => handleContactChange('phone', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Pricing Summary */}
            <div className="price-summary-card">
              <div className="price-row">
                <span>Fare per ticket:</span>
                <span>₹{parseFloat(bus.base_price).toFixed(2)}</span>
              </div>
              <div className="price-row">
                <span>Selected Seats ({selectedSeats.length}):</span>
                <span>{selectedSeats.join(', ')}</span>
              </div>
              <div className="price-row total">
                <span>Total Amount:</span>
                <span>₹{(parseFloat(bus.base_price) * selectedSeats.length).toFixed(2)}</span>
              </div>
            </div>

            {errorMessage && <div className="error-text">{errorMessage}</div>}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={bookingLoading}
              className="btn btn-accent btn-block"
              style={{ width: '100%', marginTop: '1rem', padding: '1rem' }}
            >
              {bookingLoading ? 'Processing Ticket...' : 'Proceed to Book Ticket'}
            </button>
            <div className="secure-badge">
              <ShieldCheck size={14} /> Secure Transaction
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
