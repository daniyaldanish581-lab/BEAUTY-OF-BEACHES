$(document).ready(function () {

    // Escape text before inserting it into HTML.
    function safe(text) {
        return $("<div>").text(text).html();
    }

    // Get today's date using local time.
    function localDate() {
        var d = new Date();
        var m = ("0" + (d.getMonth() + 1)).slice(-2);
        var day = ("0" + d.getDate()).slice(-2);
        return d.getFullYear() + "-" + m + "-" + day;
    }

    // Prevent choosing a date in the past.
    var today = localDate();
    $("#bIn").attr("min", today);
    $("#bOut").attr("min", today);

    var queryParams = new URLSearchParams(window.location.search);
    var requestedFrom = queryParams.get("from");
    var backTarget = "index.html";

    if (requestedFrom && /^[A-Za-z0-9_-]+\.html$/i.test(requestedFrom) && !/http/i.test(requestedFrom)) {
        backTarget = requestedFrom;
    } else if (document.referrer) {
        try {
            var referrerUrl = new URL(document.referrer);
            if (referrerUrl.origin === window.location.origin) {
                backTarget = referrerUrl.href;
            }
        } catch (error) {
            backTarget = "index.html";
        }
    }

    $("#backButton, #doneBackButton").attr("href", backTarget);

    var roomNames = {
        "the-beachfront-escape": "The beachfront escape",
        "the-laid-back-hideaway": "The laid-back hideaway",
        "the-island-daydream": "The island daydream"
    };
    var roomSlug = queryParams.get("room");
    var selectedRoom = Object.prototype.hasOwnProperty.call(roomNames, roomSlug) ? roomNames[roomSlug] : "";

    var beachOptions = {
        mexico: { name: "Cancun Beach, Mexico", zone: "West Zone" },
        greece: { name: "Navagio Beach, Greece", zone: "North Zone" },
        thailand: { name: "Maya Bay, Thailand", zone: "East Zone" },
        australia: { name: "Bondi Beach, Australia", zone: "South Zone" },
        navagio: { name: "Navagio Beach, Greece", zone: "North Zone" },
        elafonissi: { name: "Elafonissi Beach, Greece", zone: "North Zone" },
        "praia-da-marinha": { name: "Praia da Marinha, Portugal", zone: "North Zone" },
        benagil: { name: "Benagil Beach, Portugal", zone: "North Zone" },
        "la-pelosa": { name: "La Pelosa Beach, Italy", zone: "North Zone" },
        "maya-bay": { name: "Maya Bay, Thailand", zone: "East Zone" },
        bondi: { name: "Bondi Beach, Australia", zone: "South Zone" },
        whitehaven: { name: "Whitehaven Beach, Australia", zone: "South Zone" },
        "wineglass-bay": { name: "Wineglass Bay, Australia", zone: "South Zone" },
        cancun: { name: "Cancun Beach, Mexico", zone: "West Zone" },
        tulum: { name: "Tulum Beach, Mexico", zone: "West Zone" }
    };
    var beachSlug = queryParams.get("beach");
    var selectedBeach = Object.prototype.hasOwnProperty.call(beachOptions, beachSlug) ? beachOptions[beachSlug] : null;

    if (selectedBeach) {
        $("#bZone").val(selectedBeach.zone);
        $("#bPlace").val(selectedBeach.name);
    }

    var selectionNotes = [];
    var queryNotes = [];
    if (selectedRoom) {
        selectionNotes.push("Selected room: " + selectedRoom);
        queryNotes.push("I'm interested in: " + selectedRoom);
    }
    if (selectedBeach) {
        selectionNotes.push("Selected destination: " + selectedBeach.name);
        queryNotes.push("Selected destination: " + selectedBeach.name);
    }
    if (selectionNotes.length) {
        $("#selectedRoomNotice").text(selectionNotes.join(" | ")).prop("hidden", false);
        $("#bMsg").val(queryNotes.join("\n"));
    }

    // Update the checkout date's minimum when check-in changes.
    $("#bIn").on("change", function () {
        $("#bOut").attr("min", $(this).val());
    });

    // Handle form submission.
    $("#bookForm").on("submit", function (e) {
        e.preventDefault();

        var checkIn = $("#bIn").val();
        var checkOut = $("#bOut").val();

        if (checkOut <= checkIn) {
            $("#bError").text("Check-out date must be after the check-in date.").fadeIn();
            return;
        }
        $("#bError").hide();

        // Calculate the number of nights.
        var nights = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000);

        // Save the booking in this browser.
        var list = [];
        try { list = JSON.parse(localStorage.getItem("bookings") || "[]"); } catch (err) {}
        list.push({
            name: $("#bName").val(),
            email: $("#bEmail").val(),
            phone: $("#bPhone").val(),
            zone: $("#bZone").val(),
            place: $("#bPlace").val(),
            room: selectedRoom,
            travel: $("#bTravel").val(),
            checkIn: checkIn,
            checkOut: checkOut,
            rooms: $("#bRooms").val(),
            persons: $("#bPersons").val(),
            message: $("#bMsg").val()
        });
        try { localStorage.setItem("bookings", JSON.stringify(list)); } catch (err) {}

        // Show a summary.
        $("#bookSummary").html(
            "<b>Name:</b> " + safe($("#bName").val()) + "<br>" +
            "<b>Phone:</b> " + safe($("#bPhone").val()) + "<br>" +
            "<b>Destination:</b> " + safe($("#bPlace").val()) + " (" + safe($("#bZone").val()) + ")<br>" +
            (selectedRoom ? "<b>Room:</b> " + safe(selectedRoom) + "<br>" : "") +
            "<b>Travel By:</b> " + safe($("#bTravel").val()) + "<br>" +
            "<b>Check-In:</b> " + checkIn + "<br>" +
            "<b>Check-Out:</b> " + checkOut + " (" + nights + " nights)<br>" +
            "<b>Rooms:</b> " + $("#bRooms").val() + " &nbsp; <b>Persons:</b> " + $("#bPersons").val()
        );

        $("#bookForm").fadeOut(300, function () {
            $("#bookDone").fadeIn(400);
        });
        $("html, body").animate({ scrollTop: 0 }, 300);
    });

    // Clear and reset the form for a new booking.
    $("#newBooking").on("click", function () {
        $("#bookForm")[0].reset();
        $("#bError").hide();
        $("#bookDone").fadeOut(300, function () {
            $("#bookForm").fadeIn(400);
        });
    });

});