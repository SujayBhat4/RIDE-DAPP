// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./RiderRole.sol";

contract RideSharing is RiderRole {
    function acceptRide(uint256 rideId) external {
        Ride storage ride = rides[rideId];

        require(ride.rider != address(0), "Ride does not exist");
        require(ride.status == RideStatus.Requested, "Ride is not requestable");
        require(ride.driver == address(0), "Ride already accepted");
        require(msg.sender != ride.rider, "Rider cannot be driver");

        ride.driver = payable(msg.sender);
        ride.status = RideStatus.Accepted;

        emit RideAccepted(rideId, msg.sender);
    }

    function completeRide(uint256 rideId) external {
        Ride storage ride = rides[rideId];

        require(ride.rider != address(0), "Ride does not exist");
        require(ride.status == RideStatus.Accepted, "Ride is not active");
        require(msg.sender == ride.driver, "Only driver can complete");

        ride.status = RideStatus.Completed;

        (bool sent, ) = ride.driver.call{value: ride.fare}("");
        require(sent, "Payment transfer failed");

        emit RideCompleted(rideId, ride.rider, ride.driver, ride.fare);
    }
}
