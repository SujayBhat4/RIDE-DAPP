function DriverCard({ rides, onAcceptRide, disabled }) {
  return (
    <section className="card">
      <h2>Driver Section</h2>
      <p className="muted">Accept any open ride and become its assigned driver.</p>
      {rides.length === 0 ? (
        <p className="empty">No available rides right now.</p>
      ) : (
        <ul className="ride-list">
          {rides.map((ride) => (
            <li key={ride.rideId} className="ride-item">
              <div>
                <strong>Ride #{ride.rideId}</strong>
                <p>Fare: {ride.fareEth} ETH</p>
              </div>
              <button className="btn btn-dark" onClick={() => onAcceptRide(ride.rideId)} disabled={disabled}>
                Accept Ride
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default DriverCard;
