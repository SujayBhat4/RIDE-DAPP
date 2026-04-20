const STATUS_LABELS = ["Requested", "Accepted", "Completed", "Cancelled"];

function RideStatusCard({ rides, account, onCompleteRide, onCancelRide, disabled }) {
  return (
    <section className="card status-card">
      <h2>Ride Status</h2>
      {rides.length === 0 ? (
        <p className="empty">Your rides will appear here.</p>
      ) : (
        <ul className="ride-list">
          {rides.map((ride) => {
            const isRider = account && ride.rider.toLowerCase() === account.toLowerCase();
            const isDriver =
              account &&
              ride.driver &&
              ride.driver !== "0x0000000000000000000000000000000000000000" &&
              ride.driver.toLowerCase() === account.toLowerCase();

            return (
              <li key={ride.rideId} className={`ride-item vertical status-${ride.status}`}>
                <div>
                  <strong>Ride #{ride.rideId}</strong>
                  <p>Fare: {ride.fareEth} ETH</p>
                  <p>Status: {STATUS_LABELS[ride.status] ?? "Unknown"}</p>
                </div>

                <div className="action-row">
                  {ride.status === 1 && isDriver && (
                    <button className="btn btn-primary" onClick={() => onCompleteRide(ride.rideId)} disabled={disabled}>
                      Complete Ride
                    </button>
                  )}

                  {(ride.status === 0 || ride.status === 1) && (isRider || isDriver) && (
                    <button className="btn btn-dark" onClick={() => onCancelRide(ride.rideId)} disabled={disabled}>
                      Cancel Ride
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default RideStatusCard;
