// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract RideBase {
    enum RideStatus {
        Requested,
        Accepted,
        Completed,
        Cancelled
    }

    struct Ride {
        uint256 rideId;
        address payable rider;
        address payable driver;
        uint256 fare;
        RideStatus status;
    }

    uint256 public nextRideId;
    mapping(uint256 => Ride) public rides;

    event RideRequested(uint256 indexed rideId, address indexed rider, uint256 fare);
    event RideAccepted(uint256 indexed rideId, address indexed driver);
    event RideCompleted(uint256 indexed rideId, address indexed rider, address indexed driver, uint256 fare);
    event RideCancelled(uint256 indexed rideId, address indexed rider);

    function getAllRides() external view returns (Ride[] memory) {
        Ride[] memory allRides = new Ride[](nextRideId);

        for (uint256 i = 0; i < nextRideId; i++) {
            allRides[i] = rides[i];
        }

        return allRides;
    }
}
