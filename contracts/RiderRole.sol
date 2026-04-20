// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./RideBase.sol";

contract RiderRole is RideBase {
    function requestRide() external payable {
        require(msg.value > 0, "Fare must be greater than 0");

        rides[nextRideId] = Ride({
            rideId: nextRideId,
            rider: payable(msg.sender),
            driver: payable(address(0)),
            fare: msg.value,
            status: RideStatus.Requested
        });

        emit RideRequested(nextRideId, msg.sender, msg.value);
        nextRideId++;
    }

    function cancelRide(uint256 rideId) external {
        Ride storage ride = rides[rideId];

        require(ride.rider != address(0), "Ride does not exist");

        bool isRider = msg.sender == ride.rider;
        bool isDriver = msg.sender == ride.driver;
        
        require(isRider || isDriver, "Only rider or driver can cancel");
        require(
            (ride.status == RideStatus.Requested && isRider) ||
            (ride.status == RideStatus.Accepted),
            "Cannot cancel ride in this status"
        );

        ride.status = RideStatus.Cancelled;

        (bool refunded, ) = ride.rider.call{value: ride.fare}("");
        require(refunded, "Refund failed");

        emit RideCancelled(rideId, msg.sender);
    }
}
