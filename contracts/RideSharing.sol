// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract RideSharing {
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

    function cancelRide(uint256 rideId) external {
        Ride storage ride = rides[rideId];

        require(ride.rider != address(0), "Ride does not exist");
        require(ride.status == RideStatus.Requested, "Only requested rides can be cancelled");
        require(msg.sender == ride.rider, "Only rider can cancel");

        ride.status = RideStatus.Cancelled;

        (bool refunded, ) = ride.rider.call{value: ride.fare}("");
        require(refunded, "Refund failed");

        emit RideCancelled(rideId, ride.rider);
    }

    function getAllRides() external view returns (Ride[] memory) {
        Ride[] memory allRides = new Ride[](nextRideId);

        for (uint256 i = 0; i < nextRideId; i++) {
            allRides[i] = rides[i];
        }

        return allRides;
    }
}
