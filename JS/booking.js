$(document).ready(function () {

    // text ko safe banana (koi HTML likhe to code na chale)
    function safe(text) {
        return $("<div>").text(text).html();
    }

    // aaj ki date, apne (local) time ke hisaab se
    function localDate() {
        var d = new Date();
        var m = ("0" + (d.getMonth() + 1)).slice(-2);
        var day = ("0" + d.getDate()).slice(-2);
        return d.getFullYear() + "-" + m + "-" + day;
    }

    // purani date chunne na dein
    var today = localDate();
    $("#bIn").attr("min", today);
    $("#bOut").attr("min", today);

    // check-in chunne par check-out ki min date badal jaye
    $("#bIn").on("change", function () {
        $("#bOut").attr("min", $(this).val());
    });

    // ---------- form submit ----------
    $("#bookForm").on("submit", function (e) {
        e.preventDefault();

        var checkIn = $("#bIn").val();
        var checkOut = $("#bOut").val();

        if (checkOut <= checkIn) {
            $("#bError").text("Check-out date, check-in ke baad ki honi chahiye.").fadeIn();
            return;
        }
        $("#bError").hide();

        // kitni raatein
        var nights = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000);

        // booking browser mein save
        var list = [];
        try { list = JSON.parse(localStorage.getItem("bookings") || "[]"); } catch (err) {}
        list.push({
            name: $("#bName").val(),
            email: $("#bEmail").val(),
            phone: $("#bPhone").val(),
            zone: $("#bZone").val(),
            place: $("#bPlace").val(),
            travel: $("#bTravel").val(),
            checkIn: checkIn,
            checkOut: checkOut,
            rooms: $("#bRooms").val(),
            persons: $("#bPersons").val(),
            message: $("#bMsg").val()
        });
        try { localStorage.setItem("bookings", JSON.stringify(list)); } catch (err) {}

        // summary
        $("#bookSummary").html(
            "<b>Name:</b> " + safe($("#bName").val()) + "<br>" +
            "<b>Phone:</b> " + safe($("#bPhone").val()) + "<br>" +
            "<b>Destination:</b> " + safe($("#bPlace").val()) + " (" + safe($("#bZone").val()) + ")<br>" +
            "<b>Travel By:</b> " + safe($("#bTravel").val()) + "<br>" +
            "<b>Check-In:</b> " + checkIn + "<br>" +
            "<b>Check-Out:</b> " + checkOut + " (" + nights + " raatein)<br>" +
            "<b>Rooms:</b> " + $("#bRooms").val() + " &nbsp; <b>Persons:</b> " + $("#bPersons").val()
        );

        $("#bookForm").fadeOut(300, function () {
            $("#bookDone").fadeIn(400);
        });
        $("html, body").animate({ scrollTop: 0 }, 300);
    });

    // ---------- New Booking: form dobara saaf ----------
    $("#newBooking").on("click", function () {
        $("#bookForm")[0].reset();
        $("#bError").hide();
        $("#bookDone").fadeOut(300, function () {
            $("#bookForm").fadeIn(400);
        });
    });

});