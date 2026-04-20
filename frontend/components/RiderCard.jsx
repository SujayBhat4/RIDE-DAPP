function RiderCard({ fareEth, setFareEth, onRequestRide, disabled }) {
  return (
    <section className="card">
      <h2>Rider Section</h2>
      <p className="muted">Enter fare in ETH and lock payment in the smart contract.</p>
      <div className="input-row">
        <input
          type="number"
          min="0"
          step="0.001"
          value={fareEth}
          onChange={(e) => setFareEth(e.target.value)}
          placeholder="e.g. 0.01"
          className="input"
        />
        <button className="btn btn-primary" onClick={onRequestRide} disabled={disabled}>
          Request Ride
        </button>
      </div>
    </section>
  );
}

export default RiderCard;
